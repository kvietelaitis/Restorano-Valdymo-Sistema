# 3. Naudotojo sąsajos projektas

Kiekvienam langui pateiktas wireframe'as (desktop ≥ 768 px ir mobile < 768 px variantai,
[`docs/wireframes/`](../wireframes)) ir jį atitinkančios realizacijos iškarpos ([`docs/screenshots/`](../screenshots)).

## Langai ir maršrutai

| Kelias | Kas mato | Paskirtis |
|---|---|---|
| `/` | visi | Vietos pasirinkimas (jei vieta jau pasirinkta – nukreipia į jos meniu; `/?keisti` – rodo visada) |
| `/vietos/:id` | visi | Vietos informacija, meniu pagal kategorijas, krepšelis, užsakymo pateikimas |
| `/qr/:token` | visi | Staliuko QR kodo nuoroda → įsimenamas staliukas, atidaromas vietos meniu |
| `/prisijungti`, `/registracija` | svečias | Prisijungimas (su demonstracinių paskyrų mygtukais), registracija |
| `/mano-uzsakymai` | `CLIENT` | Aktyvūs užsakymai su eigos juosta (atsinaujina kas 15 s), istorija, atšaukimas |
| `/admin` | `WAITER`, `ADMIN` | Staliukai (salės planas / sąrašas), užsakymai; administratoriui – ir meniu, vietos informacija, vietų kūrimas |
| `/apie` | visi | Apie restoraną |

---

## 3.1. Pradžia – vietos pasirinkimas

Pirmą kartą atėjus klausiama „Kurioje vietoje valgysite?“; pasirinkimas įsimenamas, vėliau vieta keičiama
header'io mygtuku (modalinis langas).

![Wireframe – pradžia](../wireframes/01-pradzia.svg)

| Realizacija (desktop) | Realizacija (mobile) |
|---|---|
| ![Pradžia](../screenshots/pick-location.png) | ![Pradžia mobile](../screenshots/home-mobile.png) |

## 3.2. Vietos meniu

Vietos informacija (adresas, darbo laikas, kontaktai), kategorijų skirtukai, patiekalų kortelės. Desktop'e krepšelis
– šoninė kortelė, mobile – apatinė juosta. Paspaudus patiekalą – modalas su aprašymu ir kiekiu.

![Wireframe – meniu](../wireframes/02-meniu.svg)

| Realizacija (desktop) | Realizacija (mobile) |
|---|---|
| ![Meniu](../screenshots/menu-desktop-cart.png) | ![Meniu mobile](../screenshots/menu-mobile.png) |
| **Patiekalo modalas** | **Nuskenavus QR kodą** – juosta „Jūs prie 5 staliuko“ |
| ![Patiekalo modalas](../screenshots/menu-item-dialog.png) | ![QR meniu](../screenshots/qr-menu.png) |

## 3.3. Krepšelis, užsakymo forma, patvirtinimas

Šoninis skydelis: kiekių keitimas, staliukas (iš QR kodo arba pasirenkamas), vardas, pastaba virtuvei.
Pateikus – modalas su užsakymo numeriu, būsena ir sudėtimi.

![Wireframe – krepšelis](../wireframes/03-krepselis.svg)

| Krepšelis (desktop, staliukas iš QR) | Krepšelis (mobile) |
|---|---|
| ![Krepšelis](../screenshots/qr-cart.png) | ![Krepšelis mobile](../screenshots/cart-sheet-mobile.png) |
| **Užsakymo patvirtinimas** | |
| ![Užsakymas pateiktas](../screenshots/order-placed.png) | |

## 3.4. Prisijungimas ir registracija

![Wireframe – prisijungimas](../wireframes/04-prisijungimas.svg)

| Prisijungimas (desktop) | Prisijungimas (mobile) |
|---|---|
| ![Prisijungimas](../screenshots/login-desktop.png) | ![Prisijungimas mobile](../screenshots/login-mobile.png) |
| **Registracija** | |
| ![Registracija](../screenshots/register-desktop.png) | |

## 3.5. Mano užsakymai

Aktyvūs užsakymai su eigos juosta (`PENDING` → … → `SERVED`), istorija; kol užsakymas nepriimtas – mygtukas „Atšaukti“.

![Wireframe – mano užsakymai](../wireframes/05-mano-uzsakymai.svg)

| Realizacija (desktop) | Realizacija (mobile) |
|---|---|
| ![Mano užsakymai](../screenshots/my-orders.png) | ![Mano užsakymai mobile](../screenshots/my-orders-mobile.png) |

## 3.6. Administravimas – užsakymai, meniu, vieta

Skirtukai „Staliukai / Užsakymai / Meniu / Vietos informacija“, vietos pasirinkimas ir „Nauja vieta“ (tik `ADMIN`).

![Wireframe – administravimas](../wireframes/06-administravimas.svg)

