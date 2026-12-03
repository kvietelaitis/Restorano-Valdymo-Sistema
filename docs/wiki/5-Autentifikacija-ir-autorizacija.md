# 5. Autentifikacija ir autorizacija

Naudojami **JWT** žetonai (Spring Security OAuth2 Resource Server, Nimbus JOSE + JWT, HS256 parašas).
Serveris nesaugo sesijų (`STATELESS`). Metodai – [API – Autentifikacija](API-Autentifikacija.md).

## Žetonai

| Žetonas | Kas tai | Galioja | Kur saugomas |
|---|---|---|---|
| `accessToken` | JWT, siunčiamas `Authorization: Bearer …` antraštėje | 15 min. (`JWT_ACCESS_TTL`) | Niekur serveryje – tikrinamas parašas |
| `refreshToken` | Atsitiktinė 256 bitų reikšmė | 7 d. (`JWT_REFRESH_TTL`) | DB saugoma tik jo SHA-256 maiša |

**Naudotojo rolė saugoma žetono viduje** (`role`), `sub` – naudotojo id, padavėjo darbo vieta – `restaurantId`:

```json
{ "iss": "restoranas-api", "sub": "5", "role": "WAITER", "restaurantId": 1,
  "email": "egle@smukle.lt", "name": "Eglė", "iat": 1795079240, "exp": 1795080140, "jti": "ecdb8ea3-…" }
```

Serveris tikrina parašą, galiojimą (`exp`), išdavėją (`iss`) ir ar `role` yra žinoma rolė. Iš `role` sudaroma
Spring Security teisė `ROLE_CLIENT` / `ROLE_WAITER` / `ROLE_ADMIN` (`SecurityConfig.jwtAuthenticationConverter`).

**Rotacija:** kiekvienas `POST /auth/refresh` anuliuoja panaudotą `refreshToken` ir išduoda naują porą; pakartotinai
panaudotas senas žetonas → 401. `POST /auth/logout` anuliuoja `refreshToken`.

**Naudotojo sąsajoje** (`frontend/src/lib/api.js`): žetonai laikomi `localStorage`; gavus 401 žetonai vieną kartą
atnaujinami ir užklausa pakartojama; lygiagrečios užklausos dalijasi vienu atnaujinimu; kitame naršyklės skirtuke
atnaujinti žetonai perimami per `storage` įvykį.

## Rolės ir teisės

| Veiksmas | Svečias | `CLIENT` | `WAITER` (savo vietoje) | `ADMIN` |
|---|:-:|:-:|:-:|:-:|
| Peržiūrėti restoranus ir meniu (GET) | ✅ | ✅ | ✅ | ✅ |
| Kurti / keisti / trinti restoranus ir meniu punktus | 401 | 403 | 403 | ✅ |
| Matyti staliukus ir jų užsakymus | 401 | 403 | ✅ (kita vieta → 403) | ✅ |
| Kurti / keisti / trinti staliukus, saugoti salės planą | 401 | 403 | 403 | ✅ |
| Pateikti užsakymą (POST) | ✅ (`ONLINE` / `QR`) | ✅ (susiejamas su paskyra) | ✅ (`STAFF`) | ✅ (`STAFF`) |
| Matyti užsakymų sąrašą / užsakymą / jo punktus | 401 | tik savo (svetimas → 403) | visi savo vietos | visi |
| Keisti užsakymą (PUT) | 401 | tik savo, kol `PENDING`; būsena tik → `CANCELLED` | ✅ (būsena, staliukas) | ✅ |
| Ištrinti užsakymą | 401 | 403 | 403 | ✅ |

Taisyklės įgyvendintos dviem lygiais:

1. **Rolės pagal kelią ir HTTP metodą** – [`SecurityConfig`](../../src/main/java/lt/ktu/restoranas/security/SecurityConfig.java)
   (pvz. `DELETE /restaurants/*/orders/**` → tik `ADMIN`).
2. **Savininko ir darbo vietos taisyklės** – servisuose: [`OrderService`](../../src/main/java/lt/ktu/restoranas/order/OrderService.java)
   (klientas – tik savo užsakymai, atšaukti – tik kol `PENDING`), [`TableService`](../../src/main/java/lt/ktu/restoranas/table/TableService.java)
   (padavėjas – tik savo vietos staliukai). Kviečiantysis aprašomas `AuthUser` (`isStaffOf(restaurantId)`).

Naudotojo sąsaja papildomai slepia jam nepasiekiamus langus ir mygtukus, bet tikrosios taisyklės – serveryje.

## Demonstracinės paskyros

| El. paštas | Slaptažodis | Rolė |
|---|---|---|
| `admin@smukle.lt` | `Admin123!` | `ADMIN` |
| `jonas@pastas.lt` | `Jonas123!` | `CLIENT` |
| `ona@pastas.lt` | `Ona12345!` | `CLIENT` |
| `ruta@pastas.lt` | `Ruta1234!` | `CLIENT` |
| `egle@smukle.lt` | `Padavejas1!` | `WAITER` – Smuklė Senamiestis |
| `mantas@smukle.lt` | `Padavejas1!` | `WAITER` – Smuklė Laisvės alėja |
| `lina@smukle.lt` | `Padavejas1!` | `WAITER` – Smuklė Klaipėda |
| `tadas@smukle.lt` | `Padavejas1!` | `WAITER` – Smuklė Vilnius |
| `greta@smukle.lt` | `Padavejas1!` | `WAITER` – Smuklė Šiauliai |

---
← [4. API specifikacija](4-API-specifikacija.md) · [6. Diegimas](6-Diegimas.md) →
