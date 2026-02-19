# Intelligent Marketer - Amazon Ads Optimizer

## Overview
AI-powered prototype application demonstrating an agentic workflow for Amazon Ads performance marketing. The app uses a Python service powered by the AWS Strands Agents SDK to run a five-step pipeline where each agent handles a specialized task, passing output to the next. Users can choose a product category before running the pipeline.

## Architecture
- **Frontend**: React + TypeScript with Vite, using shadcn/ui components, recharts for data visualization
- **Backend**: Express.js API (port 5000) that proxies requests to the Python agent service
- **Python Agent Service**: FastAPI + Strands Agents SDK (port 5001) with custom @tool functions and a MockModel provider
- **No database**: This is a prototype using in-memory mock data generation

## Strands Agents Architecture
The Python service (`python_service/`) uses the AWS Strands SDK with:
- **MockModel** (`mock_model.py`): A custom model provider that simulates LLM behavior by deterministically invoking tools. In production, replace with `BedrockModel` for real LLM reasoning.
- **5 Agents** (`agents.py`): Each agent has a system prompt and a custom `@tool` function:
  - `research_keywords` - Keyword Research Agent
  - `plan_budget` - Budget Planning Agent
  - `optimize_bids` - ML Optimization Agent
  - `detect_waste` - Waste Detection Agent
  - `build_executive_plan` - Executive Planning Agent
- **Data generators** (`data.py`): Mock data for 6 product categories with 20 keywords each

## Product Categories
Users can select from: Electronics, Health & Fitness, Home & Kitchen, Beauty & Personal Care, Pets, Office & School. Each category has 20 tailored keywords.

## Pipeline Steps
1. **Keyword Research** - Generates 20 category-specific keywords with volume, CPC, competition, trends
2. **Budget Planner** - Maps budget across exact/phrase/broad match types
3. **ML Optimizer** - Simulates ROAS outcomes with bid multipliers and confidence scores
4. **Waste Watcher** - Prunes underperforming keywords with actionable recommendations
5. **Executive Plan** - Consolidates into a summary with top performers and recommendations

## Key Files
- `shared/schema.ts` - All TypeScript types and Zod schemas
- `client/src/pages/home.tsx` - Main page with pipeline orchestration and category selection
- `client/src/components/keyword-research.tsx` - Step 1 view
- `client/src/components/budget-planner.tsx` - Step 2 view with pie chart
- `client/src/components/ml-optimizer.tsx` - Step 3 view with bar chart
- `client/src/components/waste-watcher.tsx` - Step 4 view
- `client/src/components/executive-plan.tsx` - Step 5 view
- `server/routes.ts` - Express routes that proxy to Python service, auto-starts Python process
- `python_service/app.py` - FastAPI endpoints for the agent pipeline
- `python_service/agents.py` - Strands Agent definitions with @tool decorators
- `python_service/mock_model.py` - MockModel provider implementing Strands Model interface
- `python_service/data.py` - Category keyword seeds and mock data generators

## API
- `GET /api/categories` - Returns list of available product categories
- `POST /api/pipeline/step/:stepNum` - Runs a specific pipeline step (1-5), accepts previousData and category in body

## Service Startup
The Express server (`npm run dev`) automatically spawns the Python Strands service on port 5001. Both services start from the single "Start application" workflow.
