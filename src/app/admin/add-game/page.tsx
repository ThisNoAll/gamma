import { searchExternalGamesAction } from "@/server/actions/game-actions";

import { AddGameClient } from "@/components/admin/add-game-client";

type Props = {
  searchParams: {
    q?: string;
    platform?: string;
  };
};

const defaultPlatforms = [
  "PlayStation 1",
  "PlayStation 2",
  "PlayStation 3",
  "PlayStation 4",
  "Xbox 360",
  "Nintendo Wii",
  "PC LAN"
];

export default async function AddGamePage({ searchParams }: Props) {
  const query = searchParams.q ?? "";
  const platform = searchParams.platform ?? "PlayStation 2";
  const providerResults = query ? await searchExternalGamesAction(query, platform) : [];

  return (
    <AddGameClient query={query} platform={platform} defaultPlatforms={defaultPlatforms} providerResults={providerResults} />
  );
}
