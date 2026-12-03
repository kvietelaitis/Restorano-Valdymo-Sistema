<a id="top"></a>

# API – Autentifikacija

Registracija, prisijungimas ir žetonų valdymas. Žetonų veikimas aprašytas [Autentifikacija ir autorizacija](5-Autentifikacija-ir-autorizacija.md).

| Metodas | Kelias | Kas gali |
|---|---|---|
| [`POST`](#register) | `/api/auth/register` | visi (svečias) |
| [`POST`](#login) | `/api/auth/login` | visi |
| [`POST`](#refresh) | `/api/auth/refresh` | visi (turintys galiojantį `refreshToken`) |
| [`POST`](#logout) | `/api/auth/logout` | visi |
| [`GET`](#me) | `/api/auth/me` | prisijungę naudotojai |

<a id="register"></a>
## POST `/api/auth/register`

Užregistruoja naują naudotoją. Rolė visada `CLIENT` – administratorių ir padavėjų registruotis negalima.

**Teisės:** visi (svečias)

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `email` | string (email) | ✅ | iki 100 simb., unikalus |
| `password` | string | ✅ | 8–72 simb. |
| `name` | string | ✅ | iki 100 simb. |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `201` | Naudotojas sukurtas, `Location: /api/auth/me` |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `409` | El. paštas jau užregistruotas |
| `415` | `Content-Type` ne `application/json` |
| `422` | Tuščias vardas, blogas el. pašto formatas, per trumpas slaptažodis |

**Pavyzdžiai:**

*Sėkmingai*

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "tomas24003@pastas.lt",
  "password": "Slaptas123!",
  "name": "Tomas"
}
```

Atsakymas: **201 Created** · `Location: http://localhost:8080/api/auth/me`

```json
{
  "id": 9,
  "email": "tomas24003@pastas.lt",
  "name": "Tomas",
  "role": "CLIENT",
  "restaurantId": null,
  "createdAt": "2026-12-03T19:26:40.433466+02:00"
}
```


<details>
<summary>409 – el. paštas užimtas</summary>

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "jonas@pastas.lt",
  "password": "Slaptas123!",
  "name": "Jonas"
}
```

Atsakymas: **409 Conflict**

```json
{
  "timestamp": "2026-12-03T19:26:40.464533+02:00",
  "status": 409,
  "error": "Conflict",
  "message": "a user with this e-mail is already registered",
  "path": "/api/auth/register",
  "errors": [
    {
      "field": "email",
      "message": "a user with this e-mail is already registered"
    }
  ]
}
```

</details>

<details>
<summary>422 – neteisingi laukai</summary>

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "ne-pastas",
  "password": "123",
  "name": ""
}
```

Atsakymas: **422 Unprocessable Entity**

```json
{
  "timestamp": "2026-12-03T19:26:40.4957+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/auth/register",
  "errors": [
    {
      "field": "name",
      "message": "must not be blank"
    },
    {
      "field": "password",
      "message": "size must be between 8 and 72"
    },
    {
      "field": "email",
      "message": "must be a well-formed email address"
    }
  ]
}
```

</details>

[↑ Į viršų](#top)

---

<a id="login"></a>
## POST `/api/auth/login`

Prisijungimas. Grąžina `accessToken` (JWT, 15 min.), `refreshToken` (7 d.) ir naudotojo duomenis.

**Teisės:** visi

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `email` | string | ✅ |  |
| `password` | string | ✅ |  |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Žetonai išduoti |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Neteisingas el. paštas arba slaptažodis |
| `415` | `Content-Type` ne `application/json` |
| `422` | Tušti laukai |

**Pavyzdžiai:**

*Sėkmingai*

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "jonas@pastas.lt",
  "password": "Jonas123!"
}
```

Atsakymas: **200 OK**

```json
{
  "accessToken": "eyJ0eXAiOiJKV1QiLCJhbGci…",
  "refreshToken": "C5p0FGHDfVEC…",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "user": {
    "id": 2,
    "email": "jonas@pastas.lt",
    "name": "Jonas",
    "role": "CLIENT",
    "restaurantId": null,
    "createdAt": "2026-12-03T19:25:52.755322+02:00"
  }
}
```


<details>
<summary>401 – blogas slaptažodis</summary>

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "jonas@pastas.lt",
  "password": "blogas"
}
```

Atsakymas: **401 Unauthorized**

```json
{
  "timestamp": "2026-12-03T19:26:40.735727+02:00",
  "status": 401,
  "error": "Unauthorized",
  "message": "Invalid e-mail or password",
  "path": "/api/auth/login"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="refresh"></a>
## POST `/api/auth/refresh`

Išduoda naują žetonų porą. Panaudotas `refreshToken` anuliuojamas (rotacija) – antrą kartą jo panaudoti nebegalima.

**Teisės:** visi (turintys galiojantį `refreshToken`)

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `refreshToken` | string | ✅ |  |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Nauja žetonų pora |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | `refreshToken` neteisingas, pasibaigęs arba jau panaudotas / anuliuotas |
| `415` | `Content-Type` ne `application/json` |
| `422` | Tuščias laukas |

**Pavyzdžiai:**

*Sėkmingai*

```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "hzGcFSfhDWiBPTTEMqjXFoHG8NwYqIXTW8GynhEOojs"
}
```

Atsakymas: **200 OK**

```json
{
  "accessToken": "eyJ0eXAiOiJKV1QiLCJhbGci…",
  "refreshToken": "GLzUorlOyFAl…",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "user": {
    "id": 2,
    "email": "jonas@pastas.lt",
    "name": "Jonas",
    "role": "CLIENT",
    "restaurantId": null,
    "createdAt": "2026-12-03T19:25:52.755322+02:00"
  }
}
```


<details>
<summary>401 – pakartotinai panaudotas senas refreshToken</summary>

```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "hzGcFSfhDWiBPTTEMqjXFoHG8NwYqIXTW8GynhEOojs"
}
```

Atsakymas: **401 Unauthorized**

```json
{
  "timestamp": "2026-12-03T19:26:40.899737+02:00",
  "status": 401,
  "error": "Unauthorized",
  "message": "Refresh token is invalid, expired or revoked",
  "path": "/api/auth/refresh"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="logout"></a>
## POST `/api/auth/logout`

Atsijungimas: nurodytas `refreshToken` anuliuojamas. `accessToken` lieka galioti iki savo `exp` (ne ilgiau nei 15 min.).

**Teisės:** visi

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `refreshToken` | string | ✅ |  |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `204` | Atsijungta (taip pat, jei žetonas jau buvo anuliuotas) |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `415` | `Content-Type` ne `application/json` |
| `422` | Tuščias laukas |

**Pavyzdžiai:**

*Sėkmingai*

```http
POST /api/auth/logout
Content-Type: application/json

{
  "refreshToken": "AXEodhOJBeYazIcouUiI1qsIced5vNqHoGHEnXZ7zAM"
}
```

Atsakymas: **204 No Content**


[↑ Į viršų](#top)

---

<a id="me"></a>
## GET `/api/auth/me`

Prisijungusio naudotojo duomenys (pagal `accessToken`).

**Teisės:** prisijungę naudotojai

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Naudotojo duomenys |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |

**Pavyzdžiai:**

*Sėkmingai*

```http
GET /api/auth/me
Authorization: Bearer <kliento (Jonas) accessToken>
```

Atsakymas: **200 OK**

```json
{
  "id": 2,
  "email": "jonas@pastas.lt",
  "name": "Jonas",
  "role": "CLIENT",
  "restaurantId": null,
  "createdAt": "2026-12-03T19:25:52.755322+02:00"
}
```


<details>
<summary>401 – be žetono</summary>

```http
GET /api/auth/me
```

Atsakymas: **401 Unauthorized**

```json
{
  "timestamp": "2026-12-03T19:26:41.084414+02:00",
  "status": 401,
  "error": "Unauthorized",
  "message": "Authentication required: send 'Authorization: Bearer <access token>'",
  "path": "/api/auth/me"
}
```

</details>

[↑ Į viršų](#top)

---

← [API specifikacija](4-API-specifikacija.md) · [Pradžia](Home.md)
