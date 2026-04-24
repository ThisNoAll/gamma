# Gamma Lounge MVP (HU)

Privát, helyi játékgyűjtemény-kezelő és esti döntéstámogató app.
Fókusz: **Mivel játsszunk most?**

## Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL

## Fő funkciók

- `Játszható most` döntésközpont gyors szűrőkkel
- `Játéktár` keresés/szűrés rács és lista nézettel
- `Játék adatlap` helyi elérhetőséggel és megjegyzésekkel
- `Mai szavazás` egyszerű rangsoros szavazással
- `Esti program` blokk alapú tervezéssel
- `Admin` játékfelvitel külső forrásból vagy kézzel

## Külső adatforrások (Admin import)

A keresési lánc:

1. **IGDB** (elsődleges)
2. **RAWG** (fallback)
3. **Mock provider** (ha a külső API-k nem érhetők el)

Provider fájlok:

- `src/lib/metadata-provider/igdb-provider.ts`
- `src/lib/metadata-provider/rawg-provider.ts`
- `src/lib/metadata-provider/mock-provider.ts`

## Környezeti változók

Másold:

```bash
cp .env.example .env
```

Példa:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/gamma?schema=public"

TWITCH_CLIENT_ID=""
TWITCH_CLIENT_SECRET=""
ENABLE_IGDB_PROVIDER="true"

RAWG_API_KEY=""
ENABLE_RAWG_PROVIDER="true"
```

Megjegyzés: IGDB-hez Twitch Developer app kell (`Client ID` + `Client Secret`).

## Futtatás

1. Függőségek:
   ```bash
   npm install
   ```
2. Prisma:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate -- --name init
   npm run prisma:seed
   ```
3. Fejlesztői szerver:
   ```bash
   npm run dev
   ```

## Élesítés Raspberry Pi-re

Részletes, kész parancslista:

- [deploy/raspberry-pi/DEPLOY_HU.md](/C:/PROJEKTEK/gamma/deploy/raspberry-pi/DEPLOY_HU.md)
- [deploy/raspberry-pi/gamma-playable-now.service](/C:/PROJEKTEK/gamma/deploy/raspberry-pi/gamma-playable-now.service)
- [deploy/raspberry-pi/nginx-gamma.conf](/C:/PROJEKTEK/gamma/deploy/raspberry-pi/nginx-gamma.conf)
- [deploy/raspberry-pi/.env.production.example](/C:/PROJEKTEK/gamma/deploy/raspberry-pi/.env.production.example)

## Architektúra

- `src/server/queries/*` - olvasási réteg
- `src/server/actions/*` - írási szerver actionök
- `src/lib/metadata-provider/*` - cserélhető metaadat provider réteg
- `src/lib/ui-copy.ts` - központi magyar UI copy
- `prisma/schema.prisma` - adatséma
- `prisma/seed.ts` - demo adatok
