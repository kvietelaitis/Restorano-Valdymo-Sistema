<a id="top"></a>

# API – Restoranai

Resursas `Restaurant` – viena tinklo vieta (filialas). Hierarchijos viršūnė: meniu, staliukai ir užsakymai priklauso vietai.

| Metodas | Kelias | Kas gali |
|---|---|---|
| [`GET`](#list) | `/api/restaurants` | visi |
| [`GET`](#get) | `/api/restaurants/{restaurantId}` | visi |
| [`POST`](#create) | `/api/restaurants` | `ADMIN` |
| [`PUT`](#update) | `/api/restaurants/{restaurantId}` | `ADMIN` |
| [`DELETE`](#delete) | `/api/restaurants/{restaurantId}` | `ADMIN` |

<a id="list"></a>
## GET `/api/restaurants`

Visos tinklo vietos (restoranai).

**Teisės:** visi

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Sąrašas (gali būti tuščias) |

**Pavyzdžiai:**

*Sėkmingai*

```http
GET /api/restaurants
```

Atsakymas: **200 OK**

```json
[
  {
    "id": 1,
    "name": "Smuklė Senamiestis",
    "description": "Pirmoji tinklo vieta Kauno senamiestyje, jauki salė rūsyje.",
    "address": "Vilniaus g. 34, Kaunas",
    "phone": "+370 612 34567",
    "email": "senamiestis@smukle.lt",
    "openingHours": "I–V 11:00–22:00, VI–VII 12:00–23:00"
  },
  {
    "id": 2,
    "name": "Smuklė Laisvės alėja",
    "description": "Didžiausia tinklo vieta su vasaros terasa Kauno centre.",
    "address": "Laisvės al. 81, Kaunas",
    "phone": "+370 698 76543",
    "email": "laisves@smukle.lt",
    "openingHours": "Kasdien 10:00–22:00"
  },
  "… dar 1"
]
```


[↑ Į viršų](#top)

---

<a id="get"></a>
## GET `/api/restaurants/{restaurantId}`

Vienos vietos informacija.

**Teisės:** visi

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Restoranas |
| `400` | Netinkamas `restaurantId` (pvz. `abc`) |
| `404` | Restoranas nerastas |

**Pavyzdžiai:**

*Sėkmingai*

```http
GET /api/restaurants/1
```

Atsakymas: **200 OK**

```json
{
  "id": 1,
  "name": "Smuklė Senamiestis",
  "description": "Pirmoji tinklo vieta Kauno senamiestyje, jauki salė rūsyje.",
  "address": "Vilniaus g. 34, Kaunas",
  "phone": "+370 612 34567",
  "email": "senamiestis@smukle.lt",
  "openingHours": "I–V 11:00–22:00, VI–VII 12:00–23:00"
}
```


<details>
<summary>404 – nerastas</summary>

```http
GET /api/restaurants/999
```

Atsakymas: **404 Not Found**

```json
{
  "timestamp": "2026-12-03T19:26:41.163375+02:00",
  "status": 404,
  "error": "Not Found",
  "message": "Restaurant with id 999 was not found",
  "path": "/api/restaurants/999"
}
```

</details>

<details>
<summary>400 – blogas kelio parametras</summary>

```http
GET /api/restaurants/abc
```

Atsakymas: **400 Bad Request**

```json
{
  "timestamp": "2026-12-03T19:26:41.187687+02:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Invalid value 'abc' for parameter 'restaurantId'",
  "path": "/api/restaurants/abc"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="create"></a>
## POST `/api/restaurants`

Prideda naują tinklo vietą.

**Teisės:** `ADMIN`

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `name` | string | ✅ | iki 100 simb. |
| `description` | string |  | iki 1000 simb. |
| `address` | string | ✅ | iki 200 simb. |
| `phone` | string |  | telefono formatas, 5–30 simb. |
| `email` | string (email) |  | iki 100 simb. |
| `openingHours` | string |  | iki 200 simb. |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `201` | Sukurta, grąžinama `Location` antraštė |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` |
| `415` | `Content-Type` ne `application/json` |
| `422` | Tuščias pavadinimas / adresas, per ilgi laukai, blogas telefono ar el. pašto formatas |

**Pavyzdžiai:**

*Sėkmingai*

```http
POST /api/restaurants
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "name": "Smuklė Vilnius",
  "address": "Gedimino pr. 1, Vilnius",
  "phone": "+370 600 00000",
  "openingHours": "I–VII 11:00–22:00"
}
```

Atsakymas: **201 Created** · `Location: http://localhost:8080/api/restaurants/5`

```json
{
  "id": 5,
  "name": "Smuklė Vilnius",
  "description": null,
  "address": "Gedimino pr. 1, Vilnius",
  "phone": "+370 600 00000",
  "email": null,
  "openingHours": "I–VII 11:00–22:00"
}
```


<details>
<summary>401 – be žetono</summary>

```http
POST /api/restaurants
Content-Type: application/json

{
  "name": "X",
  "address": "Y"
}
```

Atsakymas: **401 Unauthorized**

```json
{
  "timestamp": "2026-12-03T19:26:41.253592+02:00",
  "status": 401,
  "error": "Unauthorized",
  "message": "Authentication required: send 'Authorization: Bearer <access token>'",
  "path": "/api/restaurants"
}
```

</details>

<details>
<summary>403 – klientas</summary>

```http
POST /api/restaurants
Authorization: Bearer <kliento (Jonas) accessToken>
Content-Type: application/json

{
  "name": "X",
  "address": "Y"
}
```

Atsakymas: **403 Forbidden**

```json
{
  "timestamp": "2026-12-03T19:26:41.281719+02:00",
  "status": 403,
  "error": "Forbidden",
  "message": "You do not have permission to perform this action",
  "path": "/api/restaurants"
}
```

</details>

<details>
<summary>422 – tušti privalomi laukai</summary>

```http
POST /api/restaurants
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "name": "",
  "address": ""
}
```

Atsakymas: **422 Unprocessable Entity**

```json
{
  "timestamp": "2026-12-03T19:26:41.310754+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants",
  "errors": [
    {
      "field": "address",
      "message": "must not be blank"
    },
    {
      "field": "name",
      "message": "must not be blank"
    }
  ]
}
```

</details>

<details>
<summary>415 – ne JSON</summary>

```http
POST /api/restaurants
Authorization: Bearer <administratoriaus accessToken>
Content-Type: text/plain

name=X
```

Atsakymas: **415 Unsupported Media Type**

```json
{
  "timestamp": "2026-12-03T19:26:41.341155+02:00",
  "status": 415,
  "error": "Unsupported Media Type",
  "message": "Content-Type must be application/json",
  "path": "/api/restaurants"
}
```

</details>

<details>
<summary>400 – sugadintas JSON</summary>

```http
POST /api/restaurants
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{"name":"X",
```

Atsakymas: **400 Bad Request**

```json
{
  "timestamp": "2026-12-03T19:26:41.371422+02:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Malformed request body: request must be valid JSON with correct value types",
  "path": "/api/restaurants"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="update"></a>
## PUT `/api/restaurants/{restaurantId}`

Atnaujina visą vietos informaciją (adresą, darbo laiką, kontaktus).

**Teisės:** `ADMIN`

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `name` | string | ✅ | iki 100 simb. |
| `description` | string |  | iki 1000 simb. |
| `address` | string | ✅ | iki 200 simb. |
| `phone` | string |  | telefono formatas, 5–30 simb. |
| `email` | string (email) |  | iki 100 simb. |
| `openingHours` | string |  | iki 200 simb. |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Atnaujinta |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` |
| `404` | Restoranas nerastas |
| `415` | `Content-Type` ne `application/json` |
| `422` | Kaip kuriant |

**Pavyzdžiai:**

*Sėkmingai*

```http
PUT /api/restaurants/5
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "name": "Smuklė Vilnius",
  "address": "Gedimino pr. 9, Vilnius",
  "phone": "+370 600 00000",
  "openingHours": "I–VII 10:00–23:00"
}
```

Atsakymas: **200 OK**

```json
{
  "id": 5,
  "name": "Smuklė Vilnius",
  "description": null,
  "address": "Gedimino pr. 9, Vilnius",
  "phone": "+370 600 00000",
  "email": null,
  "openingHours": "I–VII 10:00–23:00"
}
```


[↑ Į viršų](#top)

---

<a id="delete"></a>
## DELETE `/api/restaurants/{restaurantId}`

Ištrina vietą kartu su jos meniu, staliukais ir užsakymais.

**Teisės:** `ADMIN`

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `204` | Ištrinta |
| `400` | Netinkamas `restaurantId` |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` |
| `404` | Restoranas nerastas |

**Pavyzdžiai:**

*Sėkmingai*

```http
DELETE /api/restaurants/5
Authorization: Bearer <administratoriaus accessToken>
```

Atsakymas: **204 No Content**


<details>
<summary>404 – jau ištrintas</summary>

```http
DELETE /api/restaurants/5
Authorization: Bearer <administratoriaus accessToken>
```

Atsakymas: **404 Not Found**

```json
{
  "timestamp": "2026-12-03T19:26:42.748007+02:00",
  "status": 404,
  "error": "Not Found",
  "message": "Restaurant with id 5 was not found",
  "path": "/api/restaurants/5"
}
```

</details>

[↑ Į viršų](#top)

---

← [API specifikacija](4-API-specifikacija.md) · [Pradžia](Home.md)
