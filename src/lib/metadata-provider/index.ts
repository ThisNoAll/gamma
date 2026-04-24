import { IgdbMetadataProvider } from "./igdb-provider";
import { MockMetadataProvider } from "./mock-provider";
import { RawgMetadataProvider } from "./rawg-provider";
import { GameMetadataProvider } from "./types";

export function getMetadataProvider(): GameMetadataProvider {
  const igdbEnabled = process.env.ENABLE_IGDB_PROVIDER !== "false";
  const rawgEnabled = process.env.ENABLE_RAWG_PROVIDER !== "false";
  const providers: GameMetadataProvider[] = [];

  if (igdbEnabled) {
    providers.push(new IgdbMetadataProvider());
  }

  if (rawgEnabled) {
    providers.push(new RawgMetadataProvider());
  }

  providers.push(new MockMetadataProvider());

  return {
    async search(input) {
      let hadProviderError = false;

      for (const provider of providers) {
        try {
          const result = await provider.search(input);
          if (result.length > 0) {
            return result;
          }
        } catch (error) {
          hadProviderError = true;
          console.error("Metadata provider search failed.", error);
        }
      }

      if (hadProviderError) {
        // We intentionally return an empty list instead of throwing so the UI
        // can show a graceful empty/import fallback state.
        return [];
      }

      return [];
    }
  };
}
