import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { DollarSign } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import type { BudgetAllocation } from "@shared/schema";

const MATCH_COLORS: Record<string, string> = {
  exact: "hsl(221, 83%, 53%)",
  phrase: "hsl(269, 83%, 48%)",
  broad: "hsl(173, 58%, 39%)",
};

function MatchTypeBadge({ type }: { type: string }) {
  const variant = type === "exact" ? "default" : type === "phrase" ? "secondary" : "outline";
  return <Badge variant={variant} className="text-xs capitalize">{type}</Badge>;
}

export function BudgetPlannerView({ allocations }: { allocations: BudgetAllocation[] }) {
  const totalBudget = allocations.reduce((sum, a) => sum + a.dailyBudget, 0);
  const totalImpressions = allocations.reduce((sum, a) => sum + a.expectedImpressions, 0);
  const totalClicks = allocations.reduce((sum, a) => sum + a.expectedClicks, 0);
  const avgCtr = allocations.reduce((sum, a) => sum + a.expectedCtr, 0) / allocations.length;

  const byMatchType = allocations.reduce<Record<string, number>>((acc, a) => {
    acc[a.matchType] = (acc[a.matchType] || 0) + a.dailyBudget;
    return acc;
  }, {});

  const pieData = Object.entries(byMatchType).map(([name, value]) => ({ name, value: Math.round(value) }));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10">
          <DollarSign className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h2 className="text-base font-semibold">Budget Allocation Plan</h2>
          <p className="text-xs text-muted-foreground">Agent 2 mapped ${totalBudget.toFixed(0)} daily budget across {allocations.length} keyword-match combinations</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Daily Budget</p>
            <p className="text-2xl font-semibold" data-testid="text-daily-budget">${totalBudget.toFixed(0)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Expected Impressions</p>
            <p className="text-2xl font-semibold" data-testid="text-expected-impressions">{totalImpressions.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Expected Clicks</p>
            <p className="text-2xl font-semibold" data-testid="text-expected-clicks">{totalClicks.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Avg. CTR</p>
            <p className="text-2xl font-semibold" data-testid="text-avg-ctr">{(avgCtr * 100).toFixed(1)}%</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-3">Budget by Match Type</p>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={MATCH_COLORS[entry.name] || "#888"} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [`$${value}`, "Daily Budget"]}
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: "12px" }}
                  />
                  <Legend
                    formatter={(value: string) => <span className="text-xs capitalize">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Keyword</TableHead>
                  <TableHead>Match Type</TableHead>
                  <TableHead className="text-right">Daily Budget</TableHead>
                  <TableHead className="text-right">Bid</TableHead>
                  <TableHead className="text-right">Impressions</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                  <TableHead className="text-right">CTR</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allocations.map((a, i) => (
                  <TableRow key={i} data-testid={`row-allocation-${i}`}>
                    <TableCell className="font-medium">{a.keyword}</TableCell>
                    <TableCell><MatchTypeBadge type={a.matchType} /></TableCell>
                    <TableCell className="text-right tabular-nums">${a.dailyBudget.toFixed(2)}</TableCell>
                    <TableCell className="text-right tabular-nums">${a.suggestedBid.toFixed(2)}</TableCell>
                    <TableCell className="text-right tabular-nums">{a.expectedImpressions.toLocaleString()}</TableCell>
                    <TableCell className="text-right tabular-nums">{a.expectedClicks.toLocaleString()}</TableCell>
                    <TableCell className="text-right tabular-nums">{(a.expectedCtr * 100).toFixed(1)}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
