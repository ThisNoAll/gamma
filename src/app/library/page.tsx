import Link from "next/link";

import { EmptyState } from "@/components/games/empty-state";
import { AvailabilityBadge } from "@/components/games/game-badges";
import { GameCard } from "@/components/games/game-card";
import { ModeBadges } from "@/components/games/mode-badges";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { uiCopy } from "@/lib/ui-copy";
import { getLibraryGames, getPlatformOptions } from "@/server/queries/games";

type Props = {
  searchParams: {
    q?: string;
    platform?: string;
    mode?: string;
    sort?: "TITLE" | "MOST_PLAYERS" | "LATEST" | "AVAILABILITY";
    view?: "grid" | "list";
    availableOnly?: string;
  };
};

const quickChips = [
  { label: "Helyi kooperatív", href: "/library?mode=COUCH_COOP" },
  { label: "Versus", href: "/library?mode=VERSUS" },
  { label: "LAN", href: "/library?mode=LAN" },
  { label: "Kezdőbarát", href: "/library?mode=CASUAL" }
];

export default async function LibraryPage({ searchParams }: Props) {
  const view = searchParams.view ?? "grid";
  const [platforms, games] = await Promise.all([
    getPlatformOptions(),
    getLibraryGames({
      query: searchParams.q,
      platform: searchParams.platform || undefined,
      mode: searchParams.mode || "ALL",
      sort: searchParams.sort || "TITLE",
      availableOnly: searchParams.availableOnly === "1"
    })
  ]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold">{uiCopy.nav.library}</h2>
        <p className="text-sm text-muted-foreground">
          Böngészd a teljes gyűjteményt platform, játékmód és elérhetőség szerint.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {quickChips.map((chip) => (
          <Link
            key={chip.href}
            href={chip.href}
            className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
          >
            {chip.label}
          </Link>
        ))}
      </div>

      <Card>
        <CardContent className="pt-5">
          <form className="grid gap-3 md:grid-cols-5">
            <Input name="q" placeholder="Keresés cím alapján" defaultValue={searchParams.q} />
            <Select name="platform" defaultValue={searchParams.platform ?? ""}>
              <option value="">Minden platform</option>
              {platforms.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
            <Select name="mode" defaultValue={searchParams.mode ?? "ALL"}>
              <option value="ALL">Minden játékmód</option>
              <option value="COUCH_COOP">Helyi kooperatív</option>
              <option value="VERSUS">Versus</option>
              <option value="LAN">LAN</option>
              <option value="CASUAL">Kezdőbarát</option>
              <option value="HARDCORE">Haladó</option>
            </Select>
            <Select name="sort" defaultValue={searchParams.sort ?? "TITLE"}>
              <option value="TITLE">Cím szerint</option>
              <option value="MOST_PLAYERS">Legtöbb játékos</option>
              <option value="LATEST">Legutóbb hozzáadott</option>
              <option value="AVAILABILITY">Elérhetőség szerint</option>
            </Select>
            <Select name="view" defaultValue={view}>
              <option value="grid">Rács nézet</option>
              <option value="list">Lista nézet</option>
            </Select>
            <label className="flex items-center gap-2 rounded-xl border border-border px-3 text-sm">
              <input type="checkbox" name="availableOnly" value="1" defaultChecked={searchParams.availableOnly === "1"} />
              Csak azonnal játszható
            </label>
            <div className="flex gap-2 md:col-span-5">
              <button className="h-10 flex-1 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground">
                {uiCopy.actions.filter}
              </button>
              <Link
                href="/library"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-border px-4 text-sm text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              >
                {uiCopy.actions.clearFilters}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      {games.length === 0 ? (
        <EmptyState
          title={uiCopy.emptyStates.library.title}
          description={uiCopy.emptyStates.library.description}
          ctaHref="/library"
          ctaLabel={uiCopy.actions.clearFilters}
        />
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {games.map((game) => (
            <Card key={game.id}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-base">
                  <Link className="text-primary underline underline-offset-4" href={`/games/${game.slug}`}>
                    {game.title}
                  </Link>
                  <AvailabilityBadge state={game.availabilityState} />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  {game.platform} • Max. játékosszám: {game.maxPlayers} • Ajánlott etap idő: {game.estimatedSessionMinutes} perc • Kontrollerek száma: {game.controllerCount}
                </p>
                <ModeBadges tags={game.playModeTags} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
