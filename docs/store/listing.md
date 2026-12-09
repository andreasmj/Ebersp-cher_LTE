# Navn og butikkoppføring

## Anbefaling

**Ett navn overalt: «Varmestart».** Det er et konstruert ord som fungerer på norsk, dansk og svensk, og som ikke
trenger oversettelse i resten. Gjør det beskrivende i **undertittelen** per språk, siden det er den som gir treff i butikksøk.

Ikke bruk «EasyStart» i navn, undertittel eller ikon. Det er Eberspächers varemerke, og Apple (5.2) og Google Play
avviser eller fjerner apper på det. Bruk det bare som saklig henvisning i beskrivelsen («Fungerer med Eberspächer
EasyStart GSM»), med ansvarsfraskrivelsen under. «Varmestart – EasyStart GSM» som tittel anbefales ikke.

Et eget engelsk navn trengs ikke. Ett merke er lettere å bygge opp, og «Varmestart» forstås bedre enn forventet i en
undertittel som «Parking heater by SMS». Skal dere likevel ha et engelsk navn, er «WarmStart» det naturlige, men sjekk
først at det er ledig i begge butikkene, og at det ikke ligner på en eksisterende app.

**Sjekk før første opplasting:**
- Er «Varmestart» ledig i App Store og Google Play?
- Bundle-ID / pakkenavn `no.tanumstudio.varmestart` kan ikke endres etter første opplasting. Visningsnavnet kan endres når som helst.

## Undertittel (maks 30 tegn på iOS)

| Språk | Undertittel |
|---|---|
| nb | Parkeringsvarmer via SMS |
| en | Parking heater by SMS |
| de | Standheizung per SMS |
| sv | Parkeringsvärmare via SMS |
| da | Parkeringsvarmer via SMS |
| fi | Lisälämmitin tekstiviestillä |
| es | Calefactor de coche por SMS |
| fr | Chauffage de voiture par SMS |

## Kort beskrivelse (maks 80 tegn på Google Play)

| Språk | Tekst |
|---|---|
| nb | Start og planlegg bilvarmeren din med én SMS. Ingen konto. |
| en | Start and schedule your car heater with one SMS. No account. |
| de | Starte und plane deine Standheizung per SMS. Ohne Konto. |
| sv | Starta och schemalägg din bilvärmare med ett SMS. Inget konto. |
| da | Start og planlæg din bilvarmer med én SMS. Ingen konto. |
| fi | Käynnistä ja ajasta autosi lämmitin tekstiviestillä. Ei tiliä. |
| es | Arranca y programa el calefactor de tu coche con un SMS. Sin cuenta. |
| fr | Démarre et programme ton chauffage de voiture par SMS. Sans compte. |

## Lang beskrivelse (nb, resten oversettes fra denne)

Varmestart gir deg en varm bil om morgenen uten å stå ute og vente.

• Start og stopp varmeren med ett trykk.
• Lag faste dager som en vekkerklokke: «Jobb, mandag til fredag, avreise 07:00, forvarm 30 minutter».
• Appen minner deg kvelden før: «Husk å sende planlagt oppvarming kl. 06:30». Trykk på varselet, og Meldinger åpnes med
  riktig kommando klar. Du trykker Send.
• Se når varmeren startet og når den slår seg av, også på klokken.
• Bytt språk i appen: norsk, engelsk, tysk, svensk, dansk, finsk, spansk og fransk.

Du trenger bare telefonnummeret til SIM-kortet i varmerens GSM-modul. Ingen konto, ingen server og ingen sporing. Alt lagres
på telefonen din.

Fungerer med Eberspächer EasyStart GSM (testet mot 2G-modulen). Appen sender vanlige SMS-kommandoer fra din telefon til modulen,
så SIM-kortet i modulen må være aktivt og ha dekning på modulens nett (2G-modulen virker på Telenors 2G-nett til 31.12.2027).

Ikke bruk varmeren i garasje eller på bensinstasjon.

Varmestart er ikke tilknyttet Eberspächer. EasyStart er et varemerke som tilhører Eberspächer.

## Personvern (for butikkskjemaene)

- Appen samler inn **ingen data**. Alt lagres lokalt på enheten.
- Tillatelser: **varsler** (påminnelsene). Ingen SMS-tillatelser, ingen plassering, ingen kontakter.
- Apple «App Privacy»: «Data Not Collected». Google «Data safety»: ingen data samlet eller delt.
- Eksportregler (Apple): `ITSAppUsesNonExemptEncryption = false`.

## Skjermbilder

Ta dem fra Expo Go eller en preview-bygg på en ekte telefon (6,7" og 5,5" for iOS, telefon + 7" for Android).
`../../varmestart/e2e/web-smoke.cjs` lager fine referansebilder av alle skjermer i nettleseren.
