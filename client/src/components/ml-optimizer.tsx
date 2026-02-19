import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Brain } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Cell } from "recharts";
import type { OptimizerResult } from "@shared/schema";

function ConfidenceBadge({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const variant = pct >= 80 ? "default" : pct >= 60 ? "secondary" : "outline";
  return <Badge variant={variant} className="text-xs tabular-nums">{pct}%</Badge>;
}

function RoasBadge({ roas }: { roas: number }) {
  if (roas >= 4) return <Badge variant="default" className="text-xs tabular-nums">{roas.toFixed(1)}x</Badge>;
  if (roas >= 2) return <Badge variant="secondary" className="text-xs tabular-nums">{roas.toFixed(1)}x</Badge>;
  return <Badge variant="destructive" className="text-xs tabular-nums">{roas.toFixed(1)}x</Badge>;
}

export function MlOptimizerView({ results }: { results: OptimizerResult[] }) {
  const avgRoas = results.reduce((sum, r) => sum + r.projectedRoas, 0) / results.length;
  const totalRevenue = results.reduce((sum, r) => sum + r.projectedRevenue, 0);
  const totalSpend = results.reduce((sum, r) => sum + r.projectedSpend, 0);
  const avgConfidence = results.reduce((sum, r) => sum + r.confidenceScore, 0) / results.length;

  const chartData = results
    .sort((a, b) => b.projectedRoas - a.projectedRoas)
    .slice(0, 10)
    .map(r => ({
      name: r.keyword.length > 18 ? r.keyword.slice(0, 18) + "..." : r.keyword,
      roas: parseFloat(r.projectedRoas.toFixed(1)),
      revenue: Math.round(r.projectedRevenue),
    }));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10">
          <Brain className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h2 className="text-base font-semibold">ML ROAS Optimizer</h2>
          <p className="text-xs text-muted-foreground">Agent 3 simulated outcomes for {results.length} keyword-bid configurations</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Avg. Projected ROAS</p>
            <p className="text-2xl font-semibold" data-testid="text-avg-roas">{avgRoas.toFixed(1)}x</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Projected Revenue</p>
            <p className="text-2xl font-semibold" data-testid="text-projected-revenue">${totalRevenue.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Projected Spend</p>
            <p className="text-2xl font-semibold" data-testid="text-projected-spend">${totalSpend.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Avg. Confidence</p>
            <p className="text-2xl font-semibold" data-testid="text-avg-confidence">{(avgConfidence * 100).toFixed(0)}%</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-3">Top Keywords by ROAS</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    formatter={(value: number) => [`${value}x`, "ROAS"]}
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: "12px" }}
                  />
                  <Bar dataKey="roas" radius={[0, 4, 4, 0]}>
                    {chartData.map((entry, i) => (
                      <Cell key={i} fill={entry.roas >= 4 ? "hsl(152, 60%, 40%)" : entry.roas >= 2 ? "hsl(221, 83%, 53%)" : "hsl(0, 84%, 48%)"} />
                    ))}
                  </Bar>
                </BarChart>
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
                  <TableHead>Match</TableHead>
                  <TableHead className="text-right">Bid Mult.</TableHead>
                  <TableHead className="text-right">ROAS</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Spend</TableHead>
                  <TableHead className="text-right">Confidence</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((r, i) => (
                  <TableRow key={i} data-testid={`row-optimizer-${i}`}>
                    <TableCell className="font-medium">{r.keyword}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs capitalize">{r.matchType}</Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{r.bidMultiplier.toFixed(2)}x</TableCell>
                    <TableCell className="text-right"><RoasBadge roas={r.projectedRoas} /></TableCell>
                    <TableCell className="text-right tabular-nums">${r.projectedRevenue.toLocaleString()}</TableCell>
                    <TableCell className="text-right tabular-nums">${r.projectedSpend.toLocaleString()}</TableCell>
                    <TableCell className="text-right"><ConfidenceBadge score={r.confidenceScore} /></TableCell>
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
