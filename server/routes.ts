import type { Express } from "express";
import { createServer, type Server } from "http";
import type { Keyword, BudgetAllocation, OptimizerResult, WasteKeyword, ExecutiveSummary } from "@shared/schema";

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateKeywords(): Keyword[] {
  const keywords = [
    { keyword: "wireless earbuds", category: "Electronics" },
    { keyword: "bluetooth headphones", category: "Electronics" },
    { keyword: "noise cancelling headphones", category: "Electronics" },
    { keyword: "running shoes men", category: "Footwear" },
    { keyword: "trail running shoes", category: "Footwear" },
    { keyword: "protein powder", category: "Health" },
    { keyword: "yoga mat", category: "Fitness" },
    { keyword: "resistance bands", category: "Fitness" },
    { keyword: "water bottle stainless", category: "Kitchen" },
    { keyword: "air fryer", category: "Kitchen" },
    { keyword: "portable charger", category: "Electronics" },
    { keyword: "laptop stand", category: "Office" },
    { keyword: "standing desk", category: "Office" },
    { keyword: "ergonomic mouse", category: "Office" },
    { keyword: "skincare routine", category: "Beauty" },
    { keyword: "vitamin c serum", category: "Beauty" },
    { keyword: "face moisturizer", category: "Beauty" },
    { keyword: "dog treats organic", category: "Pets" },
    { keyword: "cat litter box", category: "Pets" },
    { keyword: "smart watch fitness", category: "Electronics" },
  ];

  return keywords.map(k => ({
    ...k,
    searchVolume: Math.round(rand(1000, 120000)),
    competition: pick(["low", "medium", "high"] as const),
    cpc: parseFloat(rand(0.35, 8.50).toFixed(2)),
    trendDirection: pick(["up", "down", "stable"] as const),
    trendPercent: parseFloat(rand(-25, 45).toFixed(1)),
    relevanceScore: parseFloat(rand(0.4, 0.98).toFixed(2)),
  }));
}

function generateBudgetAllocations(keywords: Keyword[]): BudgetAllocation[] {
  const matchTypes: ("exact" | "phrase" | "broad")[] = ["exact", "phrase", "broad"];
  const allocations: BudgetAllocation[] = [];

  for (const kw of keywords) {
    const selectedTypes = matchTypes.filter(() => Math.random() > 0.3);
    if (selectedTypes.length === 0) selectedTypes.push("exact");

    for (const mt of selectedTypes) {
      const budgetMultiplier = mt === "exact" ? 1.2 : mt === "phrase" ? 0.9 : 0.6;
      const dailyBudget = parseFloat((kw.cpc * rand(8, 25) * budgetMultiplier).toFixed(2));
      const suggestedBid = parseFloat((kw.cpc * rand(0.8, 1.3)).toFixed(2));
      const expectedImpressions = Math.round(kw.searchVolume * rand(0.02, 0.12));
      const ctr = mt === "exact" ? rand(0.03, 0.12) : mt === "phrase" ? rand(0.02, 0.08) : rand(0.01, 0.05);
      const expectedClicks = Math.round(expectedImpressions * ctr);

      allocations.push({
        keyword: kw.keyword,
        matchType: mt,
        dailyBudget,
        suggestedBid,
        expectedImpressions,
        expectedClicks,
        expectedCtr: parseFloat(ctr.toFixed(4)),
      });
    }
  }

  return allocations;
}

function generateOptimizerResults(allocations: BudgetAllocation[]): OptimizerResult[] {
  return allocations.map(a => {
    const bidMultiplier = parseFloat(rand(0.6, 2.2).toFixed(2));
    const baseRoas = a.matchType === "exact" ? rand(2.5, 7) : a.matchType === "phrase" ? rand(1.5, 5.5) : rand(0.8, 4);
    const roasAdjustment = bidMultiplier > 1.3 ? rand(0.7, 1.0) : bidMultiplier < 0.8 ? rand(1.0, 1.4) : 1;
    const projectedRoas = parseFloat((baseRoas * roasAdjustment).toFixed(2));
    const projectedSpend = Math.round(a.dailyBudget * 30 * bidMultiplier);
    const projectedRevenue = Math.round(projectedSpend * projectedRoas);
    const confidenceScore = parseFloat(rand(0.55, 0.95).toFixed(2));

    return {
      keyword: a.keyword,
      matchType: a.matchType,
      bidMultiplier,
      projectedRoas,
      projectedRevenue,
      projectedSpend,
      confidenceScore,
    };
  });
}

