import { PlayModeTag, SessionStatus, WorkingStatus } from "@prisma/client";

import { uiCopy } from "@/lib/ui-copy";
import { AvailabilityState } from "@/server/queries/types";

export const playModeHu: Record<PlayModeTag, string> = {
  SINGLE: "Egyjátékos",
  COUCH_COOP: "Helyi kooperatív",
  VERSUS: "Versus",
  LAN: "LAN",
  CASUAL: "Kezdőbarát",
  HARDCORE: "Haladó"
};

export const sessionStatusHu: Record<SessionStatus, string> = {
  DRAFT: uiCopy.statuses.draft,
  OPEN: uiCopy.statuses.open,
  FINALIZED: uiCopy.statuses.finalized
};

export const workingStatusHu: Record<WorkingStatus, string> = {
  READY: "Működik",
  NEEDS_SETUP: "Beállítást igényel",
  BROKEN: "Jelenleg nem használható"
};

export function getAvailabilityState(input: {
  availableNow: boolean;
  workingStatus: WorkingStatus;
  owned?: boolean;
}): AvailabilityState {
  if (input.workingStatus === "BROKEN" || input.owned === false) {
    return "UNAVAILABLE";
  }
  if (input.availableNow) {
    return "PLAYABLE";
  }
  return "SETUP";
}

export function availabilityHu(state: AvailabilityState): string {
  if (state === "PLAYABLE") return uiCopy.statuses.playable;
  if (state === "SETUP") return uiCopy.statuses.setup;
  return uiCopy.statuses.unavailable;
}
