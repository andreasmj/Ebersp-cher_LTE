# EasyStart GSM – SMS-protokoll

Status 8. desember 2026, oppdatert etter siste testrunde: **verifisert mot brukerens manual og brukerens enhet.**
Primærkilder, i denne rekkefølgen:
1. «Bruksanvisning EasyStart GSM», Eberspächer Sverige, versjon 11/2015 (PDF levert av brukeren,
   også publisert hos stsab.com). Kalt «manualen» under.
2. Målinger på brukerens enhet 8. desember 2026 (se «Målte svar»).
3. Sekundært, bare lest som søkeutdrag: bruksanvisning og monteringsanvisning for EasyStart GSM
   CAN 2G/4G (2022/2023), Eberspächers komfortguide og forhandlersider.

## Brukerens enhet

| Felt | Verdi |
|---|---|
| Etikett | EasyStart GSM, artikkelnr. 2450196, firmware 10.3.0, datokode 4417 (trolig uke 44 i 2017) |
| Mobilmodul | Quectel GC10, en ren GSM/GPRS-modul. **Ingen 4G.** GPS-modul Quectel L76 |
| Varmerkobling | K-Line (pinne 6). 12-pinners kontakt: 1 +10–30 V, 2 GND, 3–5 OUT1–3, 6 K-Line, 7–8 Input1–2, 9 GND, 10 On/Off, 11 Lamp Out (trolig knapp og lampe) |
| Antenne | To FAKRA-plugger, trolig mobilnett og GPS. GPS trengs ikke for SMS |
| SIM | Telenor. Et nytt kort ga to blink (ingen kontakt med nettet) til Telenor åpnet gammelt kort |
| Nett i Norge | Telia har stengt eller stenger 2G. Telenor holder 2G uendret ut 2027 og stenger 31.12.2027. Enheten slutter da å virke |
| Etterfølger | EasyStart GSM 2/4G CAN, norsk modell 29.2490.00.0301. Ikke bekreftet at den passer K-Line |

## Kommandoer i manualen

Regler: kommandoer skrives i én rekke uten mellomrom, store og små bokstaver er like.
Flere nummer skilles med kolon. Feilskrevet kommando gir svaret `Unknown Message!`.

### Drift, sendes uten PIN

| Kommando | Funksjon (manualen) |
|---|---|
| `START` | Starter varmeren |
| `STOP` | Stopper varmeren. Sletter også forhåndsprogrammert start |
| `STARTXXXX` | Forhåndsprogrammerer start innen 24 timer, f.eks. `START0830`. Etter utført kommando sendes en SMS med starttid og aktuell tid. Ny SMS endrer tiden, `STOP` sletter den |
| `SUMMER` / `WINTER` | Ventilasjon / varme. Fabrikk: WINTER. **Ikke mulig** på Hydronic II, II C, MII og LII |
| `TEMP` | Temperatur i enheten og grenseverdiene MAX og MIN. Omtrentlig verdi |
| `STATUS` | Aktuell driftstilstand |
| `CLEAR` | Sletter feilkoder |
| `SERVICE` | Feilkoder og status på inn- og utganger |

### Programmering, krever kode 1234 foran

Koden 1234 står trykt som del av kommandoen. Manualen nevner ingen kommando for å endre den.

| Kommando | Funksjon | Fabrikk |
|---|---|---|
| `1234TIMER1:XXX` | Driftstid 001–999 minutter. `000` er kontinuerlig drift, som kan stoppes med samtale, `STOP` eller knappen | 60 min |
| `1234ASPONSE:ON` / `:OFF` | SMS-kvittering for utførte kommandoer. Manualen anbefaler ON. **Stavemåten er slik manualen trykker den** | ON |
| `1234ACCLIM:XXXXXXX:XXXXXXX` | Lagrer inntil 5 nummer, **de siste 7 sifrene**, uten mellomrom. Kort nummer fylles ut med slutten av retningsnummeret. Alle nummer må sendes på nytt ved hver endring | tom |
| `1234LOTEMP:XX` / `1234HITEMP:XX` | Temperaturalarm under/over, to sifre, f.eks. `05` og `25`. Negative verdier er ikke omtalt | av |
| `1234LOTEMP:OFF` / `1234HITEMP:OFF` | Slår alarmen av | |
| `1234NBANK:XXXXXXX:XXXXXXX` | Lagrer 1–5 nummer som temperaturalarmen sendes til | |
| `1234SETDEFAULT` | Fabrikkinnstilling | |