| Užsakymai (filtras pagal būseną) | Meniu |
|---|---|
| ![Užsakymai](../screenshots/admin-orders.png) | ![Meniu](../screenshots/admin-menu.png) |
| **Patiekalo redagavimo modalas** | **Vietos informacija** |
| ![Patiekalo modalas](../screenshots/admin-menu-dialog.png) | ![Vietos informacija](../screenshots/admin-location.png) |
| **Mobile** | |
| ![Administravimas mobile](../screenshots/admin-mobile.png) | |

## 3.7. Salės planas ir staliukai (padavėjas / administratorius)

Staliukai išdėstyti kaip restorane (forma, kėdės pagal vietų skaičių, zonos), nuspalvinti pagal būseną
(laisvas / užimtas / naujas užsakymas / paruošta nešti), rodo aktyvių užsakymų skaičių ir sumą. Paspaudus staliuką –
jo užsakymai su šaltinio ženkleliais, būsenos keitimas, užsakymo įvedimas ir QR kodas (PNG atsisiuntimas).
Administratorius „Keisti išdėstymą“ režime tempia staliukus pele ar pirštu (arba rodyklėmis, `Shift` – didesnis
žingsnis, `R` – pasukti); persidengiantys pažymimi raudonai; „Išsaugoti“ siunčia visą planą vienu `PUT /tables/layout`.

![Wireframe – staliukai](../wireframes/07-staliukai.svg)

| Padavėjo salės planas | Išdėstymo redagavimas (admin) |
|---|---|
| ![Salės planas](../screenshots/floor-plan.png) | ![Redagavimas](../screenshots/floor-plan-edit.png) |
| **Staliuko užsakymai ir QR kodas** | **Padavėjas įveda užsakymą** |
| ![Staliukas](../screenshots/table-dialog.png) | ![Užsakymo įvedimas](../screenshots/staff-order-form.png) |
| **Mobile – sąrašas** | **Mobile – meniu (hamburger)** |
| ![Salės planas mobile](../screenshots/floor-plan-mobile.png) | ![Mobile meniu](../screenshots/mobile-nav.png) |

---

## 3.8. Sąsajos reikalavimų įgyvendinimas

| Reikalavimas | Įgyvendinimas |
|---|---|
| Wireframe'ai | `docs/wireframes/*.svg` – 7 langai, desktop + mobile |
| Responsive (≥ 1 lūžio taškas) | Pagrindinis lūžis `md` = **768 px** (navigacija, tinklelis), papildomai `sm` 640 px ir `lg` 1024 px (krepšelio kortelė → apatinė juosta) |
| Paveikslėlių prisitaikymas | `img { max-width: 100%; height: auto }` (`src/index.css`); patiekalų nuotraukos mažėja kartu su konteineriu |
| Header / Content / Footer sritys | Header – „sticky“ tamsaus medžio juosta su raudonu apatiniu kraštu, didžiosiomis raidėmis nuorodos; Content – popieriaus spalvos fonas, kortelės; Footer – 12 stulpelių tinklelis su vietų sąrašu ir kontaktais, raudonas viršutinis kraštas |
| Įvedimo sąsaja, skirtingi input tipai | `email`, `password` (su rodymo mygtuku), `text`, `number`, `tel`, `textarea`, `select`, `checkbox`, `radio` |
| Transitions / animacijos | Modalų ir šoninio skydelio įslydimas, hamburger meniu išsiskleidimas, krepšelio skaičiaus „bump“, užsakymo eigos juosta, hover / focus perėjimai, toast pranešimai; gerbiamas `prefers-reduced-motion` |
| Responsive meniu | ≥ 768 px – horizontalūs punktai; < 768 px – hamburger su animuotu išskleidimu (`aria-expanded`) |
| Vektorinės ikonos | [Lucide](https://lucide.dev) SVG ikonos; salės planas – SVG |
| Kitoks šriftas | Google Fonts: *Alegreya* (antraštės), *Alegreya Sans* (tekstas) |
| Modaliniai langai | Vietos pasirinkimas, patiekalo informacija, užsakymo patvirtinimas, staliuko užsakymai su QR kodu, padavėjo užsakymo įvedimas, patiekalo / vietos / staliuko redagavimas, trynimo patvirtinimai. Native `<dialog>` – fokusas, `Esc` |
| Spalvos | Popierius `#f1e9d8`, tamsus medis `#2a1f17`, burokėlių raudona `#8a2a1c`, alyvuogė `#4f5a2e` |
| Tinklelis | Vienas konteineris visiems puslapiams (`max-w-6xl`, 16 / 24 px paraštės), 12 stulpelių tinklelis, vienoda tarpų skalė |
| Pasiekiamumas | Semantinės žymos, `label` ↔ `input`, `aria-*` klaidoms, „Pereiti prie turinio“ nuoroda, matomas `focus` žiedas |
| Aiškios formos | Vienodas laukų išdėstymas (`Field`): etiketė, privalomumo žymė `*`, užuomina, serverio validacijos klaida po lauku |

---
← [2. Sistemos architektūra](2-Sistemos-architektura.md) · [4. API specifikacija](4-API-specifikacija.md) →
