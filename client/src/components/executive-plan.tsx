import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, TrendingUp, DollarSign, Target, Scissors, Lightbulb } from "lucide-react";
import type { ExecutiveSummary } from "@shared/schema";

export function ExecutivePlanView({ summary }: { summary: ExecutiveSummary }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10">
          <FileText className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h2 className="text-base font-semibold">Executive Plan</h2>
          <p className="text-xs text-muted-foreground">Agent 5 consolidated all findings into a revision-ready plan</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Total Budget</p>
            </div>
            <p className="text-xl font-semibold" data-testid="text-exec-budget">${summary.totalBudget.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Projected Revenue</p>
            </div>
            <p className="text-xl font-semibold" data-testid="text-exec-revenue">${summary.projectedRevenue.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <Target className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Projected ROAS</p>
            </div>
            <p className="text-xl font-semibold" data-testid="text-exec-roas">{summary.projectedRoas.toFixed(1)}x</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <Target className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Active Keywords</p>
            </div>
            <p className="text-xl font-semibold" data-testid="text-exec-active">{summary.activeKeywords}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <Scissors className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Pruned</p>
            </div>
            <p className="text-xl font-semibold text-destructive" data-testid="text-exec-pruned">{summary.prunedKeywords}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Est. Savings</p>
            </div>
            <p className="text-xl font-semibold text-emerald-500 dark:text-emerald-400" data-testid="text-exec-savings">${summary.estimatedSavings.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
              <p className="text-sm font-medium">Top Performers</p>
            </div>
            <div className="space-y-2">
              {summary.topPerformers.map((tp, i) => (
                <div key={i} className="flex items-center justify-between gap-4 py-2 border-b last:border-0" data-testid={`row-top-performer-${i}`}>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-muted text-xs font-medium text-muted-foreground">
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium">{tp.keyword}</span>
                  </div>
                  <Badge variant={tp.projectedRoas >= 4 ? "default" : "secondary"} className="text-xs tabular-nums">
                    {tp.projectedRoas.toFixed(1)}x ROAS
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium">Recommendations</p>
            </div>
            <div className="space-y-2">
              {summary.recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-2 py-2 border-b last:border-0" data-testid={`row-recommendation-${i}`}>
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-xs font-medium text-primary shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-muted-foreground leading-relaxed">{rec}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
