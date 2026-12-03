# Restorano užsakymų sistema

T120B165 Saityno taikomųjų programų projektavimas, 1–3 laboratoriniai darbai:
REST API, autentifikacija ir autorizacija su JWT, naudotojo sąsaja (React) ir diegimas debesyje.

> 📖 **Projekto ataskaita (wiki):** [`docs/wiki/Home.md`](docs/wiki/Home.md) – uždavinio aprašymas, architektūra,
> sąsajos projektas, API specifikacija su kiekvieno metodo atsako kodais ir pavyzdžiais, išvados.

Sistema skirta restoranų tinklui: kiekvienas `Restaurant` įrašas yra atskira tinklo vieta (filialas) su savo
adresu, darbo laiku, meniu (kainos ir prieinamumas gali skirtis) ir užsakymais.

**Technologijos:**
- Serveris: Java 21 · Spring Boot 3.5 · Spring Data JPA · Spring Security (OAuth2 Resource Server, JWT) · PostgreSQL 17 · OpenAPI 3 (Swagger UI)
- Naudotojo sąsaja: React 19 · Vite · React Router · Tailwind CSS 4 · Lucide (SVG ikonos) · Google Fonts (Alegreya, Alegreya Sans)
- Diegimas: Docker Compose (API + PostgreSQL) · serverio Caddy (statiniai failai, reverse proxy, automatinis HTTPS)

```
Naršyklė ──HTTPS──> Caddy ──┬── /            React SPA (frontend/dist)
                            └── /api/*  ──HTTP──> Spring Boot API ──> PostgreSQL
```

## Duomenų modelis

```
Restaurant 1 ──── * MenuItem
     1 ├──── * DiningTable (staliukas, QR kodas) 1 ──── * Order
     └──── * Order 1 ──── * OrderItem  (menuItemId, pavadinimas ir kaina nukopijuojami užsakymo metu)
               * ──── 0..1 User (customer – klientas; createdBy – padavėjas)
User * ──── 0..1 Restaurant (WAITER darbo vieta)      User 1 ──── * RefreshToken
```

| Resursas | Laukai |
|---|---|
| **Restaurant** | `id`, `name`*, `description`, `address`*, `phone`, `email`, `openingHours` |
| **MenuItem** | `id`, `restaurantId`, `name`*, `description`, `price`*, `category`* (`APPETIZER`, `SOUP`, `SALAD`, `MAIN`, `DESSERT`, `DRINK`), `available` |
| **DiningTable** | `id`, `restaurantId`, `number`* (unikalus vietoje), `seats`*, `zone` (Salė, Terasa…), `posX` / `posY` (centras salės plane, ‰ pločio / aukščio), `shape` (`ROUND` / `SQUARE` / `RECT`), `rotation` (0 / 90), `qrToken` (QR kodo žetonas) |
| **User** | `id`, `email`*, `name`*, `role` (`CLIENT`, `WAITER`, `ADMIN`), `restaurantId` (padavėjo darbo vieta), `createdAt` (slaptažodis saugomas BCrypt maiša) |
| **Order** | `id`, `restaurantId`, `customerId`, `tableId`, `tableNumber`, `source` (`QR` / `STAFF` / `ONLINE`), `createdByName`, `customerName`, `note`, `status` (`PENDING` → `ACCEPTED` → `PREPARING` → `READY` → `SERVED` / `CANCELLED`), `items`*, `total`, `createdAt`, `updatedAt` |

\* – privalomas laukas

## API metodai

Bazinis adresas: `http://localhost:8080/api`