function generateWasteKeywords(optimizerResults: OptimizerResult[]): WasteKeyword[] {
  const lowPerformers = optimizerResults
    .filter(r => r.projectedRoas < 2.0)
    .sort((a, b) => a.projectedRoas - b.projectedRoas)
    .slice(0, Math.max(3, Math.floor(optimizerResults.length * 0.2)));

  const reasons = [
    "ROAS consistently below target threshold",
    "High spend with minimal conversions",
    "Click-through rate declining over 30 days",
    "Cost per acquisition exceeds product margin",
    "Broad match cannibalizing exact match traffic",
    "Search term report shows irrelevant queries",
    "Conversion rate dropped below 1%",
    "Competition increased CPC beyond profitable range",
  ];

  return lowPerformers.map(r => ({
    keyword: r.keyword,
    matchType: r.matchType,
    spend: r.projectedSpend,
    conversions: Math.round(rand(0, 5)),
    roas: r.projectedRoas,
    reason: pick(reasons),
    action: r.projectedRoas < 0.8 ? "pause" as const : r.projectedRoas < 1.2 ? "negate" as const : "reduce_bid" as const,
    savingsEstimate: Math.round(r.projectedSpend * rand(0.4, 0.8)),
  }));
}

function generateExecutiveSummary(
  keywords: Keyword[],
  optimizerResults: OptimizerResult[],
  wasteKeywords: WasteKeyword[]
): ExecutiveSummary {
  const activeResults = optimizerResults.filter(
    r => !wasteKeywords.some(w => w.keyword === r.keyword && w.matchType === r.matchType)
  );

  const totalSpend = activeResults.reduce((s, r) => s + r.projectedSpend, 0);
  const totalRevenue = activeResults.reduce((s, r) => s + r.projectedRevenue, 0);
  const totalSavings = wasteKeywords.reduce((s, w) => s + w.savingsEstimate, 0);

  const topPerformers = activeResults
    .sort((a, b) => b.projectedRoas - a.projectedRoas)
    .slice(0, 5)
    .map(r => ({ keyword: r.keyword, projectedRoas: r.projectedRoas }));

  return {
    totalBudget: totalSpend,
    projectedRevenue: totalRevenue,
    projectedRoas: parseFloat((totalRevenue / totalSpend).toFixed(2)),
    activeKeywords: activeResults.length,
    prunedKeywords: wasteKeywords.length,
    estimatedSavings: totalSavings,
    topPerformers,
    recommendations: [
      `Increase budget allocation for "${topPerformers[0]?.keyword}" — projected ${topPerformers[0]?.projectedRoas.toFixed(1)}x ROAS with high confidence.`,
      `Pause ${wasteKeywords.filter(w => w.action === "pause").length} keyword(s) immediately to reclaim $${Math.round(totalSavings * 0.6).toLocaleString()} in monthly spend.`,
      `Shift broad match budgets to exact and phrase match types where ROAS is 40-60% higher on average.`,
      `Test dayparting for top 5 keywords — peak conversion windows suggest 20% efficiency gains.`,
      `Add negative keywords from waste watcher findings to prevent spend leakage on irrelevant queries.`,
      `Re-evaluate bid multipliers monthly; the ML model shows confidence degrades beyond 45-day windows.`,
    ],
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/pipeline/step/:stepNum", async (req, res) => {
    const stepNum = parseInt(req.params.stepNum);
    const { previousData } = req.body;

    await delay(rand(800, 1800));

    try {
      switch (stepNum) {
        case 1: {
          const keywords = generateKeywords();
          res.json({ keywords });
          break;
        }
        case 2: {
          const keywords: Keyword[] = previousData?.keywords || [];
          const budgetAllocations = generateBudgetAllocations(keywords);
          res.json({ budgetAllocations });
          break;
        }
        case 3: {
          const allocations: BudgetAllocation[] = previousData?.budgetAllocations || [];
          const optimizerResults = generateOptimizerResults(allocations);
          res.json({ optimizerResults });
          break;
        }
        case 4: {
          const optimizerResults: OptimizerResult[] = previousData?.optimizerResults || [];
          const wasteKeywords = generateWasteKeywords(optimizerResults);
          res.json({ wasteKeywords });
          break;
        }
        case 5: {
          const keywords: Keyword[] = previousData?.keywords || [];
          const optimizerResults: OptimizerResult[] = previousData?.optimizerResults || [];
          const wasteKeywords: WasteKeyword[] = previousData?.wasteKeywords || [];
          const executiveSummary = generateExecutiveSummary(keywords, optimizerResults, wasteKeywords);
          res.json({ executiveSummary });
          break;
        }
        default:
          res.status(400).json({ error: "Invalid step number" });
      }
    } catch (error) {
      res.status(500).json({ error: "Pipeline step failed" });
    }
  });

  return httpServer;
}
