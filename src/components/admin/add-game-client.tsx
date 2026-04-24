"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { addGameAction, translateDescriptionToHungarianAction } from "@/server/actions/game-actions";

import { ImportPreviewCard } from "@/components/admin/import-preview-card";
import { EmptyState } from "@/components/games/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ProviderGameResult } from "@/lib/metadata-provider/types";
import { uiCopy } from "@/lib/ui-copy";

type Props = {
  query: string;
  platform: string;
  defaultPlatforms: string[];
  providerResults: ProviderGameResult[];
};

type FormState = {
  title: string;
  platform: string;
  coverImageUrl: string;
  trailerUrl: string;
  genres: string;
  maxPlayers: string;
  estimatedSessionMinutes: string;
  originalDescription: string;
  translatedDescription: string;
  availableNow: boolean;
  lanAvailableHere: boolean;
  couchCoopVerifiedHere: boolean;
  controllerCount: string;
  setupNotes: string;
};

function createInitialState(platform: string): FormState {
  return {
    title: "",
    platform,
    coverImageUrl: "",
    trailerUrl: "",
    genres: "",
    maxPlayers: "4",
    estimatedSessionMinutes: "40",
    originalDescription: "",
    translatedDescription: "",
    availableNow: false,
    lanAvailableHere: false,
    couchCoopVerifiedHere: false,
    controllerCount: "2",
    setupNotes: ""
  };
}

