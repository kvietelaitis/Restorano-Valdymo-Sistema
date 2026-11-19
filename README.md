# Restorano užsakymų sistema – REST API

T120B165 Saityno taikomųjų programų projektavimas, 1–2 laboratoriniai darbai
(REST API + autentifikacija ir autorizacija su JWT).

Sistema skirta restoranų tinklui: kiekvienas `Restaurant` įrašas yra atskira tinklo vieta (filialas) su savo
adresu, darbo laiku, meniu (kainos ir prieinamumas gali skirtis) ir užsakymais.

**Technologijos:** Java 21 · Spring Boot 3.5 · Spring Data JPA · Spring Security (OAuth2 Resource Server, JWT) · PostgreSQL 17 · OpenAPI 3 (Swagger UI)

## Duomenų modelis

```
Restaurant 1 ──── * MenuItem
     1
     └──── * Order 1 ──── * OrderItem  (menuItemId, pavadinimas ir kaina nukopijuojami užsakymo metu)
               *
               └──── 0..1 User (customer; null – svečio užsakymas)   User 1 ──── * RefreshToken
```

| Resursas | Laukai |
|---|---|
| **Restaurant** | `id`, `name`*, `description`, `address`*, `phone`, `email`, `openingHours` |
| **MenuItem** | `id`, `restaurantId`, `name`*, `description`, `price`*, `category`* (`APPETIZER`, `SOUP`, `SALAD`, `MAIN`, `DESSERT`, `DRINK`), `available` |
| **User** | `id`, `email`*, `name`*, `role` (`CLIENT`, `ADMIN`), `createdAt` (slaptažodis saugomas BCrypt maiša) |
| **Order** | `id`, `restaurantId`, `customerId`, `tableNumber`, `customerName`, `note`, `status` (`PENDING` → `ACCEPTED` → `PREPARING` → `READY` → `SERVED` / `CANCELLED`), `items`*, `total`, `createdAt`, `updatedAt` |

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

| Veiksmas | Svečias | `CLIENT` | `ADMIN` |
|---|:-:|:-:|:-:|
| Peržiūrėti restoranus ir meniu (GET) | ✅ | ✅ | ✅ |
| Kurti / keisti / trinti restoranus ir meniu punktus | 401 | 403 | ✅ |
| Pateikti užsakymą (POST) | ✅ | ✅ (susiejamas su paskyra) | ✅ |
| Matyti užsakymų sąrašą / užsakymą / jo punktus | 401 | tik savo (svetimas → 403) | visi |
| Keisti užsakymą (PUT) | 401 | tik savo, kol `PENDING`; būsena tik → `CANCELLED` | ✅ |
| Ištrinti užsakymą | 401 | 403 | ✅ |

Rolių taisyklės aprašytos `SecurityConfig`, savininko taisyklės (klientas mato tik savo užsakymus) – `OrderService`.

### Demonstracinės paskyros

| El. paštas | Slaptažodis | Rolė |
|---|---|---|
| `admin@smukle.lt` | `Admin123!` | `ADMIN` |
| `jonas@pastas.lt` | `Jonas123!` | `CLIENT` (užsakymas #1) |
| `ona@pastas.lt` | `Ona12345!` | `CLIENT` (užsakymas #3) |
| `ruta@pastas.lt` | `Ruta1234!` | `CLIENT` (užsakymas #7) |

### Klaidų kodai

| Kodas | Kada |
|---|---|
| **400** | Neteisingas JSON, netinkamas reikšmės tipas (pvz. `"price": "brangu"`), nežinoma enum reikšmė, nežinomas laukas, blogas kelio parametras (`/restaurants/abc`) |
| **401** | Nėra žetono, jis neteisingas, suklastotas ar pasibaigęs; neteisingas el. paštas / slaptažodis; netinkamas `refreshToken` (antraštė `WWW-Authenticate: Bearer`) |
| **403** | Rolė neturi teisės (pvz. `CLIENT` kuria restoraną) arba užsakymas priklauso kitam naudotojui |
| **404** | Resursas nerastas arba nepriklauso nurodytam restoranui (pvz. `/restaurants/2/orders/1`) |
| **409** | Registruojantis – el. paštas jau užimtas |
| **415** | `Content-Type` ne `application/json` |
| **422** | JSON teisingas, bet reikšmės neteisingos: tuščias privalomas laukas, neigiama kaina, tuščias užsakymas, meniu punktas iš kito restorano ar neprieinamas, bandoma keisti ne `PENDING` užsakymo sudėtį, keisti `SERVED`/`CANCELLED` užsakymo būseną |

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

## OpenAPI specifikacija

- Failas: [`src/main/resources/static/openapi.yaml`](src/main/resources/static/openapi.yaml)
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

Paleidus tuščią DB automatiškai užpildoma demonstraciniais duomenimis: tinklas „Smuklė“ su 3 vietomis (Kaunas – Senamiestis, Kaunas – Laisvės al., Klaipėda), 15 meniu punktų, 7 užsakymai
ir 4 demonstracinės paskyros (išjungti: `--app.seed=false`). Norint pradėti iš naujo su PostgreSQL: `docker compose down -v`.

## Demonstracija (Postman)

Kolekcija: [`postman/restoranas.postman_collection.json`](postman/restoranas.postman_collection.json) (ta pati kolekcija
Postman sinchronizuojamu formatu – `postman/collections/`) – importuoti į Postman ir paleisti **Run collection** iš eilės:

0. **Autentifikacija** – registracija, prisijungimas (admin ir klientas, žetonai išsaugomi kolekcijos kintamuosiuose),
   patikrinama, kad rolė yra žetono viduje, `/auth/me`, refresh rotacija.
1. **API metodai** – visi metodai iš eilės: sukuria restoraną → meniu punktą → užsakymą, juos skaito, atnaujina ir ištrina (201, 200, 204).
2. **Kliento užsakymai** – klientas pateikia, mato tik savo, redaguoja ir atšaukia užsakymą; svetimas užsakymas → 403.
3. **Autorizacijos klaidos** – 401 (be žetono, suklastotas žetonas, blogas slaptažodis, refresh po logout), 403, 409.
4. **Klaidų scenarijai** – 404, 400, 415, 422 atvejai.

Kiekviena užklausa turi testus (atsako kodas, `Content-Type`, turinys). Kolekciją galima kartoti daug kartų – ji pati sutvarko savo duomenis.

Iš komandinės eilutės (reikia Node.js):

```bash
./demo.sh
```

Klaidų scenarijai remiasi demonstraciniais duomenimis (pvz. užsakymas #1 yra `PREPARING`, meniu punktas #4 – neprieinamas, #7 priklauso kitam restoranui).
