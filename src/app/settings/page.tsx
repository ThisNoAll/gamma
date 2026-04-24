import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { uiCopy } from "@/lib/ui-copy";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold">{uiCopy.pageTitles.settings}</h2>
        <p className="text-sm text-muted-foreground">
          Privát hozzáférés, alapértelmezett platformok és helyi beállítások.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Hamarosan</CardTitle>
          <CardDescription>Ezen az oldalon kezelhetők majd a meghívások és a helyi alapbeállítások.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Az MVP fókusza jelenleg: játszhatóság, szavazás, esti program.
        </CardContent>
      </Card>
    </div>
  );
}
