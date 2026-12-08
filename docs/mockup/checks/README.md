# Automatiserte sjekker av mockupen

`round1.cjs` dekker funnene fra første review (23 sjekker), `round2.cjs` funnene fra andre review
(29 sjekker inkl. breddeskann i 8 språk × 360/390 px), `round3.cjs` funnene fra tredje review
(27 sjekker, bruker Playwrights falske klokke for sendt → utført og `skip_dates`). Begge kjører headless Chromium via Playwright
mot `docs/mockup/index.html` og skriver PASS/FAIL per sjekk.

```
node docs/mockup/checks/run.cjs [mappe-for-skjermbilder]
```

`round4.cjs` dekker v1.5 etter brukerens manual og enhetsmålinger (kjøretid med TIMER1, telleren på låseskjerm og klokke,
målt STATUS-format, auto-STATUS, nummer med 7 sifre, to-sifret temperaturalarm, feilsøking, layout i 8 språk).
Alle runder bruker en fast klokke (søndag 8. november 2026 kl. 10:19, Europe/Oslo) slik at dato-avhengige sjekker er stabile.
