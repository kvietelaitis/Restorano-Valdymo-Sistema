# 4. API specifikacija

- **OpenAPI 3 specifikacija:** [`src/main/resources/static/api-spec.yaml`](../../src/main/resources/static/api-spec.yaml)
- **Swagger UI** (paleidus programą): `http://localhost:8080/swagger-ui.html`; prisijungus per `POST /auth/login`,
  `accessToken` įklijuojamas paspaudus **Authorize**.
- **Bazinis adresas:** `http://localhost:8080/api` (produkcijoje – `https://<adresas>/api`).
- Visi užklausų ir atsakymų kūnai – `application/json`. `POST` grąžina `201` ir `Location` antraštę, `DELETE` – `204`.
- Saugomiems metodams siunčiama antraštė `Authorization: Bearer <accessToken>` (žr. [5. Autentifikacija ir autorizacija](5-Autentifikacija-ir-autorizacija.md)).

Kiekvieno metodo aprašymas, galimi atsako kodai ir užklausų / atsakymų pavyzdžiai – resursų puslapiuose.
Pavyzdžiai gauti iškvietus veikiantį API su demonstraciniais duomenimis (ilgi sąrašai sutrumpinti – „… dar N“,
žetonai – „…“).

## Metodų sąrašas

| Metodas | Kelias | Aprašymas | Teisės |
|---|---|---|---|
| **[Autentifikacija](API-Autentifikacija.md)** | | | |
| POST | [`/auth/register`](API-Autentifikacija.md#register) | Registracija (`CLIENT`) | visi |
| POST | [`/auth/login`](API-Autentifikacija.md#login) | Prisijungimas → žetonai | visi |
| POST | [`/auth/refresh`](API-Autentifikacija.md#refresh) | Nauja žetonų pora (rotacija) | visi |
| POST | [`/auth/logout`](API-Autentifikacija.md#logout) | Atsijungimas | visi |
| GET | [`/auth/me`](API-Autentifikacija.md#me) | Prisijungęs naudotojas | prisijungę |
| **[Restoranai](API-Restoranai.md)** | | | |
| GET | [`/restaurants`](API-Restoranai.md#list) | Visos tinklo vietos | visi |
| GET | [`/restaurants/{restaurantId}`](API-Restoranai.md#get) | Vieta | visi |
| POST | [`/restaurants`](API-Restoranai.md#create) | Pridėti vietą | `ADMIN` |
| PUT | [`/restaurants/{restaurantId}`](API-Restoranai.md#update) | Atnaujinti vietą | `ADMIN` |
| DELETE | [`/restaurants/{restaurantId}`](API-Restoranai.md#delete) | Ištrinti vietą | `ADMIN` |
| **[Meniu](API-Meniu.md)** | | | |
| GET | [`/restaurants/{restaurantId}/menu-items`](API-Meniu.md#list) | Visi vietos meniu punktai (`?category=`) | visi |
| GET | [`/restaurants/{restaurantId}/menu-items/{menuItemId}`](API-Meniu.md#get) | Meniu punktas | visi |
| POST | [`/restaurants/{restaurantId}/menu-items`](API-Meniu.md#create) | Pridėti patiekalą | `ADMIN` |
| PUT | [`/restaurants/{restaurantId}/menu-items/{menuItemId}`](API-Meniu.md#update) | Atnaujinti / pažymėti neprieinamu | `ADMIN` |
| DELETE | [`/restaurants/{restaurantId}/menu-items/{menuItemId}`](API-Meniu.md#delete) | Pašalinti patiekalą | `ADMIN` |
| **[Staliukai ir QR](API-Staliukai.md)** | | | |
| GET | [`/restaurants/{restaurantId}/tables`](API-Staliukai.md#list) | Visi vietos staliukai | `WAITER`*, `ADMIN` |
| GET | [`/restaurants/{restaurantId}/tables/{tableId}`](API-Staliukai.md#get) | Staliukas | `WAITER`*, `ADMIN` |
| POST | [`/restaurants/{restaurantId}/tables`](API-Staliukai.md#create) | Pridėti staliuką (sugeneruojamas QR) | `ADMIN` |
| PUT | [`/restaurants/{restaurantId}/tables/{tableId}`](API-Staliukai.md#update) | Atnaujinti staliuką | `ADMIN` |
| DELETE | [`/restaurants/{restaurantId}/tables/{tableId}`](API-Staliukai.md#delete) | Ištrinti staliuką | `ADMIN` |
| PUT | [`/restaurants/{restaurantId}/tables/layout`](API-Staliukai.md#layout) | Išsaugoti salės planą (atominė operacija) | `ADMIN` |
| GET | [`/restaurants/{restaurantId}/tables/{tableId}/orders`](API-Staliukai.md#table-orders) | Visi staliuko užsakymai | `WAITER`*, `ADMIN` |
| GET | [`/qr/{token}`](API-Staliukai.md#qr) | QR kodas → vieta ir staliukas | visi |
| **[Užsakymai](API-Uzsakymai.md)** | | | |
| GET | [`/restaurants/{restaurantId}/orders`](API-Uzsakymai.md#list) | Vietos užsakymai (`?status=`) | `CLIENT`**, `WAITER`*, `ADMIN` |
| GET | [`/restaurants/{restaurantId}/orders/{orderId}`](API-Uzsakymai.md#get) | Užsakymas | `CLIENT`**, `WAITER`*, `ADMIN` |
| POST | [`/restaurants/{restaurantId}/orders`](API-Uzsakymai.md#create) | Pateikti užsakymą | visi |
| PUT | [`/restaurants/{restaurantId}/orders/{orderId}`](API-Uzsakymai.md#update) | Keisti būseną, staliuką, pastabą, sudėtį | `CLIENT`**, `WAITER`*, `ADMIN` |
| DELETE | [`/restaurants/{restaurantId}/orders/{orderId}`](API-Uzsakymai.md#delete) | Ištrinti užsakymą | `ADMIN` |
| GET | [`/restaurants/{restaurantId}/orders/{orderId}/items`](API-Uzsakymai.md#items) | Visi užsakymo punktai | `CLIENT`**, `WAITER`*, `ADMIN` |

\* – tik savo darbo vietos · \** – tik savo užsakymai

**Hierarchiniai metodai:** restorano meniu punktai, restorano užsakymai, staliuko užsakymai, užsakymo punktai.

## Atsako kodai

| Kodas | Kada |
|---|---|
| **200** OK | Sėkmingas `GET` / `PUT` |
| **201** Created | Sukurtas resursas (`POST`), `Location` antraštė |
| **204** No Content | Sėkmingas `DELETE`, `logout` |
| **400** Bad Request | Neteisingas JSON, netinkamas reikšmės tipas (`"price": "brangu"`), nežinoma enum reikšmė, nežinomas laukas, blogas kelio parametras (`/restaurants/abc`) |
| **401** Unauthorized | Nėra žetono, jis neteisingas, suklastotas ar pasibaigęs; blogas el. paštas / slaptažodis; netinkamas `refreshToken` (antraštė `WWW-Authenticate: Bearer`) |
| **403** Forbidden | Rolė neturi teisės (pvz. `CLIENT` kuria restoraną), užsakymas priklauso kitam naudotojui, padavėjas kreipiasi į kitą vietą |
| **404** Not Found | Resursas nerastas arba nepriklauso nurodytam restoranui (pvz. `/restaurants/2/orders/1`) |
| **409** Conflict | El. paštas jau užregistruotas; staliukas tokiu numeriu toje vietoje jau yra |
| **415** Unsupported Media Type | `Content-Type` ne `application/json` |
| **422** Unprocessable Entity | JSON teisingas, bet reikšmės ne: tuščias privalomas laukas, neigiama kaina, tuščias užsakymas, kito restorano ar neprieinamas patiekalas, keičiama ne `PENDING` užsakymo sudėtis ar galutinė būsena, neegzistuojantis staliukas, kitos vietos QR kodas |

## Klaidos formatas

Visos klaidos (taip pat 401 / 403 iš Spring Security) grąžinamos vienodu formatu; `errors` – tik validacijos klaidoms:

```json
{
  "timestamp": "2026-12-03T19:26:41.341155+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants",
  "errors": [{ "field": "name", "message": "must not be blank" }]
}
```

---
← [3. Naudotojo sąsaja](3-Naudotojo-sasaja.md) · [5. Autentifikacija ir autorizacija](5-Autentifikacija-ir-autorizacija.md) →
