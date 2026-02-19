import json
import re
import uuid
from typing import Any, AsyncIterable
from collections.abc import AsyncIterator

from strands.models.model import Model
from strands.types.content import Messages, SystemContentBlock
from strands.types.tools import ToolSpec, ToolChoice
from strands.types.streaming import StreamEvent


class MockModel(Model):
    """Mock model provider that deterministically calls the first available tool.

    This simulates what a real LLM would do in a Strands agent pipeline:
    the model receives tool specs, decides which tool to call, and returns
    the tool invocation. In production, this would be replaced with a real
    model provider (e.g., BedrockModel for Claude on AWS Bedrock).
    """

    def __init__(self, **kwargs: Any):
        self._config = kwargs
        self._call_count = 0

    def update_config(self, **model_config: Any) -> None:
        self._config.update(model_config)

    def get_config(self) -> dict:
        return self._config

    def structured_output(self, output_model, prompt, system_prompt=None, **kwargs):
        raise NotImplementedError("MockModel does not support structured output")

    async def stream(
        self,
        messages: Messages,
        tool_specs: list[ToolSpec] | None = None,
        system_prompt: str | None = None,
        *,
        tool_choice: ToolChoice | None = None,
        system_prompt_content: list[SystemContentBlock] | None = None,
        invocation_state: dict[str, Any] | None = None,
        **kwargs: Any,
    ) -> AsyncIterable[StreamEvent]:
        self._call_count += 1

        last_message = messages[-1] if messages else None
        last_text = ""
        if last_message and last_message.get("content"):
            for block in last_message["content"]:
                if "text" in block:
                    last_text = block["text"]
                    break

        has_tool_result = False
        if last_message and last_message.get("content"):
            for block in last_message["content"]:
                if "toolResult" in block:
                    has_tool_result = True
                    break

        if has_tool_result or not tool_specs or self._call_count > 1:
            self._call_count = 0
            async for event in self._stream_text_response("Agent task completed successfully."):
                yield event
            return

        tool_spec = tool_specs[0]
        tool_input = self._build_tool_input(tool_spec, last_text)

        async for event in self._stream_tool_use(tool_spec["name"], tool_input):
            yield event

    async def _stream_text_response(self, text: str) -> AsyncIterator[StreamEvent]:
        yield {"messageStart": {"role": "assistant"}}
        yield {"contentBlockStart": {"contentBlockIndex": 0, "start": {"text": ""}}}
        yield {"contentBlockDelta": {"contentBlockIndex": 0, "delta": {"text": text}}}
        yield {"contentBlockStop": {"contentBlockIndex": 0}}
        yield {"messageStop": {"stopReason": "end_turn"}}
        yield {
            "metadata": {
                "usage": {"inputTokens": 10, "outputTokens": len(text.split()), "totalTokens": 10 + len(text.split())},
                "metrics": {"latencyMs": 100},
            },
        }

    async def _stream_tool_use(self, tool_name: str, tool_input: dict) -> AsyncIterator[StreamEvent]:
        tool_use_id = f"mock_{uuid.uuid4().hex[:12]}"

        yield {"messageStart": {"role": "assistant"}}
        yield {
            "contentBlockStart": {
                "contentBlockIndex": 0,
                "start": {"toolUse": {"toolUseId": tool_use_id, "name": tool_name}},
            },
        }

        input_json = json.dumps(tool_input)
        yield {
            "contentBlockDelta": {
                "contentBlockIndex": 0,
                "delta": {"toolUse": {"input": input_json}},
            },
        }

        yield {"contentBlockStop": {"contentBlockIndex": 0}}
        yield {"messageStop": {"stopReason": "tool_use"}}
        yield {
            "metadata": {
                "usage": {"inputTokens": 50, "outputTokens": 20, "totalTokens": 70},
                "metrics": {"latencyMs": 50},
            },
        }

    def _extract_json_from_text(self, text: str) -> str | None:
        """Extract a JSON array or object from a text string."""
        bracket_start = text.find("[")
        brace_start = text.find("{")

        if bracket_start >= 0 and (brace_start < 0 or bracket_start < brace_start):
            depth = 0
            for i in range(bracket_start, len(text)):
                if text[i] == "[":
                    depth += 1
                elif text[i] == "]":
                    depth -= 1
                    if depth == 0:
                        candidate = text[bracket_start : i + 1]
                        try:
                            json.loads(candidate)
                            return candidate
                        except json.JSONDecodeError:
                            break

        if brace_start >= 0:
            depth = 0
            for i in range(brace_start, len(text)):
                if text[i] == "{":
                    depth += 1
                elif text[i] == "}":
                    depth -= 1
                    if depth == 0:
                        candidate = text[brace_start : i + 1]
                        try:
                            json.loads(candidate)
                            return candidate
                        except json.JSONDecodeError:
                            break

        return None

    def _detect_category(self, text: str) -> str:
        """Detect product category from prompt text."""
        categories = {
            "Electronics": ["electronics", "electronic"],
            "Health & Fitness": ["health", "fitness"],
            "Home & Kitchen": ["home", "kitchen"],
            "Beauty & Personal Care": ["beauty", "personal care"],
            "Pets": ["pets", "pet"],
            "Office & School": ["office", "school"],
        }
        text_lower = text.lower()
        for cat, keywords in categories.items():
            for kw in keywords:
                if kw in text_lower:
                    return cat
        return "Electronics"

    def _build_tool_input(self, tool_spec: ToolSpec, context: str) -> dict:
        """Build tool input by analyzing the tool's schema and the prompt context.
        
        For 'category' parameters, extracts the category from the prompt text.
        For JSON string parameters (keywords_json, allocations_json, etc.),
        extracts the embedded JSON data from the prompt.
        """
        input_schema = tool_spec.get("inputSchema", {}).get("json", {})
        properties = input_schema.get("properties", {})
        required = input_schema.get("required", [])
        result = {}

        for prop_name in required:
            prop_def = properties.get(prop_name, {})

            if "category" in prop_name.lower():
                result[prop_name] = self._detect_category(context)

            elif prop_name.endswith("_json") or "json" in prop_name.lower():
                extracted = self._extract_json_from_text(context)
                if extracted:
                    result[prop_name] = extracted
                else:
                    result[prop_name] = "[]"

            elif prop_def.get("type") == "string":
                result[prop_name] = context or "default"
            elif prop_def.get("type") == "number":
                result[prop_name] = 0
            elif prop_def.get("type") == "array":
                result[prop_name] = []
            elif prop_def.get("type") == "object":
                result[prop_name] = {}

        return result
