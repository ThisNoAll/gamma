import { GameMetadataProvider, ProviderGameResult, SearchProviderInput } from "./types";

const mockData: ProviderGameResult[] = [
  {
    externalId: "mock-tm-001",
    source: "mock-igdb",
    title: "Teenage Mutant Ninja Turtles: Shredder's Revenge",
    description: "Klasszikus beat-em-up, kifejezetten helyi és online kooperatív menetekhez.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1511882150382-421056c89033?auto=format&fit=crop&w=700&q=80",
    trailerUrl: "https://www.youtube.com/watch?v=ozKsDzumb0c",
    genres: ["Beat-em-up", "Arcade"],
    maxPlayers: 6,
    modes: ["COUCH_COOP", "CASUAL"]
  },
  {
    externalId: "mock-bo3-002",
    source: "mock-igdb",
    title: "Boomerang Fu",
    description: "Gyors parti verekedős játék rövid körökkel, könnyen tanulható szabályokkal.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=700&q=80",
    trailerUrl: "https://www.youtube.com/watch?v=YxR0YBcc4S0",
    genres: ["Party", "Fighting"],
    maxPlayers: 6,
    modes: ["VERSUS", "CASUAL"]
  },
  {
    externalId: "mock-q3a-003",
    source: "mock-igdb",
    title: "Quake III Arena",
    description: "LAN-központú klasszikus arena shooter gyors 1v1 és csapat meccsekhez.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=700&q=80",
    trailerUrl: "https://www.youtube.com/watch?v=2xHnXf3A9d4",
    genres: ["Shooter", "Arena"],
    maxPlayers: 8,
    modes: ["LAN", "VERSUS", "HARDCORE"]
  }
];

export class MockMetadataProvider implements GameMetadataProvider {
  async search(input: SearchProviderInput): Promise<ProviderGameResult[]> {
    const normalized = input.query.trim().toLowerCase();
    if (!normalized) {
      return mockData;
    }

    return mockData.filter((result) => result.title.toLowerCase().includes(normalized));
  }
}
