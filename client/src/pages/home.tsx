import { useState, useCallback, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Search,
  DollarSign,
  Brain,
  Trash2,
  FileText,
  Play,
  RotateCcw,
  ChevronRight,
  Zap,
  Sparkles,
  CheckCircle2,
  Loader2,
  Circle,
  AlertCircle,
  Tag,
} from "lucide-react";
import { KeywordResearchView } from "@/components/keyword-research";
import { BudgetPlannerView } from "@/components/budget-planner";
import { MlOptimizerView } from "@/components/ml-optimizer";
import { WasteWatcherView } from "@/components/waste-watcher";
import { ExecutivePlanView } from "@/components/executive-plan";
import type { PipelineState } from "@shared/schema";

const STEPS = [
  { name: "Keyword Research", icon: Search, description: "Analyze keyword trends, volumes, and competition" },
  { name: "Budget Planner", icon: DollarSign, description: "Map budget across keyword match types" },
  { name: "ML Optimizer", icon: Brain, description: "Simulate ROAS outcomes with bid multipliers" },
  { name: "Waste Watcher", icon: Trash2, description: "Prune ineffective keywords to save spend" },
  { name: "Executive Plan", icon: FileText, description: "Consolidate into a revision-ready plan" },
];

const initialPipelineState: PipelineState = {
  status: STEPS.map((s, i) => ({
    step: i + 1,
    name: s.name,
    status: "pending" as const,
    progress: 0,
    startedAt: null,
    completedAt: null,
  })),
  keywords: [],
  budgetAllocations: [],
  optimizerResults: [],
  wasteKeywords: [],
  executiveSummary: null,
};

function StepStatusIcon({ status }: { status: string }) {
  switch (status) {
    case "complete":
      return <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />;
    case "running":
      return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
    case "error":
      return <AlertCircle className="w-4 h-4 text-destructive" />;
    default:
      return <Circle className="w-4 h-4 text-muted-foreground/40" />;
  }
}