## Hvem kan sende kommandoer

- **SMS virker fra alle numre**, også numre som ikke er lagret. Manualen sier det direkte.
  Modulens telefonnummer fungerer derfor som et passord.
- **Samtaler** fungerer bare fra lagrede numre. Uten lagret nummer avsluttes samtalen uten
  tonesignal. Med lagret nummer bekrefter modulen start med tre tonesignaler og stopp med to.
- Lagring av nummer (`ACCLIM`) er dermed **ikke nødvendig for SMS-appen**. Den trengs bare hvis
  brukeren også vil kunne starte med et anrop. Dette rettet en tidligere antakelse i designet.
- Samtale, SMS og svar-SMS koster penger på SIM-kortet.
- Ved oppstart sletter modulen alle data på SIM-kortet.

## Målte svar fra brukerens enhet (8. desember 2026)

| Sendt | Svar |
|---|---|
| `STATUS` | `Heater: Stopped` / `Aux output: OFF` / `Temperature: 0.0C` / `Battery voltage: 12.71V` (fire linjer) |
| `TEMP` | `Temperature: 0.0C` |
| feilskrevet kommando | `Unknown Message!` |
| `START0830` og `STOP`, kvittering AV | Ingen svar |
| `1234ARESPONSE:ON` | Ingen svar. Brukeren skrev `ARESPONSE`, manualen skriver `ASPONSE` |
| `1234ASPONSE:ON` | Ingen svar, men kvitteringene kom etterpå |
| `START1907` klokken 19:02, kvittering PÅ | `Message Executed: START1907 (Time is now 19:02. Starting at 19:07.)` og `Temperature: 24.0C` |
| `STOP`, kvittering PÅ | `Message Executed: STOP` |
| `START`, kvittering PÅ | `Message Executed: START (60m)` og `Temperature: 0.0C`. Tallet i parentes er kjøretiden (TIMER1, standard 60 min) |

Tolkning:
- **Kvittering var AV på brukerens enhet.** STATUS og TEMP er spørringer og svarer alltid. Etter at
  `1234ASPONSE:ON` var sendt, svarer modulen på START, STOP og STARTXXXX med `Message Executed: …`.
  Selve programmeringskommandoen gir ingen svar. Manualens fabrikkverdi ON stemte altså ikke her.
- **Modulens klokke er riktig.** Kvitteringen viste `Time is now 19:02` da klokken var 19:02. Kilden er
  ikke dokumentert, trolig nettet, men verdien var nøyaktig.
- **Temperaturføler virker.** 24,0 grader i siste test mot 0,0 grader i en tidligere test. Temperaturen
  følger med i STARTXXXX-kvitteringen. Om STOP-kvitteringen også har en temperaturlinje er ikke notert.
- STATUS gir batterispenning, som appen kan vise og advare om.
- Svaret på `START` er målt: `Message Executed: START (60m)` + temperaturlinje. `60m` er kjøretiden som er lagret i modulen,
  så appen kan lese kjøretiden ut av kvitteringen. Om STOP-kvitteringen har en temperaturlinje er fortsatt ikke notert.

## Funksjonsknappen

| Knappen | Betydning (manualen) |
|---|---|
| Ett blink hvert 2. sekund | Klar til bruk |
| Ett blink hvert sekund | Varmeren er forhåndsprogrammert til å starte |
| To blink gjentatt | Nettverksfeil eller dårlig mottak. Sjekk SIM, antenne, og gjør modulen strømløs en kort stund |
| Tre blink gjentatt | SIM eller PIN. Koden må være 1234 eller avslått |
| Raske blink, omtrent 5 per sekund | Blokkert av systemfeil. Hold knappen inne i 3 sekunder for å oppheve. Ellers verksted |
| Lyser fast | Varmeren er på |
| Ingen blink | Statusvisning er av. Hold knappen inne i minst 5 sekunder for å slå den på |
| Blinker, men varmeren starter ikke ved samtale | Ringende nummer er ikke lagret, eller kortet er ikke aktivt |
| Blinker, men ingen SMS-kvittering | Sjekk saldo på SIM-kortet |

