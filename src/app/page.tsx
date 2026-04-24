import Link from "next/link";
import { format } from "date-fns";

import { CompactRecommendationCard } from "@/components/games/compact-recommendation-card";
import { EmptyState } from "@/components/games/empty-state";
import { GameCard } from "@/components/games/game-card";
import { SessionTimeline } from "@/components/sessions/session-timeline";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { uiCopy } from "@/lib/ui-copy";
import { getPlayableNowGames, getPlatformOptions } from "@/server/queries/games";
import { getUpcomingSession } from "@/server/queries/sessions";
import { getTopVotesForSession } from "@/server/queries/votes";

type DashboardSearchParams = {
  players?: string;
  mode?: string;
  platform?: string;
  difficulty?: string;
  duration?: string;
  availability?: string;
  extraTag?: string;
};

type Props = {
  searchParams: DashboardSearchParams;
};

export default async function Home({ searchParams }: Props) {
  const players = searchParams.players ? Number(searchParams.players) : undefined;
  const mode = searchParams.mode ?? "ALL";
  const platform = searchParams.platform ?? "";
  const difficulty = searchParams.difficulty ?? "ALL";
  const duration = searchParams.duration ?? "ANY";
  const availability = searchParams.availability ?? "PLAYABLE";
  const extraTag = searchParams.extraTag ?? "ALL";

  const [platforms, games, upcomingSession] = await Promise.all([
    getPlatformOptions(),
    getPlayableNowGames({
      playerCount: players,
      mode: mode as "ALL" | "SINGLE" | "COUCH_COOP" | "VERSUS" | "LAN",
      platform: platform || undefined,
      duration: duration as "ANY" | "SHORT" | "MEDIUM" | "LONG",
      availability: availability as "ALL" | "PLAYABLE" | "SETUP" | "UNAVAILABLE",
      difficulty: difficulty as "ALL" | "CASUAL" | "HARDCORE",
      extraTag: extraTag as "ALL" | "CASUAL" | "HARDCORE"
    }),
    getUpcomingSession()
  ]);

  const topVotes = await getTopVotesForSession(upcomingSession?.id);

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h2 className="text-3xl font-semibold">{uiCopy.nav.playableNow}</h2>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Találd meg a most elérhető játékokat a társaság mérete és a helyi beállítások alapján.
        </p>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <div className="space-y-5">
          <Card className="sticky top-4 z-10">
            <CardHeader>
              <CardTitle>{uiCopy.actions.filter}</CardTitle>
              <CardDescription>Játékosok, játékmód, platform és elérhetőség egy helyen.</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="grid gap-3 md:grid-cols-4">
                <Input type="number" min={1} name="players" defaultValue={players} placeholder={uiCopy.filters.players} />
                <Select name="mode" defaultValue={mode}>
                  <option value="ALL">Minden játékmód</option>
                  <option value="COUCH_COOP">Helyi kooperatív</option>
                  <option value="VERSUS">Versus</option>
                  <option value="LAN">LAN</option>
                  <option value="SINGLE">Egyjátékos</option>
                </Select>
                <Select name="platform" defaultValue={platform}>
                  <option value="">Minden platform</option>
                  {platforms.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
                <Select name="duration" defaultValue={duration}>
                  <option value="ANY">Becsült etap idő</option>
                  <option value="SHORT">10–20 perc</option>
                  <option value="MEDIUM">20–40 perc</option>
                  <option value="LONG">40–60 perc</option>
                </Select>
                <Select name="difficulty" defaultValue={difficulty}>
                  <option value="ALL">Kiegyensúlyozott</option>
                  <option value="CASUAL">Könnyen tanulható</option>
                  <option value="HARDCORE">Komolyabb kihívás</option>
                </Select>
                <Select name="availability" defaultValue={availability}>
                  <option value="PLAYABLE">Azonnal játszható</option>
                  <option value="SETUP">Beállítást igényel</option>
                  <option value="UNAVAILABLE">Nem elérhető</option>
                  <option value="ALL">Minden állapot</option>
                </Select>
                <Select name="extraTag" defaultValue={extraTag}>
                  <option value="ALL">Extra címkék</option>
                  <option value="CASUAL">Kezdőbarát</option>
                  <option value="HARDCORE">Haladó</option>
                </Select>
                <div className="flex gap-2 md:col-span-4">
                  <button className="h-10 flex-1 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground">
                    {uiCopy.actions.filter}
                  </button>
                  <Link
                    href="/"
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
              title={uiCopy.emptyStates.playableNow.title}
              description={uiCopy.emptyStates.playableNow.description}
              ctaHref="/"
              ctaLabel={uiCopy.actions.clearFilters}
            />
          ) : (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">{uiCopy.options.sections.recommendedNow}</h3>
                <Badge variant="secondary">{games.length} találat</Badge>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {games.map((game) => (
                  <GameCard key={game.id} game={game} sessionId={upcomingSession?.id} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>{uiCopy.options.sections.voteLeaders}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {topVotes.length === 0 ? (
                <p className="text-sm text-muted-foreground">{uiCopy.emptyStates.vote.title}</p>
              ) : (
                topVotes.map((vote, index) => (
                  <div key={vote.gameId} className="flex items-center justify-between rounded-lg border border-border p-2.5">
                    <p className="text-sm font-medium">
                      {index + 1}.{" "}
                      <Link className="text-primary underline underline-offset-4" href={`/games/${vote.slug}`}>
                        {vote.title}
                      </Link>
                    </p>
                    <Badge>{vote.votes}</Badge>
                  </div>
                ))
              )}
              <Link href="/vote" className="inline-block pt-1 text-sm text-primary underline underline-offset-4">
                {uiCopy.nav.vote}
              </Link>
            </CardContent>
          </Card>

          {upcomingSession ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">{uiCopy.options.sections.nextSession}</h3>
                <Badge variant="secondary">{format(upcomingSession.dateTime, "MM.dd HH:mm")}</Badge>
              </div>
              <SessionTimeline session={upcomingSession} />
            </div>
          ) : (
            <EmptyState
              title={uiCopy.emptyStates.sessions.title}
              description={uiCopy.emptyStates.sessions.description}
              ctaHref="/sessions"
              ctaLabel="Blokk hozzáadása"
            />
          )}

          <Card>
            <CardHeader>
              <CardTitle>{uiCopy.options.sections.quickRecommendations}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <CompactRecommendationCard
                title="Gyors bemelegítő játékok"
                subtitle="Rövid, 10–20 perces menetek"
                href="/?duration=SHORT"
                badge="10–20 perc"
              />
              <CompactRecommendationCard
                title="Jó választás 4 főre"
                subtitle="Helyi kooperatív címek nagyobb csapatnak"
                href="/?mode=COUCH_COOP&players=4"
                badge="4 játékos"
              />
              <CompactRecommendationCard
                title="LAN-ra kész játékok"
                subtitle="A helyi beállításban elérhető LAN címek"
                href="/?mode=LAN"
                badge="LAN"
              />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
