import { PlayModeTag, PrismaClient, SessionStatus, UserRole, WorkingStatus } from "@prisma/client";

const prisma = new PrismaClient();

const users = [
  { email: "admin@gamma.local", name: "Ádám", role: UserRole.ADMIN },
  { email: "lilla@gamma.local", name: "Lilla", role: UserRole.MEMBER },
  { email: "mate@gamma.local", name: "Máté", role: UserRole.MEMBER },
  { email: "zoli@gamma.local", name: "Zoli", role: UserRole.MEMBER }
];

const games = [
  {
    title: "Crash Team Racing",
    slug: "crash-team-racing-ps1",
    platform: "PlayStation 1",
    cover: "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=700&q=80",
    trailer: "https://www.youtube.com/watch?v=sLJPEJQ7A3Q",
    maxPlayers: 4,
    estimatedSessionMinutes: 30,
    modes: [PlayModeTag.VERSUS, PlayModeTag.CASUAL],
    genres: ["Verseny", "Parti"],
    availableNow: true,
    controllers: 4,
    lan: false,
    couchVerified: true,
    status: WorkingStatus.READY,
    originalDescription: "Arcade kart racer with split-screen local battles.",
    translated: "Klasszikus kart versenyjáték gyors helyi menetekhez.",
    setupNotes: "Azonnal indítható, minden szükséges eszköz be van kötve.",
    owned: true
  },
  {
    title: "Tekken Tag Tournament",
    slug: "tekken-tag-tournament-ps2",
    platform: "PlayStation 2",
    cover: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=700&q=80",
    trailer: "https://www.youtube.com/watch?v=Gj2d7BqK5h0",
    maxPlayers: 2,
    estimatedSessionMinutes: 25,
    modes: [PlayModeTag.VERSUS, PlayModeTag.HARDCORE],
    genres: ["Verekedős"],
    availableNow: true,
    controllers: 2,
    lan: false,
    couchVerified: true,
    status: WorkingStatus.READY,
    originalDescription: "Tag-based fighting with deep versus play.",
    translated: "Tag rendszerű verekedős játék, rövid, intenzív versus meccsekhez.",
    setupNotes: "A második kontroller időnként kontaktos.",
    owned: true
  },
  {
    title: "LittleBigPlanet 2",
    slug: "littlebigplanet-2-ps3",
    platform: "PlayStation 3",
    cover: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=700&q=80",
    trailer: "https://www.youtube.com/watch?v=2f9uOA6xQGs",
    maxPlayers: 4,
    estimatedSessionMinutes: 45,
    modes: [PlayModeTag.COUCH_COOP, PlayModeTag.CASUAL],
    genres: ["Platformer", "Kooperatív"],
    availableNow: false,
    controllers: 2,
    lan: false,
    couchVerified: true,
    status: WorkingStatus.NEEDS_SETUP,
    originalDescription: "Creative platform co-op with shared puzzle sections.",
    translated: "Kreatív platformjáték közös pályákkal és együttműködést igénylő részekkel.",
    setupNotes: "Működik, de még egy plusz kontroller kell a 4 fős játékhoz.",
    owned: true
  },
  {
    title: "Helldivers",
    slug: "helldivers-ps4",
    platform: "PlayStation 4",
    cover: "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=700&q=80",
    trailer: "https://www.youtube.com/watch?v=pyamRHYQXig",
    maxPlayers: 4,
    estimatedSessionMinutes: 50,
    modes: [PlayModeTag.COUCH_COOP, PlayModeTag.HARDCORE],
    genres: ["Akció", "Kooperatív"],
    availableNow: false,
    controllers: 4,
    lan: false,
    couchVerified: true,
    status: WorkingStatus.NEEDS_SETUP,
    originalDescription: "Top-down co-op shooter with tactical mission pacing.",
    translated: "Felülnézetes kooperatív lövölde taktikus küldetésekkel.",
    setupNotes: "Beállítást igényel, frissítés szükséges indítás előtt.",
    owned: true
  },
  {
    title: "Halo 3",
    slug: "halo-3-xbox360",
    platform: "Xbox 360",
    cover: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=700&q=80",
    trailer: "https://www.youtube.com/watch?v=40jdpzrpIps",
    maxPlayers: 4,
    estimatedSessionMinutes: 40,
    modes: [PlayModeTag.VERSUS, PlayModeTag.CASUAL],
    genres: ["Shooter"],
    availableNow: false,
    controllers: 4,
    lan: false,
    couchVerified: true,
    status: WorkingStatus.BROKEN,
    originalDescription: "Arena shooter with iconic split-screen multiplayer.",
    translated: "Klasszikus arena lövölde osztott képernyős többjátékos móddal.",
    setupNotes: "Jelenleg nem használható, a HDMI átalakító hibás.",
    owned: true
  },
  {
    title: "Mario Kart Wii",
    slug: "mario-kart-wii",
    platform: "Nintendo Wii",
    cover: "https://images.unsplash.com/photo-1547394765-185e1e68f34e?auto=format&fit=crop&w=700&q=80",
    trailer: "https://www.youtube.com/watch?v=9G6Ff4wPjWw",
    maxPlayers: 4,
    estimatedSessionMinutes: 30,
    modes: [PlayModeTag.VERSUS, PlayModeTag.CASUAL],
    genres: ["Verseny", "Parti"],
    availableNow: true,
    controllers: 4,
    lan: false,
    couchVerified: true,
    status: WorkingStatus.READY,
    originalDescription: "Fast local racing with accessible controls and chaotic items.",
    translated: "Gyors helyi versenyzés könnyen tanulható irányítással.",
    setupNotes: "Rövid bemelegítő játéknak kifejezetten jó.",
    owned: true
  },
  {
    title: "Quake III Arena",
    slug: "quake-iii-arena-pc-lan",
    platform: "PC LAN",
    cover: "https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=700&q=80",
    trailer: "https://www.youtube.com/watch?v=2xHnXf3A9d4",
    maxPlayers: 8,
    estimatedSessionMinutes: 35,
    modes: [PlayModeTag.LAN, PlayModeTag.VERSUS, PlayModeTag.HARDCORE],
    genres: ["Shooter", "Arena"],
    availableNow: false,
    controllers: 0,
    lan: true,
    couchVerified: false,
    status: WorkingStatus.NEEDS_SETUP,
    originalDescription: "Classic high-speed arena shooter tuned for LAN nights.",
    translated: "Pörgős arena lövölde, kifejezetten LAN estékhez.",
    setupNotes: "A LAN csak külön PC-s setupban érhető el.",
    owned: true
  },
  {
    title: "Blur",
    slug: "blur-xbox360",
    platform: "Xbox 360",
    cover: "https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=700&q=80",
    trailer: "https://www.youtube.com/watch?v=lxQj4f1d5a4",
    maxPlayers: 4,
    estimatedSessionMinutes: 30,
    modes: [PlayModeTag.VERSUS, PlayModeTag.CASUAL],
    genres: ["Verseny", "Arcade"],
    availableNow: false,
    controllers: 0,
    lan: false,
    couchVerified: false,
    status: WorkingStatus.NEEDS_SETUP,
    originalDescription: "Power-up racer blending arcade chaos and licensed cars.",
    translated: "Arcade versenyjáték erős parti hangulattal.",
    setupNotes: "További eszköz szükséges: a konzol jelenleg nincs bekötve.",
    owned: false
  }
];

