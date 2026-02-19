import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { TrendingUp, TrendingDown, Minus, Search } from "lucide-react";
import type { Keyword } from "@shared/schema";

function TrendIcon({ direction }: { direction: string }) {
  switch (direction) {
    case "up":
      return <TrendingUp className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />;
    case "down":
      return <TrendingDown className="w-3.5 h-3.5 text-destructive" />;
    default:
      return <Minus className="w-3.5 h-3.5 text-muted-foreground" />;
  }
}

function CompetitionBadge({ level }: { level: string }) {
  const variant = level === "high" ? "destructive" : level === "medium" ? "secondary" : "outline";
  return <Badge variant={variant} className="text-xs">{level}</Badge>;
}

export function KeywordResearchView({ keywords }: { keywords: Keyword[] }) {
  const categories = Array.from(new Set(keywords.map(k => k.category)));
  const avgCpc = keywords.reduce((sum, k) => sum + k.cpc, 0) / keywords.length;
  const avgVolume = keywords.reduce((sum, k) => sum + k.searchVolume, 0) / keywords.length;
  const trendingUp = keywords.filter(k => k.trendDirection === "up").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10">
          <Search className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h2 className="text-base font-semibold">Keyword Research & Trends</h2>
          <p className="text-xs text-muted-foreground">Agent 1 analyzed {keywords.length} keywords across {categories.length} categories</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Keywords</p>
            <p className="text-2xl font-semibold" data-testid="text-total-keywords">{keywords.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Avg. CPC</p>
            <p className="text-2xl font-semibold" data-testid="text-avg-cpc">${avgCpc.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Avg. Volume</p>
            <p className="text-2xl font-semibold" data-testid="text-avg-volume">{Math.round(avgVolume).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Trending Up</p>
            <p className="text-2xl font-semibold text-emerald-500 dark:text-emerald-400" data-testid="text-trending-up">{trendingUp}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Keyword</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Volume</TableHead>
                <TableHead className="text-right">CPC</TableHead>
                <TableHead>Competition</TableHead>
                <TableHead>Trend</TableHead>
                <TableHead className="text-right">Relevance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {keywords.map((kw, i) => (
                <TableRow key={i} data-testid={`row-keyword-${i}`}>
                  <TableCell className="font-medium">{kw.keyword}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{kw.category}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{kw.searchVolume.toLocaleString()}</TableCell>
                  <TableCell className="text-right tabular-nums">${kw.cpc.toFixed(2)}</TableCell>
                  <TableCell><CompetitionBadge level={kw.competition} /></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <TrendIcon direction={kw.trendDirection} />
                      <span className={`text-xs tabular-nums ${kw.trendDirection === "up" ? "text-emerald-500 dark:text-emerald-400" : kw.trendDirection === "down" ? "text-destructive" : "text-muted-foreground"}`}>
                        {kw.trendPercent > 0 ? "+" : ""}{kw.trendPercent}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <div className="w-12 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${kw.relevanceScore * 100}%` }}
                        />
                      </div>
                      <span className="text-xs tabular-nums text-muted-foreground">{(kw.relevanceScore * 100).toFixed(0)}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
