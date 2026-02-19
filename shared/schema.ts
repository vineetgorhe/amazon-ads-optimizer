import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const keywordSchema = z.object({
  keyword: z.string(),
  searchVolume: z.number(),
  competition: z.enum(["low", "medium", "high"]),
  cpc: z.number(),
  trendDirection: z.enum(["up", "down", "stable"]),
  trendPercent: z.number(),
  relevanceScore: z.number(),
  category: z.string(),
});

export const budgetAllocationSchema = z.object({
  keyword: z.string(),
  matchType: z.enum(["exact", "phrase", "broad"]),
  dailyBudget: z.number(),
  suggestedBid: z.number(),
  expectedImpressions: z.number(),
  expectedClicks: z.number(),
  expectedCtr: z.number(),
});

export const optimizerResultSchema = z.object({
  keyword: z.string(),
  matchType: z.enum(["exact", "phrase", "broad"]),
  bidMultiplier: z.number(),
  projectedRoas: z.number(),
  projectedRevenue: z.number(),
  projectedSpend: z.number(),
  confidenceScore: z.number(),
});

export const wasteKeywordSchema = z.object({
  keyword: z.string(),
  matchType: z.enum(["exact", "phrase", "broad"]),
  spend: z.number(),
  conversions: z.number(),
  roas: z.number(),
  reason: z.string(),
  action: z.enum(["pause", "reduce_bid", "negate"]),
  savingsEstimate: z.number(),
});

export const executiveSummarySchema = z.object({
  totalBudget: z.number(),
  projectedRevenue: z.number(),
  projectedRoas: z.number(),
  activeKeywords: z.number(),
  prunedKeywords: z.number(),
  estimatedSavings: z.number(),
  topPerformers: z.array(z.object({
    keyword: z.string(),
    projectedRoas: z.number(),
  })),
  recommendations: z.array(z.string()),
});

export const pipelineStatusSchema = z.object({
  step: z.number(),
  name: z.string(),
  status: z.enum(["pending", "running", "complete", "error"]),
  progress: z.number(),
  startedAt: z.string().nullable(),
  completedAt: z.string().nullable(),
});

export type Keyword = z.infer<typeof keywordSchema>;
export type BudgetAllocation = z.infer<typeof budgetAllocationSchema>;
export type OptimizerResult = z.infer<typeof optimizerResultSchema>;
export type WasteKeyword = z.infer<typeof wasteKeywordSchema>;
export type ExecutiveSummary = z.infer<typeof executiveSummarySchema>;
export type PipelineStatus = z.infer<typeof pipelineStatusSchema>;

export interface PipelineState {
  status: PipelineStatus[];
  keywords: Keyword[];
  budgetAllocations: BudgetAllocation[];
  optimizerResults: OptimizerResult[];
  wasteKeywords: WasteKeyword[];
  executiveSummary: ExecutiveSummary | null;
}
