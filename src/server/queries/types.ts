import { PlayModeTag, SessionStatus, WorkingStatus } from "@prisma/client";

export type FilterMode = "ALL" | "SINGLE" | "COUCH_COOP" | "VERSUS" | "LAN";
export type FilterDifficulty = "ALL" | "CASUAL" | "HARDCORE";
export type DurationBucket = "ANY" | "SHORT" | "MEDIUM" | "LONG";
export type AvailabilityFilter = "ALL" | "PLAYABLE" | "SETUP" | "UNAVAILABLE";
export type ExtraTagFilter = "ALL" | "CASUAL" | "HARDCORE";
export type AvailabilityState = "PLAYABLE" | "SETUP" | "UNAVAILABLE";

export type DashboardFilters = {
  playerCount?: number;
  mode?: FilterMode;
  platform?: string;
  duration?: DurationBucket;
  availability?: AvailabilityFilter;
  difficulty?: FilterDifficulty;
  extraTag?: ExtraTagFilter;
};

export type GameCardView = {
  id: string;
  slug: string;
  title: string;
  coverImageUrl: string | null;
  platform: string;
  maxPlayers: number;
  estimatedSessionMinutes: number;
  playModeTags: PlayModeTag[];
  availableNow: boolean;
  availabilityState: AvailabilityState;
  workingStatus: WorkingStatus;
  controllerCount: number;
};

export type SessionBlockView = {
  id: string;
  orderIndex: number;
  plannedDurationMinutes: number;
  notes: string | null;
  game: {
    id: string;
    title: string;
    slug: string;
  };
};

export type SessionView = {
  id: string;
  title: string;
  description: string | null;
  dateTime: Date;
  status: SessionStatus;
  blocks: SessionBlockView[];
};