export default function Home() {
  const [pipeline, setPipeline] = useState<PipelineState>(initialPipelineState);
  const [activeTab, setActiveTab] = useState("overview");
  const [isRunning, setIsRunning] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Electronics");
  const abortRef = useRef(false);

  const { data: categoriesData } = useQuery<{ categories: string[] }>({
    queryKey: ["/api/categories"],
  });

  const categories = categoriesData?.categories || [];

  const stepMutation = useMutation({
    mutationFn: async ({ stepNum, previousData, category }: { stepNum: number; previousData: Record<string, unknown>; category: string }) => {
      const res = await apiRequest("POST", `/api/pipeline/step/${stepNum}`, { previousData, category });
      return await res.json();
    },
  });

  const runStep = useCallback(async (stepNum: number, prevState: PipelineState, category: string): Promise<PipelineState> => {
    if (abortRef.current) return prevState;

    setPipeline(prev => ({
      ...prev,
      status: prev.status.map(s =>
        s.step === stepNum
          ? { ...s, status: "running" as const, progress: 0, startedAt: new Date().toISOString() }
          : s
      ),
    }));

    const progressInterval = setInterval(() => {
      setPipeline(prev => ({
        ...prev,
        status: prev.status.map(s =>
          s.step === stepNum && s.status === "running"
            ? { ...s, progress: Math.min(s.progress + Math.random() * 15, 90) }
            : s
        ),
      }));
    }, 200);

    try {
      const data = await stepMutation.mutateAsync({
        stepNum,
        category,
        previousData: {
          keywords: prevState.keywords,
          budgetAllocations: prevState.budgetAllocations,
          optimizerResults: prevState.optimizerResults,
          wasteKeywords: prevState.wasteKeywords,
        },
      });

      clearInterval(progressInterval);

      const newState: PipelineState = {
        ...prevState,
        status: prevState.status.map(s =>
          s.step === stepNum
            ? { ...s, status: "complete" as const, progress: 100, completedAt: new Date().toISOString() }
            : s
        ),
      };

      if (stepNum === 1) newState.keywords = data.keywords;
      if (stepNum === 2) newState.budgetAllocations = data.budgetAllocations;
      if (stepNum === 3) newState.optimizerResults = data.optimizerResults;
      if (stepNum === 4) newState.wasteKeywords = data.wasteKeywords;
      if (stepNum === 5) newState.executiveSummary = data.executiveSummary;

      setPipeline(newState);
      return newState;
    } catch {
      clearInterval(progressInterval);
      setPipeline(prev => ({
        ...prev,
        status: prev.status.map(s =>
          s.step === stepNum
            ? { ...s, status: "error" as const, progress: 0 }
            : s
        ),
      }));
      throw new Error(`Step ${stepNum} failed`);
    }
  }, [stepMutation]);

  const runPipeline = useCallback(async () => {
    abortRef.current = false;
    setIsRunning(true);
    setPipeline(initialPipelineState);
    setActiveTab("overview");

    let state = { ...initialPipelineState };
    const tabMap: Record<number, string> = { 1: "keywords", 2: "budget", 3: "optimizer", 4: "waste", 5: "executive" };

    try {
      for (let i = 1; i <= 5; i++) {
        if (abortRef.current) break;
        state = await runStep(i, state, selectedCategory);
        setActiveTab(tabMap[i] || "overview");
        if (i < 5) await new Promise(r => setTimeout(r, 400));
      }
    } catch {
    } finally {
      setIsRunning(false);
    }
  }, [runStep, selectedCategory]);

  const resetPipeline = useCallback(() => {
    abortRef.current = true;
    setIsRunning(false);
    setPipeline(initialPipelineState);
    setActiveTab("overview");
  }, []);

  const completedSteps = pipeline.status.filter(s => s.status === "complete").length;
  const overallProgress = (completedSteps / 5) * 100;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-md bg-primary text-primary-foreground">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight" data-testid="text-app-title">Intelligent Marketer</h1>
              <p className="text-xs text-muted-foreground leading-tight">Amazon Ads Performance Optimizer</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select value={selectedCategory} onValueChange={setSelectedCategory} disabled={isRunning}>
              <SelectTrigger className="w-[180px]" data-testid="select-category">
                <Tag className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat} data-testid={`select-item-${cat.toLowerCase().replace(/[^a-z]/g, "-")}`}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!isRunning ? (
              <Button onClick={runPipeline} data-testid="button-run-pipeline">
                <Play className="w-4 h-4" />
                Run Pipeline
              </Button>
            ) : (
              <Button variant="outline" onClick={resetPipeline} data-testid="button-reset-pipeline">
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
          {STEPS.map((step, i) => {
            const stepStatus = pipeline.status[i];
            const Icon = step.icon;
            const isActive = stepStatus.status === "running";
            const isDone = stepStatus.status === "complete";
            return (
              <div key={i} className="relative">
                <Card
                  className={`transition-all duration-300 ${isActive ? "ring-2 ring-primary/50" : ""} ${isDone ? "border-emerald-500/30 dark:border-emerald-400/30" : ""}`}
                  data-testid={`card-step-${i + 1}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-md ${isDone ? "bg-emerald-500/10 dark:bg-emerald-400/10" : isActive ? "bg-primary/10" : "bg-muted"}`}>
                        <Icon className={`w-4 h-4 ${isDone ? "text-emerald-500 dark:text-emerald-400" : isActive ? "text-primary" : "text-muted-foreground"}`} />
                      </div>
                      <StepStatusIcon status={stepStatus.status} />
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">Step {i + 1}</p>
                    <p className="text-sm font-medium leading-tight mb-1">{step.name}</p>
                    <p className="text-xs text-muted-foreground leading-snug">{step.description}</p>
                    {isActive && (
                      <div className="mt-3">
                        <Progress value={stepStatus.progress} className="h-1.5" />
                      </div>
                    )}
                  </CardContent>
                </Card>
                {i < 4 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-3 -translate-y-1/2 z-10">
                    <ChevronRight className={`w-4 h-4 ${isDone ? "text-emerald-500 dark:text-emerald-400" : "text-muted-foreground/30"}`} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {isRunning && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Pipeline Progress
                <Badge variant="outline" className="ml-2 text-xs">{selectedCategory}</Badge>
              </p>
              <p className="text-sm font-medium">{completedSteps}/5 steps</p>
            </div>
            <Progress value={overallProgress} className="h-2" />
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex-wrap" data-testid="tabs-pipeline">
            <TabsTrigger value="overview" data-testid="tab-trigger-overview">
              <Zap className="w-3.5 h-3.5 mr-1.5" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="keywords" disabled={pipeline.keywords.length === 0} data-testid="tab-trigger-keywords">
              <Search className="w-3.5 h-3.5 mr-1.5" />
              Keywords
            </TabsTrigger>
            <TabsTrigger value="budget" disabled={pipeline.budgetAllocations.length === 0} data-testid="tab-trigger-budget">
              <DollarSign className="w-3.5 h-3.5 mr-1.5" />
              Budget
            </TabsTrigger>
            <TabsTrigger value="optimizer" disabled={pipeline.optimizerResults.length === 0} data-testid="tab-trigger-optimizer">
              <Brain className="w-3.5 h-3.5 mr-1.5" />
              Optimizer
            </TabsTrigger>
            <TabsTrigger value="waste" disabled={pipeline.wasteKeywords.length === 0} data-testid="tab-trigger-waste">
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              Waste
            </TabsTrigger>
            <TabsTrigger value="executive" disabled={!pipeline.executiveSummary} data-testid="tab-trigger-executive">
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              Executive
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <OverviewPanel
              pipeline={pipeline}
              isRunning={isRunning}
              selectedCategory={selectedCategory}
              categories={categories}
              onCategoryChange={setSelectedCategory}
              onRun={runPipeline}
            />
          </TabsContent>
          <TabsContent value="keywords">
            <KeywordResearchView keywords={pipeline.keywords} />
          </TabsContent>
          <TabsContent value="budget">
            <BudgetPlannerView allocations={pipeline.budgetAllocations} />
          </TabsContent>
          <TabsContent value="optimizer">
            <MlOptimizerView results={pipeline.optimizerResults} />
          </TabsContent>
          <TabsContent value="waste">
            <WasteWatcherView wasteKeywords={pipeline.wasteKeywords} />
          </TabsContent>
          <TabsContent value="executive">
            {pipeline.executiveSummary && <ExecutivePlanView summary={pipeline.executiveSummary} />}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function OverviewPanel({
  pipeline,
  isRunning,
  selectedCategory,
  categories,
  onCategoryChange,
  onRun,
}: {
  pipeline: PipelineState;
  isRunning: boolean;
  selectedCategory: string;
  categories: string[];
  onCategoryChange: (cat: string) => void;
  onRun: () => void;
}) {
  const hasRun = pipeline.status.some(s => s.status !== "pending");

  if (!hasRun) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center max-w-lg mx-auto space-y-5">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mx-auto">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold" data-testid="text-overview-title">Intelligent Marketer</h2>
              <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-overview-description">
                An AI-powered five-step pipeline for Amazon Ads performance marketing.
                Select a product category, then launch the pipeline to watch each agent
                analyze, plan, optimize, and consolidate your ad strategy.
              </p>
            </div>

            <div className="flex flex-col items-center gap-3">
              <label className="text-sm font-medium">Choose a product category</label>
              <Select value={selectedCategory} onValueChange={onCategoryChange}>
                <SelectTrigger className="w-[220px]" data-testid="select-category-overview">
                  <Tag className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat} data-testid={`select-item-overview-${cat.toLowerCase().replace(/[^a-z]/g, "-")}`}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 text-left">
              {STEPS.map((step, i) => (
                <div key={i} className="flex items-start gap-3" data-testid={`text-step-info-${i + 1}`}>
                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium text-muted-foreground shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{step.name}</p>
                    <p className="text-xs text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={onRun} className="mt-2" data-testid="button-launch-pipeline">
              <Play className="w-4 h-4" />
              Launch Pipeline
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <h3 className="text-base font-semibold" data-testid="text-execution-log-title">Agent Execution Log</h3>
            <Badge variant="outline" className="gap-1">
              <Tag className="w-3 h-3" />
              {selectedCategory}
            </Badge>
          </div>
          <div className="space-y-3">
            {pipeline.status.map((step, i) => (
              <div key={i} className="flex items-center gap-3" data-testid={`row-execution-step-${i + 1}`}>
                <StepStatusIcon status={step.status} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-medium">{step.name}</p>
                    {step.completedAt && step.startedAt && (
                      <span className="text-xs text-muted-foreground tabular-nums" data-testid={`text-step-duration-${i + 1}`}>
                        {((new Date(step.completedAt).getTime() - new Date(step.startedAt).getTime()) / 1000).toFixed(1)}s
                      </span>
                    )}
                  </div>
                  {step.status === "running" && (
                    <Progress value={step.progress} className="h-1 mt-1.5" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