| # | Metodas | Kelias | Aprašymas | Sėkmės kodas |
|---|---|---|---|---|
| 1 | GET | `/restaurants` | Visos tinklo vietos | 200 |
| 2 | GET | `/restaurants/{restaurantId}` | Restoranas | 200 |
| 3 | POST | `/restaurants` | Pridėti tinklo vietą | 201 |
| 4 | PUT | `/restaurants/{restaurantId}` | Atnaujinti restoraną | 200 |
| 5 | DELETE | `/restaurants/{restaurantId}` | Ištrinti restoraną (kartu meniu ir užsakymus) | 204 |
| 6 | GET | `/restaurants/{restaurantId}/menu-items[?category=MAIN]` | **Visi konkretaus restorano meniu punktai** | 200 |
| 7 | GET | `/restaurants/{restaurantId}/menu-items/{menuItemId}` | Meniu punktas | 200 |
| 8 | POST | `/restaurants/{restaurantId}/menu-items` | Pridėti meniu punktą | 201 |
| 9 | PUT | `/restaurants/{restaurantId}/menu-items/{menuItemId}` | Atnaujinti / pažymėti neprieinamu | 200 |
| 10 | DELETE | `/restaurants/{restaurantId}/menu-items/{menuItemId}` | Pašalinti meniu punktą | 204 |
| 11 | GET | `/restaurants/{restaurantId}/orders[?status=PENDING]` | Visi restorano užsakymai | 200 |
| 12 | GET | `/restaurants/{restaurantId}/orders/{orderId}` | Užsakymas | 200 |
| 13 | POST | `/restaurants/{restaurantId}/orders` | Pateikti užsakymą | 201 |
| 14 | PUT | `/restaurants/{restaurantId}/orders/{orderId}` | Keisti būseną, staliuką, pastabą, sudėtį | 200 |
| 15 | DELETE | `/restaurants/{restaurantId}/orders/{orderId}` | Ištrinti užsakymą | 204 |
| + | GET | `/restaurants/{restaurantId}/orders/{orderId}/items` | **Visi konkretaus užsakymo punktai** | 200 |
| + | GET | `/restaurants/{restaurantId}/tables` | Visi restorano staliukai | 200 |
| + | GET | `/restaurants/{restaurantId}/tables/{tableId}` | Staliukas | 200 |
| + | POST | `/restaurants/{restaurantId}/tables` | Pridėti staliuką (sugeneruojamas QR žetonas) | 201 |
| + | PUT | `/restaurants/{restaurantId}/tables/{tableId}` | Atnaujinti staliuką | 200 |
| + | DELETE | `/restaurants/{restaurantId}/tables/{tableId}` | Ištrinti staliuką | 204 |
| + | PUT | `/restaurants/{restaurantId}/tables/layout` | Išsaugoti salės planą – kelių staliukų padėtis vienu kartu (atominė operacija) | 200 |
| + | GET | `/restaurants/{restaurantId}/tables/{tableId}/orders` | **Visi konkretaus staliuko užsakymai** | 200 |
| + | GET | `/qr/{token}` | QR kodas → restoranas ir staliukas (viešas) | 200 |

**Užsakymo šaltinis** (`source`) nustatomas serveryje: `STAFF` – įvedė padavėjas ar administratorius (`createdByName`),
`QR` – svečias nuskenavo staliuko QR kodą (užsakyme siunčiamas `qrToken`, staliukas nustatomas pagal jį),
`ONLINE` – pateikta svetainėje be QR kodo. Nurodytas staliukas turi egzistuoti (kitaip 422).

Visi atsakymai – `application/json`. `POST` grąžina `Location` antraštę.

## Autentifikacija ir autorizacija (2 lab.)

Naudojami **JWT** žetonai (Spring Security OAuth2 Resource Server, Nimbus JOSE + JWT, HS256 parašas).

| Metodas | Kelias | Aprašymas | Kodas |
|---|---|---|---|
| POST | `/auth/register` | Registracija (visada role `CLIENT`) | 201 |
| POST | `/auth/login` | Prisijungimas → `accessToken` + `refreshToken` | 200 |
| POST | `/auth/refresh` | Nauja žetonų pora; senas `refreshToken` anuliuojamas (rotacija) | 200 |
| POST | `/auth/logout` | Atsijungimas – `refreshToken` anuliuojamas | 204 |
| GET | `/auth/me` | Prisijungusio naudotojo duomenys | 200 |

