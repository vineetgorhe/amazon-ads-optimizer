# Intelligent Marketer - Amazon Ads Optimizer

## Overview
AI-powered prototype application demonstrating an agentic workflow for Amazon Ads performance marketing. The app simulates a five-step pipeline where each "agent" handles a specialized task, passing output to the next. Users can choose a product category before running the pipeline.

## Architecture
- **Frontend**: React + TypeScript with Vite, using shadcn/ui components, recharts for data visualization
- **Backend**: Express.js API with mock data generators simulating each pipeline step
- **No database**: This is a prototype using in-memory mock data generation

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
- `server/routes.ts` - All backend API routes with mock data generators

## API
- `GET /api/categories` - Returns list of available product categories
- `POST /api/pipeline/step/:stepNum` - Runs a specific pipeline step (1-5), accepts previousData and category in body