export function AddGameClient({ query, platform, defaultPlatforms, providerResults }: Props) {
  const [selectedExternalId, setSelectedExternalId] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [form, setForm] = useState<FormState>(createInitialState(platform));
  const selectedIdRef = useRef<string | null>(null);

  async function handleSelect(item: ProviderGameResult) {
    const selectedId = item.externalId;
    selectedIdRef.current = selectedId;
    setSelectedExternalId(item.externalId);
    setForm((prev) => ({
      ...prev,
      title: item.title,
      platform,
      coverImageUrl: item.coverImageUrl ?? "",
      trailerUrl: item.trailerUrl ?? "",
      genres: item.genres.join(", "),
      maxPlayers: String(Math.max(1, item.maxPlayers || 4)),
      originalDescription: item.description || "",
      translatedDescription: item.description ? "Fordítás folyamatban..." : "",
      couchCoopVerifiedHere: item.modes.includes("COUCH_COOP"),
      lanAvailableHere: item.modes.includes("LAN")
    }));

    if (!item.description) {
      return;
    }

    try {
      setIsTranslating(true);
      const translated = await translateDescriptionToHungarianAction(item.description);
      setForm((prev) => {
        if (selectedIdRef.current !== selectedId) {
          return prev;
        }

        return {
          ...prev,
          translatedDescription: translated || item.description
        };
      });
    } finally {
      setIsTranslating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold">Játék hozzáadása</h2>
        <p className="text-sm text-muted-foreground">Platform kiválasztása, keresés vagy kézi felvitel, majd mentés.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Platform kiválasztása • Keresés vagy kézi felvitel • Import előnézet</CardTitle>
          <CardDescription>Külső adatforrás integrációra előkészített felület.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-3">
            <Input name="q" placeholder="Keresés cím alapján" defaultValue={query} />
            <select
              name="platform"
              defaultValue={platform}
              className="h-10 rounded-xl border border-border bg-muted/40 px-3 text-sm"
            >
              {defaultPlatforms.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <Button type="submit">{uiCopy.actions.search}</Button>
          </form>

          <p className="mt-3 text-xs text-muted-foreground">
            Külső források:{" "}
            <Link href="https://www.igdb.com" target="_blank" className="text-primary underline underline-offset-4">
              IGDB
            </Link>{" "}
            +{" "}
            <Link href="https://rawg.io" target="_blank" className="text-primary underline underline-offset-4">
              RAWG
            </Link>
          </p>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {providerResults.length === 0 ? (
              <div className="md:col-span-2">
                <EmptyState
                  title={uiCopy.emptyStates.metadata.title}
                  description={uiCopy.emptyStates.metadata.description}
                  ctaHref="/admin/add-game"
                  ctaLabel={uiCopy.actions.retry}
                />
              </div>
            ) : (
              providerResults.map((item) => (
                <ImportPreviewCard
                  key={item.externalId}
                  item={item}
                  isSelected={selectedExternalId === item.externalId}
                  onSelect={handleSelect}
                />
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Helyi adatok</CardTitle>
          <CardDescription>
            Találat kiválasztásakor az adatok automatikusan betöltődnek. A fordítás automatikusan elkészül.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={addGameAction} className="grid gap-3 md:grid-cols-2">
            <Input
              name="title"
              placeholder="Cím"
              required
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            />
            <select
              name="platform"
              className="h-10 rounded-xl border border-border bg-muted/40 px-3 text-sm"
              required
              value={form.platform}
              onChange={(event) => setForm((prev) => ({ ...prev, platform: event.target.value }))}
            >
              {defaultPlatforms.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <Input
              name="coverImageUrl"
              placeholder="Borító"
              value={form.coverImageUrl}
              onChange={(event) => setForm((prev) => ({ ...prev, coverImageUrl: event.target.value }))}
            />
            <Input
              name="trailerUrl"
              placeholder="Előzetes / videó"
              value={form.trailerUrl}
              onChange={(event) => setForm((prev) => ({ ...prev, trailerUrl: event.target.value }))}
            />
            <Input
              name="genres"
              placeholder="Műfajok"
              required
              value={form.genres}
              onChange={(event) => setForm((prev) => ({ ...prev, genres: event.target.value }))}
            />
            <Input
              name="maxPlayers"
              type="number"
              min={1}
              max={12}
              placeholder="Játékosok száma"
              required
              value={form.maxPlayers}
              onChange={(event) => setForm((prev) => ({ ...prev, maxPlayers: event.target.value }))}
            />
            <Input
              name="estimatedSessionMinutes"
              type="number"
              min={10}
              max={240}
              placeholder="Becsült etap idő"
              required
              value={form.estimatedSessionMinutes}
              onChange={(event) => setForm((prev) => ({ ...prev, estimatedSessionMinutes: event.target.value }))}
            />
            <Textarea
              name="originalDescription"
              placeholder="Eredeti leírás"
              className="md:col-span-2"
              required
              value={form.originalDescription}
              onChange={(event) => setForm((prev) => ({ ...prev, originalDescription: event.target.value }))}
            />
            <Textarea
              name="translatedDescription"
              placeholder="Magyar leírás"
              className="md:col-span-2"
              value={form.translatedDescription}
              onChange={(event) => setForm((prev) => ({ ...prev, translatedDescription: event.target.value }))}
            />
            {isTranslating ? (
              <p className="text-xs text-muted-foreground md:col-span-2">Leírás fordítása folyamatban...</p>
            ) : null}
            <div className="grid gap-2 rounded-xl border border-border p-3 text-sm md:col-span-2 md:grid-cols-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="availableNow"
                  checked={form.availableNow}
                  onChange={(event) => setForm((prev) => ({ ...prev, availableNow: event.target.checked }))}
                />
                Azonnal játszható
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="lanAvailableHere"
                  checked={form.lanAvailableHere}
                  onChange={(event) => setForm((prev) => ({ ...prev, lanAvailableHere: event.target.checked }))}
                />
                LAN itt elérhető
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="couchCoopVerifiedHere"
                  checked={form.couchCoopVerifiedHere}
                  onChange={(event) => setForm((prev) => ({ ...prev, couchCoopVerifiedHere: event.target.checked }))}
                />
                Helyi kooperatív ellenőrizve
              </label>
              <Input
                name="controllerCount"
                type="number"
                min={1}
                max={8}
                placeholder="Kontrollerek száma"
                value={form.controllerCount}
                onChange={(event) => setForm((prev) => ({ ...prev, controllerCount: event.target.value }))}
              />
            </div>
            <Textarea
              name="setupNotes"
              placeholder="Helyi megjegyzés"
              className="md:col-span-2"
              value={form.setupNotes}
              onChange={(event) => setForm((prev) => ({ ...prev, setupNotes: event.target.value }))}
            />
            <Button type="submit" className="md:col-span-2">
              {uiCopy.actions.save}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