async function main() {
  await prisma.vote.deleteMany();
  await prisma.sessionBlock.deleteMany();
  await prisma.sessionParticipant.deleteMany();
  await prisma.session.deleteMany();
  await prisma.localInventory.deleteMany();
  await prisma.gamePlatformEntry.deleteMany();
  await prisma.game.deleteMany();
  await prisma.user.deleteMany();

  const createdUsers = await Promise.all(users.map((user) => prisma.user.create({ data: user })));
  const admin = createdUsers[0];

  const createdGames = await Promise.all(
    games.map((game) =>
      prisma.game.create({
        data: {
          title: game.title,
          slug: game.slug,
          externalSource: "mock-igdb",
          externalId: game.slug,
          originalDescription: game.originalDescription,
          translatedDescription: game.translated,
          coverImageUrl: game.cover,
          trailerUrl: game.trailer,
          maxPlayers: game.maxPlayers,
          estimatedSessionMinutes: game.estimatedSessionMinutes,
          genres: game.genres,
          metadataJson: { seedLanguage: "hu", seedConfidence: "high" },
          playModeTags: game.modes,
          platformEntries: {
            create: [
              {
                platformName: game.platform,
                releaseName: `${game.title} (${game.platform})`,
                supportedModesFromSource: game.modes.map((m) => m.toString())
              }
            ]
          },
          localInventory: {
            create: [
              {
                platformName: game.platform,
                owned: game.owned,
                availableNow: game.availableNow,
                workingStatus: game.status,
                controllerCount: game.controllers,
                lanAvailableHere: game.lan,
                couchCoopVerifiedHere: game.couchVerified,
                setupNotes: game.setupNotes
              }
            ]
          }
        }
      })
    )
  );

  const session = await prisma.session.create({
    data: {
      title: "Péntek esti retro kör",
      description: "Gyors bemelegítés, fő blokk, levezető játék.",
      dateTime: new Date(Date.now() + 1000 * 60 * 60 * 4),
      status: SessionStatus.OPEN,
      hostId: admin.id,
      participants: {
        create: createdUsers.map((u) => ({
          userId: u.id,
          roleLabel: u.id === admin.id ? "Házigazda" : "Résztvevő"
        }))
      }
    }
  });

  const bySlug = (slug: string) => createdGames.find((g) => g.slug === slug)!.id;

  await prisma.sessionBlock.createMany({
    data: [
      {
        sessionId: session.id,
        gameId: bySlug("mario-kart-wii"),
        orderIndex: 1,
        plannedDurationMinutes: 30,
        notes: "Bemelegítő kör"
      },
      {
        sessionId: session.id,
        gameId: bySlug("tekken-tag-tournament-ps2"),
        orderIndex: 2,
        plannedDurationMinutes: 35,
        notes: "Fő blokk"
      },
      {
        sessionId: session.id,
        gameId: bySlug("littlebigplanet-2-ps3"),
        orderIndex: 3,
        plannedDurationMinutes: 45,
        notes: "Levezető játék"
      }
    ]
  });

  await prisma.vote.createMany({
    data: [
      { gameId: bySlug("mario-kart-wii"), userId: createdUsers[1].id, sessionId: session.id },
      { gameId: bySlug("mario-kart-wii"), userId: createdUsers[2].id, sessionId: session.id },
      { gameId: bySlug("tekken-tag-tournament-ps2"), userId: createdUsers[3].id, sessionId: session.id },
      { gameId: bySlug("quake-iii-arena-pc-lan"), userId: createdUsers[0].id, sessionId: session.id }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
