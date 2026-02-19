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

const CATEGORY_KEYWORDS: Record<string, { keyword: string; subcategory: string }[]> = {
  Electronics: [
    { keyword: "wireless earbuds", subcategory: "Audio" },
    { keyword: "bluetooth headphones", subcategory: "Audio" },
    { keyword: "noise cancelling headphones", subcategory: "Audio" },
    { keyword: "portable charger 20000mah", subcategory: "Accessories" },
    { keyword: "usb c hub adapter", subcategory: "Accessories" },
    { keyword: "smart watch fitness", subcategory: "Wearables" },
    { keyword: "wireless charging pad", subcategory: "Accessories" },
    { keyword: "laptop stand adjustable", subcategory: "Accessories" },
    { keyword: "mechanical keyboard", subcategory: "Peripherals" },
    { keyword: "gaming mouse wireless", subcategory: "Peripherals" },
    { keyword: "4k webcam streaming", subcategory: "Peripherals" },
    { keyword: "bluetooth speaker waterproof", subcategory: "Audio" },
    { keyword: "tablet stand holder", subcategory: "Accessories" },
    { keyword: "fast charger iphone", subcategory: "Accessories" },
    { keyword: "smart home hub", subcategory: "Smart Home" },
    { keyword: "ring doorbell camera", subcategory: "Smart Home" },
    { keyword: "wireless mouse ergonomic", subcategory: "Peripherals" },
    { keyword: "hdmi cable 4k", subcategory: "Cables" },
    { keyword: "power strip surge protector", subcategory: "Accessories" },
    { keyword: "monitor arm desk mount", subcategory: "Accessories" },
  ],
  "Health & Fitness": [
    { keyword: "protein powder whey", subcategory: "Supplements" },
    { keyword: "creatine monohydrate", subcategory: "Supplements" },
    { keyword: "pre workout supplement", subcategory: "Supplements" },
    { keyword: "yoga mat thick", subcategory: "Equipment" },
    { keyword: "resistance bands set", subcategory: "Equipment" },
    { keyword: "adjustable dumbbells", subcategory: "Equipment" },
    { keyword: "foam roller muscle", subcategory: "Recovery" },
    { keyword: "massage gun deep tissue", subcategory: "Recovery" },
    { keyword: "fitness tracker watch", subcategory: "Wearables" },
    { keyword: "jump rope weighted", subcategory: "Equipment" },
    { keyword: "kettlebell adjustable", subcategory: "Equipment" },
    { keyword: "pull up bar doorway", subcategory: "Equipment" },
    { keyword: "water bottle stainless", subcategory: "Hydration" },
    { keyword: "electrolyte powder", subcategory: "Supplements" },
    { keyword: "collagen peptides powder", subcategory: "Supplements" },
    { keyword: "running shoes cushioned", subcategory: "Footwear" },
    { keyword: "compression socks running", subcategory: "Apparel" },
    { keyword: "gym bag duffle", subcategory: "Accessories" },
    { keyword: "blender bottle shaker", subcategory: "Hydration" },
    { keyword: "ab roller wheel", subcategory: "Equipment" },
  ],
  "Home & Kitchen": [
    { keyword: "air fryer large capacity", subcategory: "Appliances" },
    { keyword: "instant pot pressure cooker", subcategory: "Appliances" },
    { keyword: "coffee maker drip", subcategory: "Appliances" },
    { keyword: "nonstick pan set", subcategory: "Cookware" },
    { keyword: "knife set kitchen block", subcategory: "Cutlery" },
    { keyword: "vacuum cleaner cordless", subcategory: "Cleaning" },
    { keyword: "robot vacuum mop", subcategory: "Cleaning" },
    { keyword: "bed sheets queen", subcategory: "Bedding" },
    { keyword: "memory foam pillow", subcategory: "Bedding" },
    { keyword: "shower curtain liner", subcategory: "Bath" },
    { keyword: "storage containers food", subcategory: "Organization" },
    { keyword: "cutting board bamboo", subcategory: "Cutlery" },
    { keyword: "blender smoothie maker", subcategory: "Appliances" },
    { keyword: "toaster oven countertop", subcategory: "Appliances" },
    { keyword: "dish drying rack", subcategory: "Organization" },
    { keyword: "trash can touchless", subcategory: "Organization" },
    { keyword: "laundry detergent pods", subcategory: "Cleaning" },
    { keyword: "candle scented soy", subcategory: "Decor" },
    { keyword: "throw blanket couch", subcategory: "Decor" },
    { keyword: "wall shelves floating", subcategory: "Decor" },
  ],
  "Beauty & Personal Care": [
    { keyword: "vitamin c serum face", subcategory: "Skincare" },
    { keyword: "retinol cream anti aging", subcategory: "Skincare" },
    { keyword: "hyaluronic acid serum", subcategory: "Skincare" },
    { keyword: "sunscreen spf 50 face", subcategory: "Skincare" },
    { keyword: "face moisturizer daily", subcategory: "Skincare" },
    { keyword: "hair dryer professional", subcategory: "Hair Care" },
    { keyword: "curling iron ceramic", subcategory: "Hair Care" },
    { keyword: "dry shampoo spray", subcategory: "Hair Care" },
    { keyword: "makeup brush set", subcategory: "Makeup" },
    { keyword: "foundation full coverage", subcategory: "Makeup" },
    { keyword: "mascara waterproof", subcategory: "Makeup" },
    { keyword: "lip gloss set", subcategory: "Makeup" },
    { keyword: "electric toothbrush sonic", subcategory: "Oral Care" },
    { keyword: "teeth whitening strips", subcategory: "Oral Care" },
    { keyword: "deodorant natural aluminum free", subcategory: "Body Care" },
    { keyword: "body lotion moisturizing", subcategory: "Body Care" },
    { keyword: "nail polish gel kit", subcategory: "Nails" },
    { keyword: "face wash cleanser", subcategory: "Skincare" },
    { keyword: "eye cream dark circles", subcategory: "Skincare" },
    { keyword: "perfume women long lasting", subcategory: "Fragrance" },
  ],
  "Pets": [
    { keyword: "dog food grain free", subcategory: "Dog Food" },
    { keyword: "dog treats training", subcategory: "Dog Treats" },
    { keyword: "dog bed orthopedic", subcategory: "Dog Beds" },
    { keyword: "dog harness no pull", subcategory: "Dog Gear" },
    { keyword: "dog toys indestructible", subcategory: "Dog Toys" },
    { keyword: "cat litter clumping", subcategory: "Cat Litter" },
    { keyword: "cat tree tower", subcategory: "Cat Furniture" },
    { keyword: "cat food wet grain free", subcategory: "Cat Food" },
    { keyword: "cat toys interactive", subcategory: "Cat Toys" },
    { keyword: "pet camera treat dispenser", subcategory: "Tech" },
    { keyword: "dog crate foldable", subcategory: "Dog Gear" },
    { keyword: "flea tick prevention dog", subcategory: "Health" },
    { keyword: "dog shampoo oatmeal", subcategory: "Grooming" },
    { keyword: "cat scratching post", subcategory: "Cat Furniture" },
    { keyword: "pet water fountain", subcategory: "Accessories" },
    { keyword: "dog leash retractable", subcategory: "Dog Gear" },
    { keyword: "puppy training pads", subcategory: "Training" },
    { keyword: "fish tank starter kit", subcategory: "Aquarium" },
    { keyword: "bird cage large", subcategory: "Bird" },
    { keyword: "dog dental chews", subcategory: "Dog Treats" },
  ],
  "Office & School": [
    { keyword: "standing desk electric", subcategory: "Desks" },
    { keyword: "ergonomic office chair", subcategory: "Chairs" },
    { keyword: "monitor riser stand", subcategory: "Accessories" },
    { keyword: "desk organizer drawer", subcategory: "Organization" },
    { keyword: "planner 2025 daily", subcategory: "Stationery" },
    { keyword: "notebook spiral college", subcategory: "Stationery" },
    { keyword: "pen set gel ink", subcategory: "Writing" },
    { keyword: "highlighter set pastel", subcategory: "Writing" },
    { keyword: "whiteboard magnetic", subcategory: "Boards" },
    { keyword: "label maker machine", subcategory: "Organization" },
    { keyword: "file folders hanging", subcategory: "Organization" },
    { keyword: "desk lamp led adjustable", subcategory: "Lighting" },
    { keyword: "backpack laptop 15 inch", subcategory: "Bags" },
    { keyword: "printer wireless color", subcategory: "Equipment" },
    { keyword: "paper shredder cross cut", subcategory: "Equipment" },
    { keyword: "sticky notes bulk", subcategory: "Stationery" },
    { keyword: "calculator scientific", subcategory: "Equipment" },
    { keyword: "webcam hd 1080p", subcategory: "Tech" },
    { keyword: "noise cancelling headset", subcategory: "Tech" },
    { keyword: "cable management clips", subcategory: "Organization" },
  ],
};

const AVAILABLE_CATEGORIES = Object.keys(CATEGORY_KEYWORDS);

function generateKeywords(category: string): Keyword[] {
  const kwList = CATEGORY_KEYWORDS[category] || CATEGORY_KEYWORDS["Electronics"];

  return kwList.map(k => ({
    keyword: k.keyword,
    category: k.subcategory,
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

  app.get("/api/categories", (_req, res) => {
    res.json({ categories: AVAILABLE_CATEGORIES });
  });

  app.post("/api/pipeline/step/:stepNum", async (req, res) => {
    const stepNum = parseInt(req.params.stepNum);
    const { previousData, category } = req.body;

    await delay(rand(800, 1800));

    try {
      switch (stepNum) {
        case 1: {
          const keywords = generateKeywords(category || "Electronics");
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
