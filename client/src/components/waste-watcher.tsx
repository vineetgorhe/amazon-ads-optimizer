import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Trash2, PauseCircle, MinusCircle, Ban } from "lucide-react";
import type { WasteKeyword } from "@shared/schema";

function ActionBadge({ action }: { action: string }) {
  switch (action) {
    case "pause":
      return (
        <Badge variant="destructive" className="text-xs gap-1">
          <PauseCircle className="w-3 h-3" />
          Pause
        </Badge>
      );
    case "reduce_bid":
      return (
        <Badge variant="secondary" className="text-xs gap-1">
          <MinusCircle className="w-3 h-3" />
          Reduce Bid
        </Badge>
      );
    case "negate":
      return (
        <Badge variant="outline" className="text-xs gap-1">
          <Ban className="w-3 h-3" />
          Negate
        </Badge>
      );
    default:
      return null;
  }
}

export function WasteWatcherView({ wasteKeywords }: { wasteKeywords: WasteKeyword[] }) {
  const totalWaste = wasteKeywords.reduce((sum, w) => sum + w.spend, 0);
  const totalSavings = wasteKeywords.reduce((sum, w) => sum + w.savingsEstimate, 0);
  const pauseCount = wasteKeywords.filter(w => w.action === "pause").length;
  const reduceCount = wasteKeywords.filter(w => w.action === "reduce_bid").length;
  const negateCount = wasteKeywords.filter(w => w.action === "negate").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-destructive/10">
          <Trash2 className="w-4 h-4 text-destructive" />
        </div>
        <div>
          <h2 className="text-base font-semibold">Waste Watcher</h2>
          <p className="text-xs text-muted-foreground">Agent 4 identified {wasteKeywords.length} underperforming keywords for optimization</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Wasted Spend</p>
            <p className="text-2xl font-semibold text-destructive" data-testid="text-wasted-spend">${totalWaste.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Est. Savings</p>
            <p className="text-2xl font-semibold text-emerald-500 dark:text-emerald-400" data-testid="text-est-savings">${totalSavings.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Keywords Flagged</p>
            <p className="text-2xl font-semibold" data-testid="text-keywords-flagged">{wasteKeywords.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Actions</p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge variant="destructive" className="text-xs">{pauseCount} pause</Badge>
              <Badge variant="secondary" className="text-xs">{reduceCount} reduce</Badge>
              <Badge variant="outline" className="text-xs">{negateCount} negate</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Keyword</TableHead>
                <TableHead>Match</TableHead>
                <TableHead className="text-right">Spend</TableHead>
                <TableHead className="text-right">Conv.</TableHead>
                <TableHead className="text-right">ROAS</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Action</TableHead>
                <TableHead className="text-right">Savings</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wasteKeywords.map((w, i) => (
                <TableRow key={i} data-testid={`row-waste-${i}`}>
                  <TableCell className="font-medium">{w.keyword}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs capitalize">{w.matchType}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">${w.spend.toLocaleString()}</TableCell>
                  <TableCell className="text-right tabular-nums">{w.conversions}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    <span className={w.roas < 1 ? "text-destructive" : ""}>{w.roas.toFixed(1)}x</span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">{w.reason}</TableCell>
                  <TableCell><ActionBadge action={w.action} /></TableCell>
                  <TableCell className="text-right tabular-nums text-emerald-500 dark:text-emerald-400">${w.savingsEstimate.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
