"""FastAPI service exposing Strands Agents for the Amazon Ads pipeline.

Each endpoint creates a fresh agent, sends a prompt, and extracts the tool
output from the agent's response. The agents use a MockModel provider to
demonstrate the Strands SDK pattern without requiring AWS credentials.
"""

import json
import asyncio
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Any

from python_service.data import CATEGORY_KEYWORDS
from python_service.agents import (
    create_keyword_agent,
    create_budget_agent,
    create_optimizer_agent,
    create_waste_agent,
    create_executive_agent,
)

app = FastAPI(title="Intelligent Marketer - Strands Agents Service")


class StepRequest(BaseModel):
    previousData: dict[str, Any] = {}
    category: str = "Electronics"


def extract_tool_output(result) -> dict:
    """Extract the tool result JSON from an agent's response."""
    if hasattr(result, "message") and result.message:
        msg = result.message
        if "content" in msg:
            for block in msg["content"]:
                if "toolResult" in block:
                    tool_result = block["toolResult"]
                    if "content" in tool_result:
                        for content_block in tool_result["content"]:
                            if "text" in content_block:
                                try:
                                    return json.loads(content_block["text"])
                                except json.JSONDecodeError:
                                    pass

    result_text = str(result)
    for marker in ['"keywords"', '"budgetAllocations"', '"optimizerResults"', '"wasteKeywords"', '"executiveSummary"']:
        if marker in result_text:
            start = result_text.find("{")
            end = result_text.rfind("}") + 1
            if start >= 0 and end > start:
                try:
                    return json.loads(result_text[start:end])
                except json.JSONDecodeError:
                    pass

    return {}


@app.get("/api/categories")
def get_categories():
    return {"categories": list(CATEGORY_KEYWORDS.keys())}


@app.post("/api/pipeline/step/{step_num}")
async def run_pipeline_step(step_num: int, request: StepRequest):
    await asyncio.sleep(0.3)

    try:
        if step_num == 1:
            agent = create_keyword_agent()
            result = agent(f"Research keywords for the {request.category} category")
            output = extract_tool_output(result)
            if "keywords" in output:
                return {"keywords": output["keywords"]}
            from python_service.data import generate_keywords
            return {"keywords": generate_keywords(request.category)}

        elif step_num == 2:
            agent = create_budget_agent()
            keywords = request.previousData.get("keywords", [])
            result = agent(f"Plan budget for these keywords: {json.dumps(keywords)}")
            output = extract_tool_output(result)
            if "budgetAllocations" in output:
                return {"budgetAllocations": output["budgetAllocations"]}
            from python_service.data import generate_budget_allocations
            return {"budgetAllocations": generate_budget_allocations(keywords)}

        elif step_num == 3:
            agent = create_optimizer_agent()
            allocations = request.previousData.get("budgetAllocations", [])
            result = agent(f"Optimize bids for these allocations: {json.dumps(allocations)}")
            output = extract_tool_output(result)
            if "optimizerResults" in output:
                return {"optimizerResults": output["optimizerResults"]}
            from python_service.data import generate_optimizer_results
            return {"optimizerResults": generate_optimizer_results(allocations)}

        elif step_num == 4:
            agent = create_waste_agent()
            optimizer_results = request.previousData.get("optimizerResults", [])
            result = agent(f"Detect waste in these results: {json.dumps(optimizer_results)}")
            output = extract_tool_output(result)
            if "wasteKeywords" in output:
                return {"wasteKeywords": output["wasteKeywords"]}
            from python_service.data import generate_waste_keywords
            return {"wasteKeywords": generate_waste_keywords(optimizer_results)}

        elif step_num == 5:
            agent = create_executive_agent()
            pipeline_data = {
                "keywords": request.previousData.get("keywords", []),
                "optimizerResults": request.previousData.get("optimizerResults", []),
                "wasteKeywords": request.previousData.get("wasteKeywords", []),
            }
            result = agent(f"Build executive plan from this data: {json.dumps(pipeline_data)}")
            output = extract_tool_output(result)
            if "executiveSummary" in output:
                return {"executiveSummary": output["executiveSummary"]}
            from python_service.data import generate_executive_summary
            return {"executiveSummary": generate_executive_summary(
                pipeline_data["keywords"],
                pipeline_data["optimizerResults"],
                pipeline_data["wasteKeywords"],
            )}

        else:
            raise HTTPException(status_code=400, detail="Invalid step number")

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Pipeline step failed: {str(e)}")


@app.get("/health")
def health():
    return {"status": "ok", "service": "strands-agents"}
