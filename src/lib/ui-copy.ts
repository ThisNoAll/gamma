export const uiCopy = {
  appName: "Gamma Lounge",
  appSubtitle: "Helyi játékgyűjtemény",
  nav: {
    playableNow: "Játszható most",
    library: "Játéktár",
    vote: "Mai szavazás",
    sessions: "Esti program",
    admin: "Admin",
    settings: "Beállítások"
  },
  pageTitles: {
    playableNow: "Játszható most",
    library: "Játéktár",
    gameDetail: "Játék adatlap",
    vote: "Mai szavazás",
    sessions: "Esti program",
    addGame: "Játék hozzáadása",
    settings: "Beállítások"
  },
  actions: {
    open: "Megnyitás",
    view: "Megtekintés",
    vote: "Szavazás",
    addToPlan: "Programhoz adás",
    create: "Létrehozás",
    save: "Mentés",
    cancel: "Mégse",
    edit: "Szerkesztés",
    delete: "Törlés",
    back: "Vissza",
    search: "Keresés",
    filter: "Szűrés",
    clearFilters: "Szűrők törlése",
    details: "Részletek",
    refresh: "Frissítés",
    retry: "Újrapróbálás",
    add: "Hozzáadás",
    remove: "Eltávolítás",
    finalize: "Véglegesítés",
    invite: "Meghívás",
    join: "Csatlakozás"
  },
  statuses: {
    playable: "Azonnal játszható",
    setup: "Beállítást igényel",
    unavailable: "Nem elérhető",
    draft: "Piszkozat",
    open: "Nyitott",
    finalized: "Véglegesített"
  },
  filters: {
    players: "Játékosok száma",
    mode: "Játékmód",
    platform: "Platform",
    duration: "Becsült etap idő",
    difficulty: "Nehézség",
    availability: "Elérhetőség",
    extraTags: "Extra címkék"
  },
  options: {
    players: ["1 játékos", "2 játékos", "3 játékos", "4 játékos", "5+ játékos"],
    duration: ["10–20 perc", "20–40 perc", "40–60 perc", "60+ perc"],
    difficulty: ["Könnyen tanulható", "Kiegyensúlyozott", "Komolyabb kihívás"],
    sections: {
      recommendedNow: "Ajánlott most",
      voteLeaders: "Mai szavazás élmezőnye",
      nextSession: "Következő program",
      quickRecommendations: "Gyors ajánlások"
    }
  },
  emptyStates: {
    playableNow: {
      title: "Nincs a szűrésnek megfelelő játék",
      description: "Próbálj meg lazább szűrőket használni, vagy kapcsold be a beállítást igénylő játékokat is."
    },
    library: {
      title: "Nincs találat",
      description: "Nincs olyan játék, ami megfelelne a jelenlegi szűrésnek."
    },
    vote: {
      title: "Még nincs aktív szavazás",
      description: "Adj hozzá néhány játékot a mai szavazáshoz, és indulhat a döntés."
    },
    sessions: {
      title: "Még nincs összeállított program",
      description: "Adj hozzá néhány játékblokkot, és építsd fel az estét lépésről lépésre."
    },
    metadata: {
      title: "Nem sikerült adatot betölteni",
      description: "Próbáld újra a keresést, vagy add meg kézzel az adatokat."
    }
  },
  feedback: {
    requiredField: "Ez a mező kötelező",
    invalidValue: "Érvénytelen érték",
    genericError: "Valami hiba történt",
    saveFailed: "Nem sikerült menteni",
    saved: "Sikeresen mentve"
  }
} as const;

export function getDurationBadge(minutes: number) {
  if (minutes <= 20) return "10–20 perc";
  if (minutes <= 40) return "20–40 perc";
  return "40–60 perc";
}
