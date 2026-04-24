export type ProviderGameResult = {
  externalId: string;
  source: string;
  title: string;
  description: string;
  coverImageUrl?: string;
  trailerUrl?: string;
  genres: string[];
  maxPlayers: number;
  modes: string[];
};

export type SearchProviderInput = {
  query: string;
  platform?: string;
};

export interface GameMetadataProvider {
  search(input: SearchProviderInput): Promise<ProviderGameResult[]>;
}
