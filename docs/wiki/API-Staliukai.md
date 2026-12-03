<a id="top"></a>

# API – Staliukai ir QR kodai

Resursas `DiningTable` (restoranas 1 → * staliukai 1 → * užsakymai). Kiekvienas staliukas turi QR žetoną ir padėtį salės plane.

| Metodas | Kelias | Kas gali |
|---|---|---|
| [`GET`](#list) | `/api/restaurants/{restaurantId}/tables` | `WAITER` (savo vietos), `ADMIN` |
| [`GET`](#get) | `/api/restaurants/{restaurantId}/tables/{tableId}` | `WAITER` (savo vietos), `ADMIN` |
| [`POST`](#create) | `/api/restaurants/{restaurantId}/tables` | `ADMIN` |
| [`PUT`](#update) | `/api/restaurants/{restaurantId}/tables/{tableId}` | `ADMIN` |
| [`DELETE`](#delete) | `/api/restaurants/{restaurantId}/tables/{tableId}` | `ADMIN` |
| [`PUT`](#layout) | `/api/restaurants/{restaurantId}/tables/layout` | `ADMIN` |
| [`GET`](#table-orders) | `/api/restaurants/{restaurantId}/tables/{tableId}/orders` | `WAITER` (savo vietos), `ADMIN` |
| [`GET`](#qr) | `/api/qr/{token}` | visi (svečio telefonas) |

<a id="list"></a>
## GET `/api/restaurants/{restaurantId}/tables`

Visi vietos staliukai su padėtimi salės plane ir QR žetonu.

**Teisės:** `WAITER` (savo vietos), `ADMIN`

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Sąrašas |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `WAITER`/`ADMIN` arba padavėjas iš kitos vietos |
| `404` | Restoranas nerastas |

**Pavyzdžiai:**

*Sėkmingai (padavėjas)*

```http
GET /api/restaurants/1/tables
Authorization: Bearer <padavėjo (Eglė) accessToken>
```

Atsakymas: **200 OK**

```json
[
  {
    "id": 1,
    "restaurantId": 1,
    "number": 1,
    "seats": 4,
    "zone": "Salė",
    "posX": 130,
    "posY": 280,
    "shape": "SQUARE",
    "rotation": 0,
    "qrToken": "0f3d9cb9730f5d4555244393"
  },
  {
    "id": 2,
    "restaurantId": 1,
    "number": 2,
    "seats": 4,
    "zone": "Salė",
    "posX": 300,
    "posY": 280,
    "shape": "SQUARE",
    "rotation": 0,
    "qrToken": "55ba006fd1366a3f59168abb"
  },
  "… dar 6"
]
```


<details>
<summary>403 – padavėjas žiūri kitos vietos staliukus</summary>

```http
GET /api/restaurants/2/tables
Authorization: Bearer <padavėjo (Eglė) accessToken>
```

Atsakymas: **403 Forbidden**

```json
{
  "timestamp": "2026-12-03T19:26:41.669649+02:00",
  "status": 403,
  "error": "Forbidden",
  "message": "only staff of this restaurant can access its tables",
  "path": "/api/restaurants/2/tables"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="get"></a>
## GET `/api/restaurants/{restaurantId}/tables/{tableId}`

Vienas staliukas.

**Teisės:** `WAITER` (savo vietos), `ADMIN`

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Staliukas |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `WAITER`/`ADMIN` arba padavėjas iš kitos vietos |
| `404` | Staliukas nerastas šioje vietoje |

**Pavyzdžiai:**

*Sėkmingai*

```http
GET /api/restaurants/1/tables/1
Authorization: Bearer <administratoriaus accessToken>
```

Atsakymas: **200 OK**

```json
{
  "id": 1,
  "restaurantId": 1,
  "number": 1,
  "seats": 4,
  "zone": "Salė",
  "posX": 130,
  "posY": 280,
  "shape": "SQUARE",
  "rotation": 0,
  "qrToken": "0f3d9cb9730f5d4555244393"
}
```


[↑ Į viršų](#top)

---

<a id="create"></a>
## POST `/api/restaurants/{restaurantId}/tables`

Prideda staliuką; serveris sugeneruoja atsitiktinį `qrToken`.

**Teisės:** `ADMIN`

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `number` | integer | ✅ | 1–999, unikalus vietoje |
| `seats` | integer | ✅ | 1–30 |
| `zone` | string |  | iki 50 simb. (Salė, Terasa…) |
| `posX` | integer |  | 0–1000 (‰ plano pločio); `null` – nepadėtas |
| `posY` | integer |  | 0–1000 (‰ plano aukščio) |
| `shape` | enum |  | `ROUND`, `SQUARE`, `RECT`; `null` – parenkama pagal vietų skaičių |
| `rotation` | integer |  | `0` arba `90` |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `201` | Sukurta, `Location` antraštė |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` |
| `404` | Restoranas nerastas |
| `409` | Staliukas tokiu numeriu šioje vietoje jau yra |
| `415` | `Content-Type` ne `application/json` |
| `422` | Netinkamas numeris / vietų skaičius / padėtis / kryptis |

**Pavyzdžiai:**

*Sėkmingai*

```http
POST /api/restaurants/5/tables
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "number": 1,
  "seats": 4,
  "zone": "Salė",
  "posX": 300,
  "posY": 400,
  "shape": "SQUARE"
}
```

Atsakymas: **201 Created** · `Location: http://localhost:8080/api/restaurants/5/tables/26`

```json
{
  "id": 26,
  "restaurantId": 5,
  "number": 1,
  "seats": 4,
  "zone": "Salė",
  "posX": 300,
  "posY": 400,
  "shape": "SQUARE",
  "rotation": 0,
  "qrToken": "227036b647e0022edc7e0eef"
}
```


<details>
<summary>409 – numeris užimtas</summary>

```http
POST /api/restaurants/5/tables
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "number": 1,
  "seats": 2
}
```

Atsakymas: **409 Conflict**

```json
{
  "timestamp": "2026-12-03T19:26:41.781415+02:00",
  "status": 409,
  "error": "Conflict",
  "message": "table 1 already exists in this restaurant",
  "path": "/api/restaurants/5/tables",
  "errors": [
    {
      "field": "number",
      "message": "table 1 already exists in this restaurant"
    }
  ]
}
```

</details>

<details>
<summary>403 – padavėjas</summary>

```http
POST /api/restaurants/1/tables
Authorization: Bearer <padavėjo (Eglė) accessToken>
Content-Type: application/json

{
  "number": 50,
  "seats": 2
}
```

Atsakymas: **403 Forbidden**

```json
{
  "timestamp": "2026-12-03T19:26:41.811596+02:00",
  "status": 403,
  "error": "Forbidden",
  "message": "You do not have permission to perform this action",
  "path": "/api/restaurants/1/tables"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="update"></a>
## PUT `/api/restaurants/{restaurantId}/tables/{tableId}`

Atnaujina staliuką (numerį, vietas, zoną, formą, padėtį).

**Teisės:** `ADMIN`

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `number` | integer | ✅ | 1–999, unikalus vietoje |
| `seats` | integer | ✅ | 1–30 |
| `zone` | string |  | iki 50 simb. (Salė, Terasa…) |
| `posX` | integer |  | 0–1000 (‰ plano pločio); `null` – nepadėtas |
| `posY` | integer |  | 0–1000 (‰ plano aukščio) |
| `shape` | enum |  | `ROUND`, `SQUARE`, `RECT`; `null` – parenkama pagal vietų skaičių |
| `rotation` | integer |  | `0` arba `90` |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Atnaujinta |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` |
| `404` | Staliukas nerastas |
| `409` | Numeris užimtas |
| `415` | `Content-Type` ne `application/json` |
| `422` | Pvz. `rotation` ne 0 / 90 |

**Pavyzdžiai:**

*Sėkmingai*

```http
PUT /api/restaurants/5/tables/26
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "number": 1,
  "seats": 6,
  "zone": "Terasa",
  "posX": 300,
  "posY": 400,
  "shape": "RECT",
  "rotation": 90
}
```

Atsakymas: **200 OK**

```json
{
  "id": 26,
  "restaurantId": 5,
  "number": 1,
  "seats": 6,
  "zone": "Terasa",
  "posX": 300,
  "posY": 400,
  "shape": "RECT",
  "rotation": 90,
  "qrToken": "227036b647e0022edc7e0eef"
}
```


<details>
<summary>422 – bloga kryptis</summary>

```http
PUT /api/restaurants/5/tables/26
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "number": 1,
  "seats": 6,
  "rotation": 45
}
```

Atsakymas: **422 Unprocessable Entity**

```json
{
  "timestamp": "2026-12-03T19:26:41.875897+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants/5/tables/26",
  "errors": [
    {
      "field": "rotation",
      "message": "rotation must be 0 or 90"
    }
  ]
}
```

</details>

[↑ Į viršų](#top)

---

<a id="delete"></a>
## DELETE `/api/restaurants/{restaurantId}/tables/{tableId}`

Ištrina staliuką.

**Teisės:** `ADMIN`

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `204` | Ištrinta |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` |
| `404` | Staliukas nerastas |

**Pavyzdžiai:**

*Sėkmingai*

```http
DELETE /api/restaurants/5/tables/26
Authorization: Bearer <administratoriaus accessToken>
```

Atsakymas: **204 No Content**


[↑ Į viršų](#top)

---

<a id="layout"></a>
## PUT `/api/restaurants/{restaurantId}/tables/layout`

Išsaugo salės planą – kelių staliukų padėtis vienu kartu. Operacija atominė: jei bent vienas staliukas netinkamas, nekeičiamas nė vienas.

**Teisės:** `ADMIN`

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `tables` | array | ✅ | 1–500 elementų |
| `tables[].id` | integer | ✅ | staliukas turi priklausyti šiai vietai |
| `tables[].posX` | integer | ✅ | 0–1000 |
| `tables[].posY` | integer | ✅ | 0–1000 |
| `tables[].rotation` | integer |  | `0` arba `90` |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Atnaujinti visi vietos staliukai |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` (padavėjas negali keisti plano) |
| `404` | Restoranas nerastas |
| `415` | `Content-Type` ne `application/json` |
| `422` | Staliukas iš kitos vietos / neegzistuoja, padėtis už plano ribų, bloga kryptis |

**Pavyzdžiai:**

*Sėkmingai*

```http
PUT /api/restaurants/5/tables/layout
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "tables": [
    {
      "id": 26,
      "posX": 150,
      "posY": 300,
      "rotation": 0
    }
  ]
}
```

Atsakymas: **200 OK**

```json
[
  {
    "id": 26,
    "restaurantId": 5,
    "number": 1,
    "seats": 6,
    "zone": "Terasa",
    "posX": 150,
    "posY": 300,
    "shape": "RECT",
    "rotation": 0,
    "qrToken": "227036b647e0022edc7e0eef"
  }
]
```


<details>
<summary>422 – kitos vietos staliukas</summary>

```http
PUT /api/restaurants/5/tables/layout
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "tables": [
    {
      "id": 1,
      "posX": 150,
      "posY": 300
    }
  ]
}
```

Atsakymas: **422 Unprocessable Entity**

```json
{
  "timestamp": "2026-12-03T19:26:41.939226+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants/5/tables/layout",
  "errors": [
    {
      "field": "tables[0].id",
      "message": "table 1 does not belong to this restaurant"
    }
  ]
}
```

</details>

[↑ Į viršų](#top)

---

<a id="table-orders"></a>
## GET `/api/restaurants/{restaurantId}/tables/{tableId}/orders`

**Visi konkretaus staliuko užsakymai** (naujausi pirmi).

**Teisės:** `WAITER` (savo vietos), `ADMIN`

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Sąrašas |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `WAITER`/`ADMIN` arba padavėjas iš kitos vietos |
| `404` | Staliukas nerastas |

**Pavyzdžiai:**

*Sėkmingai*

```http
GET /api/restaurants/1/tables/2/orders
Authorization: Bearer <padavėjo (Eglė) accessToken>
```

Atsakymas: **200 OK**

```json
[
  {
    "id": 15,
    "restaurantId": 1,
    "customerId": null,
    "tableId": 2,
    "tableNumber": 2,
    "source": "STAFF",
    "createdByName": "Eglė",
    "customerName": null,
    "note": null,
    "status": "ACCEPTED",
    "items": [
      {
        "id": 27,
        "menuItemId": 3,
        "name": "Kepta duona su sūriu",
        "unitPrice": 4.80,
        "quantity": 1,
        "lineTotal": 4.80
      }
    ],
    "total": 4.80,
    "createdAt": "2026-12-03T19:26:42.193606+02:00",
    "updatedAt": "2026-12-03T19:26:42.508903+02:00"
  },
  {
    "id": 3,
    "restaurantId": 1,
    "customerId": 3,
    "tableId": 2,
    "tableNumber": 2,
    "source": "QR",
    "createdByName": null,
    "customerName": "Ona",
    "note": null,
    "status": "SERVED",
    "items": [
      {
        "id": 6,
        "menuItemId": 1,
        "name": "Cepelinai su mėsa",
        "unitPrice": 9.50,
        "quantity": 1,
        "lineTotal": 9.50
      },
      {
        "id": 7,
        "menuItemId": 5,
        "name": "Šakotis su ledais",
        "unitPrice": 4.20,
        "quantity": 2,
        "lineTotal": 8.40
      }
    ],
    "total": 17.90,
    "createdAt": "2026-12-03T16:25:53.246572+02:00",
    "updatedAt": "2026-12-03T16:25:53.246572+02:00"
  }
]
```


[↑ Į viršų](#top)

---

<a id="qr"></a>
## GET `/api/qr/{token}`

Nuskenuoto QR kodo žetoną paverčia vieta ir staliuku. Naudojama `/qr/:token` puslapyje.

**Teisės:** visi (svečio telefonas)

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Vieta ir staliukas |
| `404` | Tokio QR kodo nėra |

**Pavyzdžiai:**

*Sėkmingai*

```http
GET /api/qr/227036b647e0022edc7e0eef
```

Atsakymas: **200 OK**

```json
{
  "restaurantId": 5,
  "restaurantName": "Smuklė Vilnius",
  "tableId": 26,
  "tableNumber": 1,
  "zone": "Terasa"
}
```


<details>
<summary>404 – nežinomas kodas</summary>

```http
GET /api/qr/nera-tokio
```

Atsakymas: **404 Not Found**

```json
{
  "timestamp": "2026-12-03T19:26:41.994401+02:00",
  "status": 404,
  "error": "Not Found",
  "message": "QR code is not valid",
  "path": "/api/qr/nera-tokio"
}
```

</details>

[↑ Į viršų](#top)

---

← [API specifikacija](4-API-specifikacija.md) · [Pradžia](Home.md)
