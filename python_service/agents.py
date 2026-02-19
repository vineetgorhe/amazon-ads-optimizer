"""Strands Agents for Amazon Ads pipeline.

Each agent uses a custom @tool to handle its specialized task in the pipeline.
In production, these agents would use a real LLM (e.g., Claude on AWS Bedrock)
to reason about the data and make decisions. Here we use a MockModel to
demonstrate the agentic pattern without requiring API credentials.
"""

import json
from strands import Agent, tool

from python_service.mock_model import MockModel
from python_service.data import (
    CATEGORY_KEYWORDS,
    generate_keywords,
    generate_budget_allocations,
    generate_optimizer_results,
    generate_waste_keywords,
    generate_executive_summary,
)


@tool
def research_keywords(category: str) -> str:
    """Research and analyze keywords for a specific Amazon product category.

    Analyzes search volumes, competition levels, CPC rates, and trend data
    for keywords relevant to the given product category.

    Args:
        category: The product category to research (e.g., "Electronics", "Pets").

    Returns:
        JSON string containing keyword research results with volume, CPC, competition, and trends.
    """
    keywords = generate_keywords(category)
    return json.dumps({"keywords": keywords})


@tool
def plan_budget(keywords_json: str) -> str:
    """Create budget allocations across keyword match types.

    Takes keyword research results and maps budget across exact, phrase, and
    broad match types with suggested bids and expected performance metrics.

    Args:
        keywords_json: JSON string of keyword research results from the research step.

    Returns:
        JSON string containing budget allocation plan with daily budgets, bids, and CTR projections.
    """
    data = json.loads(keywords_json)
    keywords = data if isinstance(data, list) else data.get("keywords", data)
    allocations = generate_budget_allocations(keywords)
    return json.dumps({"budgetAllocations": allocations})


@tool
def optimize_bids(allocations_json: str) -> str:
    """Run ML-based bid optimization on budget allocations.

    Applies machine learning models to simulate ROAS outcomes with various
    bid multipliers and generates confidence scores for each prediction.

    Args:
        allocations_json: JSON string of budget allocations from the budget planning step.

    Returns:
        JSON string containing optimizer results with bid multipliers, projected ROAS, and confidence scores.
    """
    data = json.loads(allocations_json)
    allocations = data if isinstance(data, list) else data.get("budgetAllocations", data)
    results = generate_optimizer_results(allocations)
    return json.dumps({"optimizerResults": results})


@tool
def detect_waste(optimizer_json: str) -> str:
    """Identify and flag underperforming keywords for waste reduction.

    Analyzes optimizer results to find keywords with poor ROAS and recommends
    actions (pause, negate, or reduce bid) with estimated savings.

    Args:
        optimizer_json: JSON string of optimizer results from the ML optimization step.

    Returns:
        JSON string containing waste keywords with reasons and recommended actions.
    """
    data = json.loads(optimizer_json)
    results = data if isinstance(data, list) else data.get("optimizerResults", data)
    waste = generate_waste_keywords(results)
    return json.dumps({"wasteKeywords": waste})


@tool
def build_executive_plan(pipeline_data_json: str) -> str:
    """Consolidate all pipeline data into an executive summary and action plan.

    Combines keyword research, optimizer results, and waste analysis into a
    comprehensive executive plan with top performers and strategic recommendations.

    Args:
        pipeline_data_json: JSON string containing keywords, optimizerResults, and wasteKeywords.

    Returns:
        JSON string containing executive summary with budget, ROAS projections, and recommendations.
    """
    data = json.loads(pipeline_data_json)
    keywords = data.get("keywords", [])
    optimizer_results = data.get("optimizerResults", [])
    waste_keywords = data.get("wasteKeywords", [])
    summary = generate_executive_summary(keywords, optimizer_results, waste_keywords)
    return json.dumps({"executiveSummary": summary})


def create_keyword_agent() -> Agent:
    return Agent(
        model=MockModel(),
        tools=[research_keywords],
        system_prompt=(
            "You are a Keyword Research Agent specializing in Amazon Ads. "
            "When given a product category, use the research_keywords tool to analyze "
            "search volumes, competition, and trends for that category."
        ),
    )


def create_budget_agent() -> Agent:
    return Agent(
        model=MockModel(),
        tools=[plan_budget],
        system_prompt=(
            "You are a Budget Planning Agent for Amazon Ads campaigns. "
            "When given keyword data, use the plan_budget tool to allocate budgets "
            "across match types with optimal bid strategies."
        ),
    )


def create_optimizer_agent() -> Agent:
    return Agent(
        model=MockModel(),
        tools=[optimize_bids],
        system_prompt=(
            "You are an ML Optimization Agent for Amazon Ads. "
            "When given budget allocations, use the optimize_bids tool to simulate "
            "ROAS outcomes and generate bid multiplier recommendations."
        ),
    )


def create_waste_agent() -> Agent:
    return Agent(
        model=MockModel(),
        tools=[detect_waste],
        system_prompt=(
            "You are a Waste Detection Agent for Amazon Ads. "
            "When given optimizer results, use the detect_waste tool to identify "
            "underperforming keywords and recommend cost-saving actions."
        ),
    )


def create_executive_agent() -> Agent:
    return Agent(
        model=MockModel(),
        tools=[build_executive_plan],
        system_prompt=(
            "You are an Executive Planning Agent for Amazon Ads campaigns. "
            "When given the full pipeline data, use the build_executive_plan tool "
            "to create a comprehensive summary with strategic recommendations."
        ),
    )
