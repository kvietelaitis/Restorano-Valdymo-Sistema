# 2. Sistemos architektūra

## 2.1. Diegimo diagrama (UML)

![UML diegimo diagrama](../diagrams/deployment.svg)

Visa sistema veikia viename debesų serveryje: API ir DB – Docker konteineriai
([`docker-compose.prod.yml`](../../docker-compose.prod.yml)), o serveryje jau veikiantis Caddy – vienintelis
pasiekiamas iš interneto.

| Komponentas | Kas tai | Ryšiai |
|---|---|---|
| Caddy (serveryje, ne Docker) | Svetainės blokas [`deploy/Caddyfile`](../../deploy/Caddyfile), sukompiliuota React programa `/var/www/smukle` | Klausosi 80 / 443, automatiškai gauna Let's Encrypt sertifikatą. `/api/*`, Swagger → `127.0.0.1:8080`, visa kita – SPA failai (`try_files … /index.html`) |
| `api` konteineris | Spring Boot REST API (`restoranas.jar`, [`Dockerfile`](../../Dockerfile)) | Prievadas atidarytas tik `127.0.0.1:8080` (ne internetui). Jungiasi prie `db` per JDBC |
| `db` konteineris | PostgreSQL 17, duomenys tome `pgdata` | Pasiekiamas tik Docker tinkle |

Naršyklė ir API kalbasi tuo pačiu adresu (`/api` – tas pats domenas), todėl CORS nereikia. Kuriant Caddy vaidmenį
atlieka Vite (`frontend/vite.config.js` – `/api` peradresuojama į `localhost:8080`).

## 2.2. Duomenų modelis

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
| **DiningTable** | `id`, `restaurantId`, `number`* (unikalus vietoje), `seats`*, `zone`, `posX` / `posY` (centras salės plane, ‰), `shape` (`ROUND` / `SQUARE` / `RECT`), `rotation` (0 / 90), `qrToken` |
| **Order** | `id`, `restaurantId`, `customerId`, `tableId`, `tableNumber`, `source` (`QR` / `STAFF` / `ONLINE`), `createdByName`, `customerName`, `note`, `status`, `items`*, `total`, `createdAt`, `updatedAt` |
| **OrderItem** | `id`, `menuItemId`, `name`, `unitPrice`, `quantity`*, `lineTotal` |
| **User** | `id`, `email`*, `name`*, `role` (`CLIENT` / `WAITER` / `ADMIN`), `restaurantId` (padavėjo darbo vieta), `createdAt`; slaptažodis saugomas BCrypt maiša |
| **RefreshToken** | `userId`, `tokenHash` (SHA-256), `expiresAt`, `revoked` |

\* – privalomas laukas. Schema – Flyway migracija [`V1__init.sql`](../../src/main/resources/db/migration/V1__init.sql)
(Hibernate tik tikrina, ar esybės atitinka schemą).

**Užsakymo būsenos:** `PENDING` → `ACCEPTED` → `PREPARING` → `READY` → `SERVED`; bet kada iki galutinės – `CANCELLED`.
`SERVED` ir `CANCELLED` – galutinės, jų keisti nebegalima.

## 2.3. Serverio struktūra

Kodas – `src/main/java/lt/ktu/restoranas/`, suskirstytas pagal sritis. Kiekvienoje srityje tie patys sluoksniai:

```
Controller (REST, @Valid DTO)  →  Service (verslo ir teisių taisyklės, @Transactional)  →  Repository (Spring Data JPA)  →  Entity
```

| Paketas | Paskirtis |
|---|---|
| `restaurant/`, `menu/`, `table/`, `order/` | Resursai: esybė, repozitorija, servisas, valdiklis, DTO |
| `auth/`, `user/` | Registracija, prisijungimas, `refreshToken`, naudotojai ir rolės |
| `security/` | `SecurityConfig` (rolių taisyklės pagal kelią ir metodą), `TokenService` (JWT išdavimas), `AuthUser` (kas kviečia) |
| `common/` | Išimtys ir `GlobalExceptionHandler` – vienodas klaidos formatas visiems atsakymams |
| `config/DataSeeder` | Pradiniai demonstraciniai duomenys tuščiai DB |

## 2.4. Naudotojo sąsajos struktūra

Kodas – `frontend/src/`.

| Katalogas | Paskirtis |
|---|---|
| `pages/` | Langai (maršrutai `App.jsx`): `Home`, `RestaurantMenu`, `QrEntry`, `Auth`, `MyOrders`, `Admin`, `About`, `NotFound`; `staff/` – salės planas (`FloorPlan`) ir staliukų skydelis (`TablesPanel`) |
| `components/` | `Header`, `Footer`, `Layout`, `CartSheet`, `LocationDialog`, `StaffOrderCard`, `OrderProgress`, `QrCodeImage`; `ui/` – mygtukai, modalai, formų laukai |
| `lib/api.js` | Vienintelė vieta, kuri kalba su API: prideda `Authorization`, gavus 401 vieną kartą atnaujina žetonus ir pakartoja užklausą, sinchronizuoja sesiją tarp naršyklės skirtukų |
| `lib/` (kiti) | Būsena per React Context: `auth` (naudotojas), `location` (pasirinkta vieta, QR staliukas), `cart` (krepšelis), `toast` (pranešimai) |

## 2.5. Užklausos kelias (pavyzdys: užsakymas per QR kodą)

1. Telefonas atidaro `/qr/{token}` → `GET /api/qr/{token}` grąžina vietą ir staliuką; jie įsimenami.
2. Svečias susideda krepšelį ir spaudžia „Pateikti užsakymą“ → `POST /api/restaurants/1/orders` su `qrToken`.
3. Caddy perduoda užklausą API. `SecurityConfig` leidžia `POST` visiems; `OrderService` patikrina, kad QR kodas
   priklauso šiai vietai, nustato `source = QR`, priskiria staliuką, nukopijuoja kainas, išsaugo `PENDING`.
4. Padavėjo salės plane staliukas nusidažo „Naujas užsakymas“; padavėjas keičia būseną (`PUT`).

---
← [1. Uždavinio aprašymas](1-Uzdavinio-aprasymas.md) · [3. Naudotojo sąsaja](3-Naudotojo-sasaja.md) →
