# Tabang

Gabay sa mga benepisyo para sa Naga City at Camarines Sur. Sagutin ang 4 na
maikling bahagi at makikita kung saan sa 81 programa ng lungsod, probinsya at
national na gobyerno puwedeng kwalipikado, kasama ang mga dokumentong dadalhin
at kung saan mag-apply.

> Hindi ito opisyal na app ng gobyerno, ng City of Naga, o ng anumang pulitiko o
> party-list. Gabay lamang ito; ang opisina pa rin ang nagpapasya.

Gawa ng [AVA Solutions PH](https://www.facebook.com/avasolutionsph).

## Takbuhin

```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build sa dist/
npm run preview  # subukan ang build (may CSP)
```

## Paano ito gumagana

- **Walang backend, walang login.** Sa `localStorage` lang ng device naka-save ang
  sagot at resulta, at puwedeng burahin sa home ("Burahin ang mga sagot ko").
- **Data:** `src/data/benefits.json`, 81 programa na may `sources` at `lastVerified`.
- **Eligibility rules:** `checkBenefitEligibility` sa `src/pages/EligibilityChecker.jsx`.
- **I-save ang resulta:** PNG (share/download) o I-print / PDF, ginagawa sa device.
- **PWA:** puwedeng i-install at bumubukas kahit offline (`public/sw.js`).

## Routes

- `/` home
- `/check` ang 4 na hakbang at ang resulta
- `/benefits/:id` detalye ng isang benepisyo

## Seguridad

Tingnan ang [SECURITY.md](SECURITY.md).
