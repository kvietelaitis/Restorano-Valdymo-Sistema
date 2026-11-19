# Restorano užsakymų sistema – REST API

T120B165 Saityno taikomųjų programų projektavimas, 1 laboratorinis darbas.

Sistema skirta restoranų tinklui: kiekvienas `Restaurant` įrašas yra atskira tinklo vieta (filialas) su savo
adresu, darbo laiku, meniu (kainos ir prieinamumas gali skirtis) ir užsakymais.

**Technologijos:** Java 21 · Spring Boot 3.5 · Spring Data JPA · PostgreSQL 17 · OpenAPI 3 (Swagger UI)

## Duomenų modelis

```
Restaurant 1 ──── * MenuItem
     1
     └──── * Order 1 ──── * OrderItem  (menuItemId, pavadinimas ir kaina nukopijuojami užsakymo metu)
```

| Resursas | Laukai |
|---|---|
| **Restaurant** | `id`, `name`*, `description`, `address`*, `phone`, `email`, `openingHours` |
| **MenuItem** | `id`, `restaurantId`, `name`*, `description`, `price`*, `category`* (`APPETIZER`, `SOUP`, `SALAD`, `MAIN`, `DESSERT`, `DRINK`), `available` |
| **Order** | `id`, `restaurantId`, `tableNumber`, `customerName`, `note`, `status` (`PENDING` → `ACCEPTED` → `PREPARING` → `READY` → `SERVED` / `CANCELLED`), `items`*, `total`, `createdAt`, `updatedAt` |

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

### Klaidų kodai

| Kodas | Kada |
|---|---|
| **400** | Neteisingas JSON, netinkamas reikšmės tipas (pvz. `"price": "brangu"`), nežinoma enum reikšmė, nežinomas laukas, blogas kelio parametras (`/restaurants/abc`) |
| **404** | Resursas nerastas arba nepriklauso nurodytam restoranui (pvz. `/restaurants/2/orders/1`) |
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
- Swagger UI (paleidus programą): <http://localhost:8080/swagger-ui.html>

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

DB prisijungimą galima keisti aplinkos kintamaisiais `DB_URL`, `DB_USER`, `DB_PASSWORD`, prievadą – `PORT`.

Paleidus tuščią DB automatiškai užpildoma demonstraciniais duomenimis: tinklas „Smuklė“ su 3 vietomis (Kaunas – Senamiestis, Kaunas – Laisvės al., Klaipėda), 15 meniu punktų, 7 užsakymai
(išjungti: `--app.seed=false`). Norint pradėti iš naujo su PostgreSQL: `docker compose down -v`.

## Demonstracija (Postman)

Kolekcija: [`postman/restoranas.postman_collection.json`](postman/restoranas.postman_collection.json) – importuoti į Postman ir
paleisti **Run collection**. Kolekcija turi du aplankus:

1. **API metodai** – visi metodai iš eilės: sukuria restoraną → meniu punktą → užsakymą, juos skaito, atnaujina ir ištrina (201, 200, 204).
2. **Klaidų scenarijai** – 404, 400, 415, 422 atvejai.

Kiekviena užklausa turi testus (atsako kodas, `Content-Type`, turinys). Kolekciją galima kartoti daug kartų – ji pati sutvarko savo duomenis.

Iš komandinės eilutės (reikia Node.js):

```bash
./demo.sh
```

Klaidų scenarijai remiasi demonstraciniais duomenimis (pvz. užsakymas #1 yra `PREPARING`, meniu punktas #4 – neprieinamas, #7 priklauso kitam restoranui).
