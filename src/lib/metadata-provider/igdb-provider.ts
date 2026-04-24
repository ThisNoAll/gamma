import { GameMetadataProvider, ProviderGameResult, SearchProviderInput } from "./types";

type IgdbGame = {
  id: number;
  name: string;
  summary?: string;
  genres?: Array<{ name: string }>;
  game_modes?: Array<{ name: string }>;
  platforms?: Array<{ name: string }>;
  cover?: { image_id?: string };
  videos?: Array<{ video_id?: string }>;
};

type TwitchTokenResponse = {
  access_token: string;
};

const IGDB_API_URL = "https://api.igdb.com/v4/games";
const TWITCH_TOKEN_URL = "https://id.twitch.tv/oauth2/token";

function inferModes(modeNames: string[], genreNames: string[]): string[] {
  const values = new Set<string>();
  const text = `${modeNames.join(" ")} ${genreNames.join(" ")}`.toLowerCase();

  if (text.includes("single")) values.add("SINGLE");
  if (text.includes("co-op") || text.includes("coop") || text.includes("cooperative")) values.add("COUCH_COOP");
  if (text.includes("multiplayer") || text.includes("battle") || text.includes("fighting")) values.add("VERSUS");
  if (text.includes("online")) values.add("LAN");
  if (text.includes("party") || text.includes("platform") || text.includes("arcade")) values.add("CASUAL");
  if (text.includes("strategy") || text.includes("tactical") || text.includes("rpg")) values.add("HARDCORE");

  if (values.size === 0) {
    values.add("CASUAL");
  }

  return Array.from(values);
}

function buildCoverUrl(imageId?: string) {
  if (!imageId) return undefined;
  return `https://images.igdb.com/igdb/image/upload/t_cover_big/${imageId}.jpg`;
}

function buildTrailerUrl(videos?: Array<{ video_id?: string }>) {
  const videoId = videos?.find((video) => Boolean(video.video_id))?.video_id;
  if (!videoId) return undefined;
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export class IgdbMetadataProvider implements GameMetadataProvider {
  async search(input: SearchProviderInput): Promise<ProviderGameResult[]> {
    const query = input.query.trim();
    if (!query) return [];

    const clientId = process.env.TWITCH_CLIENT_ID?.trim();
    const clientSecret = process.env.TWITCH_CLIENT_SECRET?.trim();

    if (!clientId || !clientSecret) {
      throw new Error("IGDB credentials are missing.");
    }

    const tokenResponse = await fetch(
      `${TWITCH_TOKEN_URL}?client_id=${encodeURIComponent(clientId)}&client_secret=${encodeURIComponent(clientSecret)}&grant_type=client_credentials`,
      { method: "POST", cache: "no-store" }
    );

    if (!tokenResponse.ok) {
      throw new Error(`Twitch token request failed: ${tokenResponse.status}`);
    }

    const tokenData = (await tokenResponse.json()) as TwitchTokenResponse;

    const body = [
      "fields name,summary,genres.name,game_modes.name,platforms.name,cover.image_id,videos.video_id;",
      `search "${query.replace(/"/g, '\\"')}";`,
      "where version_parent = null;",
      "limit 12;"
    ].join(" ");

    const igdbResponse = await fetch(IGDB_API_URL, {
      method: "POST",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Client-ID": clientId,
        Authorization: `Bearer ${tokenData.access_token}`
      },
      body
    });

    if (!igdbResponse.ok) {
      throw new Error(`IGDB search failed: ${igdbResponse.status}`);
    }

    const results = (await igdbResponse.json()) as IgdbGame[];
    const platformToken = input.platform?.toLowerCase();

    const filtered = results.filter((item) => {
      if (!platformToken) return true;
      return (item.platforms ?? []).some((platform) => platform.name.toLowerCase().includes(platformToken));
    });

    return filtered.slice(0, 8).map((item) => {
      const genres = (item.genres ?? []).map((genre) => genre.name);
      const modeNames = (item.game_modes ?? []).map((mode) => mode.name);
      const description = item.summary?.slice(0, 320) || "Külső adatforrásból importált leírás.";

      return {
        externalId: String(item.id),
        source: "igdb",
        title: item.name,
        description,
        coverImageUrl: buildCoverUrl(item.cover?.image_id),
        trailerUrl: buildTrailerUrl(item.videos),
        genres: genres.length > 0 ? genres : ["Ismeretlen"],
        maxPlayers: modeNames.some((mode) => mode.toLowerCase().includes("multiplayer")) ? 4 : 2,
        modes: inferModes(modeNames, genres)
      };
    });
  }
}