Knappen kan også starte og stoppe varmeren. Hold den inne i omtrent 3 sekunder for å slette
forhåndsprogrammert start.

## Driftsstopp i manualen

| Symptom | Årsak og tiltak |
|---|---|
| Aktiveres ikke ved samtale selv om nummeret er lagret | Hemmelig eller sperret nummer, eller SIM ikke aktivt. Test kortet i en mobil |
| `Unknown Message!` | Feil kommando |
| Ingen kvitteringssignal ved samtale | Nummeret er ikke lagret |
| Ingen SMS-kvittering | Sjekk kvitteringsfunksjonen og saldo |
| Utfører ikke SMS-kommando | Sjekk at kortet er aktivt i en mobil |

## Bruksforhold som appen bør formidle

- Fabrikkinnstilt driftstid er 60 minutter, og 1–999 kan lagres. Manualen anbefaler at bilen kjøres
  like lenge som varmeren har gått, av hensyn til batteriet. Eksempel: 30 minutters tur, 30 minutters drift.
- Varmeren må ikke brukes på bensinstasjon eller i garasje. Tenk på hvor bilen står.
- Ved bruk sammen med parkeringsvarmer: sett varmeregulatoren på maks varme og viften på laveste
  trinn (manualens ordlyd for viftetrinn avhenger av antall hastigheter).

## Hva enheten ikke kan

1. **Ingen ukeplan.** Bare én forhåndsprogrammert start, maks 24 timer frem.
2. **Ingen dato.** `STARTXXXX` tolkes som neste forekomst av klokkeslettet innen 24 timer.
3. **Ingen innebygd varsling om at varmeren har gått av** utover kvittering og temperaturalarm.

## Sekundær profil: EasyStart Call (eldre) og 2/4G-versjonen

EasyStart Call bruker `pin:1234 heater:on,run:45` og `t1:on,time:TU.06.30`. 2/4G CAN-versjonen
har ifølge forhandlere samme grunnleggende SMS-kommandoer, men dette er bare lest som utdrag.
Appen skal kunne bytte kommandoprofil, men EasyStart GSM er standard.

## Må fortsatt verifiseres på enheten

- [ ] Eksakt tekst i svaret på `START` uten klokkeslett, og om STOP-svaret har en temperaturlinje.
- [ ] Hva `STATUS` svarer når varmeren går (`Heater: Running`?) og under forhåndsprogrammert start.
- [ ] Kommandoen for kjøretid: `1234TIMER1:XXX` med tre sifre. Test `1234TIMER1:030` og les `STATUS`.
- [ ] Hvor modulen får klokken fra. Tiden var riktig i testen, men kilden er ikke dokumentert (nett eller intern klokke), og dermed ikke hvordan den oppfører seg ved sommertid.
- [ ] Om `LOTEMP` godtar negative verdier og om `LOTEMP` og `HITEMP` kan stå i samme SMS.
- [ ] Om `START` under aktiv `STARTXXXX` sletter forhåndsprogrammeringen.
- [ ] Sommertid: hva skjer med `STARTXXXX` sendt kvelden før et skifte.

## Kilder

- Eberspächer Sverige, Bruksanvisning EasyStart GSM, versjon 11/2015 (PDF fra brukeren, også stsab.com/wp-content/uploads/2016/02/BruksanvisningEasystartGSM-1.pdf)
- Bilder av enhetens etikett og kretskort fra brukeren, 8. desember 2026
- Quectel GC10 GSM/GPRS Module (usermanual.wiki) og GC10TE-A hos SOS electronic
- Telenor: 2G fases ut (telenor.no/bedrift/iot/2g-fases-ut/) og Nkom: Vær forberedt til 2G-nettet stenger
- Dravia.no / marineshop.no: monteringsanvisning og bruksanvisning EasyStart GSM CAN 2G/4G (utdrag)
- Hastadklev.no: produktside EasyStart GSM 4G CAN NO
- Butler Technik: EasyStart Call Operating Instructions
