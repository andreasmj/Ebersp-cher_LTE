# Varmestart (app)

Expo SDK 58 · Expo Router · TypeScript · kun lokal lagring · 8 språk (nb, en, de, sv, da, fi, es, fr).
Styrer en Eberspächer EasyStart GSM-modul med SMS. Designet ligger i `../docs/design/DESIGN.md` (§17 = hva som er bygget).

## Kjøre

```bash
cd varmestart
npm install
npx expo start          # skann QR-koden med Expo Go (iPhone og Android)
```

Expo Go holder for å teste skjermene, SMS-arket og lokale varsler. Bygg en egen utviklingsbygg hvis noe oppfører seg annerledes
enn i den ferdige appen (`eas build --profile development`).

## Sjekke

```bash
npm run check           # tsc + enhetstester (TZ=Europe/Oslo, sommertid er med)
npm run i18n            # synkroniser ../docs/i18n → src/i18n/locales
npx expo export --platform web --output-dir /tmp/web && node e2e/web-smoke.cjs /tmp/web /tmp/shots
```

`e2e/web-smoke.cjs` åpner web-bygget i Chromium (Playwright) med en fast klokke, og sjekker alle skjermer og at ingen
språk har manglende tekster.

## Bygge og dele

```bash
npx eas-cli@latest build -p android --profile preview     # APK du kan sende til testere
npx eas-cli@latest build -p ios --profile production      # TestFlight via eas submit
```

`bundleIdentifier` og `package` er `no.tanumstudio.varmestart`. De kan **ikke endres etter første opplasting** til butikkene.

## Hvordan det henger sammen

| Mappe | Innhold |
|---|---|
| `src/engine/` | Ren TypeScript uten Expo-avhengigheter: planlegging (kveldstid, 23 t 30-vindu, ett slot), varselplan, kommandoer, telefonnummer, antatt status. Alt dekket av enhetstester |
| `src/state/` | Zustand + `expo-sqlite/kv-store` (web: localStorage). Én nøkkel, `varmestart.v1` |
| `src/services/` | `sms.ts` (åpner Meldinger), `notifications.ts` (lokale varsler), `useNotificationTaps.ts` (trykk på varsel → send-skjerm), `useSync.ts` (holder varsler i takt med planene) |
| `src/app/` | Skjermer: Hjem, Faste dager, Innstillinger, `send` (åpner Meldinger), `alarm/[id]` (editor), `setup` (nummer) |
| `src/i18n/` | `locales/*.json` er kopier fra `../docs/i18n`. Rediger kilden, kjør `npm run i18n` |

## Hvordan SMS sendes

Appen åpner meldingsappen med mottaker og tekst ferdig utfylt (`expo-sms`). Brukeren trykker Send. iOS tillater ikke noe annet, og
Google Play krever en egen godkjenning for direkte SMS. Android forteller aldri om meldingen ble sendt, så appen spør.

## Mer-apper-lenke

`app.json` → `extra.moreApps.ios` / `.android`. Fyll inn utviklersiden til Tanum Studio i App Store og Google Play, så vises
«Flere apper fra Tanum Studio» under Om i Innstillinger. Tom verdi skjuler raden.
