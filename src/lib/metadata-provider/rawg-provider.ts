import { GameMetadataProvider, ProviderGameResult, SearchProviderInput } from "./types";

type RawgSearchResult = {
  id: number;
  name: string;
  background_image: string | null;
  genres: Array<{ name: string }>;
  platforms: Array<{ platform: { name: string } }>;
};

type RawgSearchResponse = {
  results: RawgSearchResult[];
};

type RawgDetailResponse = {
  id: number;
  description_raw?: string;
  website?: string;
};

function normalizePlatformToken(platform?: string) {
  if (!platform) return undefined;
  if (platform.includes("PlayStation")) return "playstation";
  if (platform.includes("Xbox")) return "xbox";
  if (platform.includes("Nintendo")) return "nintendo";
  if (platform.includes("PC")) return "pc";
  return platform.toLowerCase();
}

function inferModes(genres: string[]): string[] {
  const normalized = genres.map((g) => g.toLowerCase());
  const modes = new Set<string>();

  if (normalized.some((g) => g.includes("shooter") || g.includes("fighting") || g.includes("racing"))) {
    modes.add("VERSUS");
  }
  if (normalized.some((g) => g.includes("party") || g.includes("platform"))) {
    modes.add("CASUAL");
  }
  if (normalized.some((g) => g.includes("rpg") || g.includes("strategy"))) {
    modes.add("HARDCORE");
  }
  if (modes.size === 0) {
    modes.add("CASUAL");
  }

  return Array.from(modes);
}

export class RawgMetadataProvider implements GameMetadataProvider {
  async search(input: SearchProviderInput): Promise<ProviderGameResult[]> {
    const query = input.query.trim();
    if (!query) return [];

    const apiKey = process.env.RAWG_API_KEY?.trim();
    const params = new URLSearchParams({
      search: query,
      page_size: "12"
    });
    if (apiKey) {
      params.set("key", apiKey);
    }

    const response = await fetch(`https://api.rawg.io/api/games?${params.toString()}`, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`RAWG search failed: ${response.status}`);
    }

    const data = (await response.json()) as RawgSearchResponse;
    const platformToken = normalizePlatformToken(input.platform);

    const filtered = data.results.filter((result) => {
      if (!platformToken) return true;
      return result.platforms.some((p) => p.platform.name.toLowerCase().includes(platformToken));
    });

    const details = await Promise.all(
      filtered.slice(0, 8).map(async (result) => {
        try {
          const detailParams = new URLSearchParams();
          if (apiKey) {
            detailParams.set("key", apiKey);
          }
          const detailResponse = await fetch(
            `https://api.rawg.io/api/games/${result.id}${detailParams.toString() ? `?${detailParams.toString()}` : ""}`,
            { cache: "no-store" }
          );
          if (!detailResponse.ok) {
            return null;
          }
          return (await detailResponse.json()) as RawgDetailResponse;
        } catch {
          return null;
        }
      })
    );

    const detailMap = new Map(details.filter((d): d is RawgDetailResponse => Boolean(d)).map((d) => [d.id, d]));

    return filtered.slice(0, 8).map((result) => {
      const genres = result.genres.map((genre) => genre.name);
      const detail = detailMap.get(result.id);

      return {
        externalId: String(result.id),
        source: "rawg",
        title: result.name,
        description: detail?.description_raw?.slice(0, 320) || "Külső adatforrásból importált leírás.",
        coverImageUrl: result.background_image ?? undefined,
        trailerUrl: detail?.website || undefined,
        genres: genres.length > 0 ? genres : ["Ismeretlen"],
        maxPlayers: 4,
        modes: inferModes(genres)
      };
    });
  }
}