Saugomiems metodams siunčiama antraštė `Authorization: Bearer <accessToken>`.

- **accessToken** – JWT, galioja 15 min. **Naudotojo rolė saugoma žetono viduje** (`role` laukas), `sub` – naudotojo id:
  ```json
  { "iss": "restoranas-api", "sub": "2", "role": "CLIENT", "email": "jonas@pastas.lt", "name": "Jonas",
    "iat": 1795079240, "exp": 1795080140, "jti": "ecdb8ea3-…" }
  ```
  Serveris tikrina parašą, galiojimą (`exp`), išdavėją (`iss`) ir ar `role` yra žinoma rolė. Iš `role` sudaroma
  Spring Security teisė `ROLE_CLIENT` / `ROLE_ADMIN`.
- **refreshToken** – atsitiktinė 256 bitų reikšmė, galioja 7 d. DB saugoma tik jos SHA-256 maiša; kiekvienas
  panaudojimas ją anuliuoja (rotacija), `logout` taip pat ją anuliuoja.

### Rolės ir teisės

| Veiksmas | Svečias | `CLIENT` | `WAITER` (savo vietoje) | `ADMIN` |
|---|:-:|:-:|:-:|:-:|
| Peržiūrėti restoranus ir meniu (GET) | ✅ | ✅ | ✅ | ✅ |
| Kurti / keisti / trinti restoranus ir meniu punktus | 401 | 403 | 403 | ✅ |
| Matyti staliukus ir jų užsakymus | 401 | 403 | ✅ (kita vieta → 403) | ✅ |
| Kurti / keisti / trinti staliukus | 401 | 403 | 403 | ✅ |
| Pateikti užsakymą (POST) | ✅ (`ONLINE` / `QR`) | ✅ (susiejamas su paskyra) | ✅ (`STAFF`) | ✅ (`STAFF`) |
| Matyti užsakymų sąrašą / užsakymą / jo punktus | 401 | tik savo (svetimas → 403) | visi savo vietos | visi |
| Keisti užsakymą (PUT) | 401 | tik savo, kol `PENDING`; būsena tik → `CANCELLED` | ✅ (būsena, staliukas) | ✅ |
| Ištrinti užsakymą | 401 | 403 | 403 | ✅ |

Rolių taisyklės aprašytos `SecurityConfig`, savininko ir darbo vietos taisyklės – `OrderService`, `TableService`
(padavėjo darbo vieta saugoma žetone, `restaurantId` lauke).

### Demonstracinės paskyros

| El. paštas | Slaptažodis | Rolė |
|---|---|---|
| `admin@smukle.lt` | `Admin123!` | `ADMIN` |
| `jonas@pastas.lt` | `Jonas123!` | `CLIENT` (užsakymas #1) |
| `ona@pastas.lt` | `Ona12345!` | `CLIENT` (užsakymas #3) |
| `ruta@pastas.lt` | `Ruta1234!` | `CLIENT` (užsakymas #7) |
| `egle@smukle.lt` | `Padavejas1!` | `WAITER` – Smuklė Senamiestis |
| `mantas@smukle.lt` | `Padavejas1!` | `WAITER` – Smuklė Laisvės alėja |
| `lina@smukle.lt` | `Padavejas1!` | `WAITER` – Smuklė Klaipėda |
| `tadas@smukle.lt` | `Padavejas1!` | `WAITER` – Smuklė Vilnius |
| `greta@smukle.lt` | `Padavejas1!` | `WAITER` – Smuklė Šiauliai |

### Klaidų kodai

| Kodas | Kada |
|---|---|
| **400** | Neteisingas JSON, netinkamas reikšmės tipas (pvz. `"price": "brangu"`), nežinoma enum reikšmė, nežinomas laukas, blogas kelio parametras (`/restaurants/abc`) |
| **401** | Nėra žetono, jis neteisingas, suklastotas ar pasibaigęs; neteisingas el. paštas / slaptažodis; netinkamas `refreshToken` (antraštė `WWW-Authenticate: Bearer`) |
| **403** | Rolė neturi teisės (pvz. `CLIENT` kuria restoraną) arba užsakymas priklauso kitam naudotojui |
| **404** | Resursas nerastas arba nepriklauso nurodytam restoranui (pvz. `/restaurants/2/orders/1`) |
| **409** | Registruojantis – el. paštas jau užimtas; staliukas tokiu numeriu toje vietoje jau yra |
| **415** | `Content-Type` ne `application/json` |
| **422** | JSON teisingas, bet reikšmės neteisingos: tuščias privalomas laukas, neigiama kaina, tuščias užsakymas, meniu punktas iš kito restorano ar neprieinamas, bandoma keisti ne `PENDING` užsakymo sudėtį, keisti `SERVED`/`CANCELLED` užsakymo būseną, nurodytas neegzistuojantis staliukas, kitos vietos QR kodas |

Klaidos formatas:

```json
{
  "timestamp": "2026-11-13T15:54:35.718+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants",
  "errors": [{ "field": "name", "message": "must not be blank" }]
}
```

## Naudotojo sąsaja (3 lab.)

Kodas – [`frontend/`](frontend). Kuriant sąsaja pasiekiama per `http://localhost:5173`, `/api` užklausos peradresuojamos į `:8080`.

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=h2   # API (arba docker compose up)
cd frontend && npm install && npm run dev               # UI
```

### Wireframe'ai

Kiekvienas langas pateiktas desktop (≥ 768 px) ir mobile (< 768 px) variantais – [`docs/wireframes/`](docs/wireframes):

| | |
|---|---|
| [1. Pradžia – vietos pasirinkimas](docs/wireframes/01-pradzia.svg) | [2. Vietos meniu](docs/wireframes/02-meniu.svg) |
| [3. Krepšelis, užsakymo forma, patvirtinimo modalas](docs/wireframes/03-krepselis.svg) | [4. Prisijungimas ir registracija](docs/wireframes/04-prisijungimas.svg) |
| [5. Mano užsakymai](docs/wireframes/05-mano-uzsakymai.svg) | [6. Administravimas](docs/wireframes/06-administravimas.svg) |
| [7. Salės planas ir staliukai (padavėjas / administratorius)](docs/wireframes/07-staliukai.svg) | |

![Pradžios wireframe](docs/wireframes/01-pradzia.svg)

### Naudojimo scenarijai

1. **Pirmiausia pasirenkama vieta.** Pirmą kartą atėjus klausiama „Kurioje vietoje valgysite?“; pasirinkimas
   įsimenamas, toliau rodomas tos vietos meniu, o vieta keičiama header'io mygtuku (modalinis langas).
2. **Svečias prie staliuko** nuskenuoja QR kodą (`/qr/{token}`) → atsidaro tos vietos meniu su juosta
   „Jūs prie 5 staliuko“, krepšelyje staliukas jau nustatytas. Užsakymas pažymimas `QR`.
3. **Padavėjas** prisijungia ir mato savo vietos **salės planą** – staliukai išdėstyti taip, kaip stovi restorane
   (forma, kėdės pagal vietų skaičių, zonos, įėjimas, medinių grindų fonas). Kiekvienas staliukas nuspalvintas pagal
   būseną (laisvas / užimtas / naujas užsakymas / paruošta nešti) ir rodo aktyvių užsakymų skaičių bei sumą.
   Mobiliame galima perjungti į „Sąrašą“.
   Paspaudus staliuką – jo užsakymai su ženkleliais „QR kodas“ / „Padavėjas: Eglė“ / „Internetu“, būsenos keitimas,
   užsakymo įvedimas (`STAFF`) ir staliuko QR kodas (PNG atsisiuntimas, atidarymas).
4. **Administratorius** mato tą patį bet kurioje vietoje ir papildomai valdo staliukus, meniu ir vietas.
   „Keisti išdėstymą“ įjungia redagavimo režimą: atsiranda 2,5 % tinklelis, staliukai **tempiami pele ar pirštu**
   (arba pažymimi ir stumdomi rodyklėmis, `Shift` – didesnis žingsnis, `R` – pasukti), persidengiantys staliukai
   pažymimi raudonai; „Išsaugoti“ siunčia visą planą vienu `PUT /tables/layout`, „Atšaukti“ – grąžina.

### Langai

| Kelias | Kas mato | Paskirtis |
|---|---|---|
| `/` | visi | Vietos pasirinkimas (jei vieta jau pasirinkta – nukreipia į jos meniu; `/?keisti` – rodo visada) |
| `/qr/:token` | visi | Staliuko QR kodo nuoroda → įsimenamas staliukas, atidaromas vietos meniu |
| `/vietos/:id` | visi | Vietos informacija, meniu pagal kategorijas, krepšelis, užsakymo pateikimas |
| `/apie` | visi | Apie restoraną |
| `/prisijungti`, `/registracija` | svečias | Prisijungimas (su demo paskyrų mygtukais), registracija |
| `/mano-uzsakymai` | `CLIENT` | Aktyvūs užsakymai su eigos juosta (atsinaujina kas 15 s), istorija, atšaukimas |
| `/admin` | `WAITER`, `ADMIN` | **Staliukai** (salės planas / sąrašas, staliukų tempimas – tik admin, staliuko užsakymai, užsakymo įvedimas, QR kodas), užsakymai (filtrai, būsenos); administratoriui – ir vietos pasirinkimas, meniu, vietos informacija, staliukų / vietų kūrimas ir trynimas |

![Vietos pasirinkimas](docs/screenshots/pick-location.png)

| Meniu nuskenavus QR kodą | Krepšelis – staliukas iš QR kodo |
|---|---|
| ![QR meniu](docs/screenshots/qr-menu.png) | ![QR krepšelis](docs/screenshots/qr-cart.png) |
| **Padavėjo salės planas** | **Administratorius tempia staliukus** |
| ![Salės planas](docs/screenshots/floor-plan.png) | ![Išdėstymo redagavimas](docs/screenshots/floor-plan-edit.png) |
| **Staliuko užsakymai ir QR kodas** | |
| ![Staliukas](docs/screenshots/table-dialog.png) | |
| **Padavėjas įveda užsakymą** | **Mobilus vaizdas ir hamburger meniu** |
| ![Užsakymo įvedimas](docs/screenshots/staff-order-form.png) | ![Mobile](docs/screenshots/mobile-nav.png) |

### Kaip įgyvendinti reikalavimai

| Reikalavimas | Įgyvendinimas |
|---|---|
| Wireframe'ai | `docs/wireframes/*.svg` – 7 langai, desktop + mobile |
| Responsive (≥ 1 breakpoint) | Pagrindinis lūžis `md` = **768 px** (meniu, tinklelis), papildomai `sm` 640 px ir `lg` 1024 px (krepšelio kortelė → apatinė juosta) |
| Paveikslėlių prisitaikymas | `img { max-width: 100%; height: auto }` (`src/index.css`); hero ir patiekalų iliustracijos mažėja kartu su konteineriu |
| Skirtingos Header / Content / Footer sritys | Header – „sticky“ tamsaus medžio juosta su raudonu apatiniu kraštu, didžiosiomis raidėmis nuorodos; Content – popieriaus spalvos fonas, kortelės; Footer – 12 stulpelių tinklelis su vietų sąrašu ir kontaktais, raudonas viršutinis kraštas |
| Įvedimo sąsaja, skirtingi input tipai | `email`, `password` (su rodymo mygtuku), `text`, `number`, `tel`, `textarea`, `select`, `checkbox`, `radio` (užsakymo tipas) – formos: užsakymas, registracija, prisijungimas, patiekalas, vieta |
| Transitions / animacijos | Puslapio elementų `fade-up`, modalų ir šoninio skydelio įslydimas, hamburger meniu išsiskleidimas, krepšelio skaičiaus „bump“, užsakymo eigos juostos pildymas, hover / focus perėjimai, toast pranešimai; gerbiamas `prefers-reduced-motion` |
| Responsive meniu | ≥ 768 px – horizontalūs punktai; < 768 px – hamburger su animuotu išskleidimu (`aria-expanded`) |
| Vektorinės ikonos | [Lucide](https://lucide.dev) SVG ikonos; logotipas ir iliustracijos – SVG |
| Kitoks šriftas | Google Fonts: *Alegreya* (antraštės), *Alegreya Sans* (tekstas) |
| Modalinis langas | Vietos pasirinkimas, staliuko užsakymai su QR kodu, padavėjo užsakymo įvedimas, patiekalo informacija ir kiekis, užsakymo patvirtinimas (nr., būsena, sudėtis, suma), krepšelio iš kitos vietos pakeitimas, užsakymo atšaukimas, patiekalo / vietos kūrimas ir redagavimas, trynimo patvirtinimai. Native `<dialog>` – fokusas, `Esc` |
| Spalvos | Šilta paletė: popierius `#f1e9d8`, tamsus medis `#2a1f17`, burokėlių raudona `#8a2a1c`, alyvuogė `#4f5a2e` |
| Tinklelis | Visi puslapiai – vienas konteineris (`max-w-6xl`, 16/24 px paraštės), 12 stulpelių tinklelis, vienoda tarpų skalė |
| Matomumas ir pasiekiamumas | Semantinės žymos, `label` ↔ `input` susiejimas, `aria-*` klaidoms, „Pereiti prie turinio“ nuoroda, matomas `focus` žiedas, kontrastas ≥ WCAG AA |
| Aiškios formos | Vienodas laukų išdėstymas (`Field`): etiketė, privalomumo žymė `*`, užuomina, serverio validacijos klaida po lauku |

## OpenAPI specifikacija

- Failas: [`src/main/resources/static/api-spec.yaml`](src/main/resources/static/api-spec.yaml)
- Swagger UI (paleidus programą): <http://localhost:8080/swagger-ui.html> – prisijungus per `POST /auth/login`,
  `accessToken` įklijuoti paspaudus **Authorize**.

## Paleidimas

### A. Docker (API + PostgreSQL)

```bash
docker compose up --build
```

### B. Lokaliai su PostgreSQL Docker konteineryje

```bash
docker compose up -d db
./mvnw spring-boot:run
```

### C. Be Docker (H2 atmintyje, greitam bandymui)

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=h2
```

Aplinkos kintamieji:

| Kintamasis | Numatyta | Paskirtis |
|---|---|---|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | `localhost:5432/restoranas` | DB prisijungimas |
| `PORT` | `8080` | Serverio prievadas |
| `JWT_SECRET` | kūrimo raktas | JWT pasirašymo raktas (≥ 32 simboliai) – **produkcijoje būtina pakeisti** |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL` | `15m` / `7d` | Žetonų galiojimas |

Paleidus tuščią DB automatiškai užpildoma demonstraciniais duomenimis: tinklas „Smuklė“ su 5 vietomis (Kaunas – Senamiestis, Kaunas – Laisvės al., Klaipėda, Vilnius, Šiauliai), 26 meniu punktai, 35 staliukai, 14 užsakymų
ir 9 demonstracinės paskyros (išjungti: `--app.seed=false`). Norint pradėti iš naujo su PostgreSQL: `docker compose down -v`.

## Diegimas debesyje

Produkcinė konfigūracija – [`docker-compose.prod.yml`](docker-compose.prod.yml): `db` (PostgreSQL) → `api` (Spring Boot,
pasiekiamas tik `127.0.0.1:8080`). Serveryje jau veikiantis Caddy aptarnauja sukompiliuotą React programą ir `/api`
peradresuoja į API – svetainės blokas [`deploy/Caddyfile`](deploy/Caddyfile).

```bash
# 1. Serveryje jau veikia Caddy (80 / 443). Įdiegti Docker, jei jo nėra
curl -fsSL https://get.docker.com | sh && sudo usermod -aG docker $USER && newgrp docker
# 2. Kodas ir konfigūracija
git clone https://github.com/kvietelaitis/Restorano-Valdymo-Sistema.git && cd Restorano-Valdymo-Sistema
cp .env.example .env            # POSTGRES_PASSWORD, JWT_SECRET (openssl rand -base64 48), API_PORT
# 3. API + DB (API klausosi tik 127.0.0.1:8080)
docker compose -f docker-compose.prod.yml up -d --build
# 4. React programa: sukompiliuoti (Node nereikia – naudojamas konteineris) ir nukopijuoti Caddy'ui
docker run --rm -v "$PWD/frontend":/app -w /app node:22-alpine sh -c "npm ci && npm run build"
sudo mkdir -p /var/www/smukle && sudo rsync -a --delete frontend/dist/ /var/www/smukle/
# 5. Caddy: įtraukti deploy/Caddyfile svetainės bloką (pakeisti domeną) ir perkrauti
sudo systemctl reload caddy
```

Atnaujinimas: `git pull`, tada 3 ir 4 žingsniai (Caddy perkrauti nereikia).

## Demonstracija (Postman)

Kolekcija: [`postman/restoranas.postman_collection.json`](postman/restoranas.postman_collection.json) (ta pati kolekcija
Postman sinchronizuojamu formatu – `postman/collections/`) – importuoti į Postman ir paleisti **Run collection** iš eilės:

0. **Autentifikacija** – registracija, prisijungimas (admin, klientas ir padavėjas, žetonai išsaugomi kolekcijos kintamuosiuose),
   patikrinama, kad rolė yra žetono viduje, `/auth/me`, refresh rotacija.
1. **API metodai** – visi metodai iš eilės: sukuria restoraną → meniu punktą → staliuką → užsakymą, juos skaito, atnaujina ir ištrina (201, 200, 204).
2. **Kliento užsakymai** – klientas pateikia, mato tik savo, redaguoja ir atšaukia užsakymą; svetimas užsakymas → 403.
3. **Staliukai, QR ir padavėjai** – padavėjas mato savo vietos staliukus ir visus užsakymus, įveda užsakymą (`STAFF`),
   keičia būseną ir staliuką; svečias nuskaito QR ir užsako (`QR`); kitos vietos duomenys → 403, blogas QR → 404 / 422,
   neegzistuojantis staliukas → 422, pasikartojantis numeris → 409; salės plano išsaugojimas (padavėjui → 403,
   svetimas staliukas / padėtis už plano ribų / bloga kryptis → 422).
4. **Autorizacijos klaidos** – 401 (be žetono, suklastotas žetonas, blogas slaptažodis, refresh po logout), 403, 409.
5. **Klaidų scenarijai** – 404, 400, 415, 422 atvejai.

Kiekviena užklausa turi testus (atsako kodas, `Content-Type`, turinys). Kolekciją galima kartoti daug kartų – ji pati sutvarko savo duomenis.

Iš komandinės eilutės (reikia Node.js):

```bash
./demo.sh
```

Klaidų scenarijai remiasi demonstraciniais duomenimis (pvz. užsakymas #1 yra `PREPARING`, meniu punktas #4 – neprieinamas, #7 priklauso kitam restoranui).
