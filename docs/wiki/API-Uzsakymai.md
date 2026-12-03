<a id="top"></a>

# API – Užsakymai

Resursas `Order` (restoranas 1 → * užsakymai 1 → * punktai). Savininko ir darbo vietos taisyklės – `OrderService`.

| Metodas | Kelias | Kas gali |
|---|---|---|
| [`GET`](#list) | `/api/restaurants/{restaurantId}/orders` | `CLIENT` (tik savo), `WAITER` (savo vietos), `ADMIN` |
| [`GET`](#get) | `/api/restaurants/{restaurantId}/orders/{orderId}` | savininkas `CLIENT`, `WAITER` (savo vietos), `ADMIN` |
| [`POST`](#create) | `/api/restaurants/{restaurantId}/orders` | visi (svečias, `CLIENT`, `WAITER` savo vietoje, `ADMIN`) |
| [`PUT`](#update) | `/api/restaurants/{restaurantId}/orders/{orderId}` | savininkas `CLIENT` (tik kol `PENDING`, būsena tik → `CANCELLED`), `WAITER` (savo vietos), `ADMIN` |
| [`DELETE`](#delete) | `/api/restaurants/{restaurantId}/orders/{orderId}` | `ADMIN` |
| [`GET`](#items) | `/api/restaurants/{restaurantId}/orders/{orderId}/items` | kaip `GET` užsakymo |

<a id="list"></a>
## GET `/api/restaurants/{restaurantId}/orders`

Vietos užsakymai. Klientas gauna tik savo užsakymus.

**Teisės:** `CLIENT` (tik savo), `WAITER` (savo vietos), `ADMIN`

**Užklausos parametrai:** `status` – nebūtinas filtras (`PENDING`, `ACCEPTED`, `PREPARING`, `READY`, `SERVED`, `CANCELLED`).

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Sąrašas |
| `400` | Nežinoma `status` reikšmė |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Padavėjas iš kitos vietos |
| `404` | Restoranas nerastas |

**Pavyzdžiai:**

*Sėkmingai (padavėjas, `?status=PENDING`)*

```http
GET /api/restaurants/1/orders?status=PENDING
Authorization: Bearer <padavėjo (Eglė) accessToken>
```

Atsakymas: **200 OK**

```json
[
  {
    "id": 2,
    "restaurantId": 1,
    "customerId": null,
    "tableId": 7,
    "tableNumber": 7,
    "source": "STAFF",
    "createdByName": "Eglė",
    "customerName": null,
    "note": "Alergija riešutams",
    "status": "PENDING",
    "items": [
      {
        "id": 3,
        "menuItemId": 2,
        "name": "Šaltibarščiai",
        "unitPrice": 5.90,
        "quantity": 1,
        "lineTotal": 5.90
      },
      {
        "id": 4,
        "menuItemId": 3,
        "name": "Kepta duona su sūriu",
        "unitPrice": 4.80,
        "quantity": 1,
        "lineTotal": 4.80
      },
      {
        "id": 5,
        "menuItemId": 5,
        "name": "Šakotis su ledais",
        "unitPrice": 4.20,
        "quantity": 1,
        "lineTotal": 4.20
      }
    ],
    "total": 14.90,
    "createdAt": "2026-12-03T19:20:53.243635+02:00",
    "updatedAt": "2026-12-03T19:20:53.243635+02:00"
  },
  {
    "id": 10,
    "restaurantId": 1,
    "customerId": null,
    "tableId": 4,
    "tableNumber": 4,
    "source": "QR",
    "createdByName": null,
    "customerName": "Jonas",
    "note": null,
    "status": "PENDING",
    "items": [
      {
        "id": 20,
        "menuItemId": 5,
        "name": "Šakotis su ledais",
        "unitPrice": 4.20,
        "quantity": 2,
        "lineTotal": 8.40
      }
    ],
    "total": 8.40,
    "createdAt": "2026-12-03T19:24:53.261074+02:00",
    "updatedAt": "2026-12-03T19:24:53.261074+02:00"
  },
  "… dar 2"
]
```


<details>
<summary>401 – svečias</summary>

```http
GET /api/restaurants/1/orders
```

Atsakymas: **401 Unauthorized**

```json
{
  "timestamp": "2026-12-03T19:26:42.275066+02:00",
  "status": 401,
  "error": "Unauthorized",
  "message": "Authentication required: send 'Authorization: Bearer <access token>'",
  "path": "/api/restaurants/1/orders"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="get"></a>
## GET `/api/restaurants/{restaurantId}/orders/{orderId}`

Vienas užsakymas su punktais ir suma.

**Teisės:** savininkas `CLIENT`, `WAITER` (savo vietos), `ADMIN`

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Užsakymas |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Užsakymas priklauso kitam naudotojui / kitai vietai |
| `404` | Užsakymas nerastas arba nepriklauso šiam restoranui |

**Pavyzdžiai:**

*Sėkmingai (klientas – savo užsakymas)*

```http
GET /api/restaurants/1/orders/14
Authorization: Bearer <kliento (Jonas) accessToken>
```

Atsakymas: **200 OK**

```json
{
  "id": 14,
  "restaurantId": 1,
  "customerId": 2,
  "tableId": 3,
  "tableNumber": 3,
  "source": "ONLINE",
  "createdByName": null,
  "customerName": "Jonas",
  "note": "Prie lango",
  "status": "PENDING",
  "items": [
    {
      "id": 25,
      "menuItemId": 1,
      "name": "Cepelinai su mėsa",
      "unitPrice": 9.50,
      "quantity": 1,
      "lineTotal": 9.50
    },
    {
      "id": 26,
      "menuItemId": 2,
      "name": "Šaltibarščiai",
      "unitPrice": 5.90,
      "quantity": 2,
      "lineTotal": 11.80
    }
  ],
  "total": 21.30,
  "createdAt": "2026-12-03T19:26:42.146292+02:00",
  "updatedAt": "2026-12-03T19:26:42.146292+02:00"
}
```


<details>
<summary>403 – svetimas užsakymas</summary>

```http
GET /api/restaurants/1/orders/3
Authorization: Bearer <kliento (Jonas) accessToken>
```

Atsakymas: **403 Forbidden**

```json
{
  "timestamp": "2026-12-03T19:26:42.32825+02:00",
  "status": 403,
  "error": "Forbidden",
  "message": "this order belongs to another user or restaurant",
  "path": "/api/restaurants/1/orders/3"
}
```

</details>

<details>
<summary>404 – kito restorano užsakymas</summary>

```http
GET /api/restaurants/2/orders/1
Authorization: Bearer <administratoriaus accessToken>
```

Atsakymas: **404 Not Found**

```json
{
  "timestamp": "2026-12-03T19:26:42.354739+02:00",
  "status": 404,
  "error": "Not Found",
  "message": "Order with id 1 was not found",
  "path": "/api/restaurants/2/orders/1"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="create"></a>
## POST `/api/restaurants/{restaurantId}/orders`

Pateikia užsakymą (būsena `PENDING`). Šaltinį (`source`) nustato serveris: personalas → `STAFF`, galiojantis `qrToken` → `QR` (staliukas paimamas iš kodo), kitaip `ONLINE`. Prisijungusio kliento užsakymas susiejamas su paskyra. Patiekalų pavadinimai ir kainos nukopijuojami.

**Teisės:** visi (svečias, `CLIENT`, `WAITER` savo vietoje, `ADMIN`)

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `items` | array | ✅ | 1–50 elementų |
| `items[].menuItemId` | integer | ✅ | šios vietos ir prieinamas patiekalas |
| `items[].quantity` | integer | ✅ | 1–50 |
| `tableNumber` | integer |  | 1–999, staliukas turi egzistuoti; `null` – išsinešti |
| `qrToken` | string |  | staliuko QR žetonas |
| `customerName` | string |  | iki 100 simb. |
| `note` | string |  | iki 500 simb. (alergijos, pageidavimai) |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `201` | Sukurta, `Location` antraštė |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `403` | Padavėjas bando įvesti užsakymą kitoje vietoje |
| `404` | Restoranas nerastas |
| `415` | `Content-Type` ne `application/json` |
| `422` | Tuščias užsakymas, patiekalas iš kito restorano ar neprieinamas, neegzistuojantis staliukas, kitos vietos QR kodas |

**Pavyzdžiai:**

*Sėkmingai – svečias per QR kodą*

```http
POST /api/restaurants/5/orders
Content-Type: application/json

{
  "qrToken": "227036b647e0022edc7e0eef",
  "customerName": "Svečias",
  "note": "Be svogūnų",
  "items": [
    {
      "menuItemId": 17,
      "quantity": 2
    }
  ]
}
```

Atsakymas: **201 Created** · `Location: http://localhost:8080/api/restaurants/5/orders/13`

```json
{
  "id": 13,
  "restaurantId": 5,
  "customerId": null,
  "tableId": 26,
  "tableNumber": 1,
  "source": "QR",
  "createdByName": null,
  "customerName": "Svečias",
  "note": "Be svogūnų",
  "status": "PENDING",
  "items": [
    {
      "id": 24,
      "menuItemId": 17,
      "name": "Šaltibarščiai",
      "unitPrice": 6.20,
      "quantity": 2,
      "lineTotal": 12.40
    }
  ],
  "total": 12.40,
  "createdAt": "2026-12-03T19:26:42.021537+02:00",
  "updatedAt": "2026-12-03T19:26:42.021537+02:00"
}
```


<details>
<summary>Sėkmingai – prisijungęs klientas</summary>

```http
POST /api/restaurants/1/orders
Authorization: Bearer <kliento (Jonas) accessToken>
Content-Type: application/json

{
  "tableNumber": 3,
  "note": "Prie lango",
  "items": [
    {
      "menuItemId": 1,
      "quantity": 1
    },
    {
      "menuItemId": 2,
      "quantity": 2
    }
  ]
}
```

Atsakymas: **201 Created** · `Location: http://localhost:8080/api/restaurants/1/orders/14`

```json
{
  "id": 14,
  "restaurantId": 1,
  "customerId": 2,
  "tableId": 3,
  "tableNumber": 3,
  "source": "ONLINE",
  "createdByName": null,
  "customerName": "Jonas",
  "note": "Prie lango",
  "status": "PENDING",
  "items": [
    {
      "id": 25,
      "menuItemId": 1,
      "name": "Cepelinai su mėsa",
      "unitPrice": 9.50,
      "quantity": 1,
      "lineTotal": 9.50
    },
    {
      "id": 26,
      "menuItemId": 2,
      "name": "Šaltibarščiai",
      "unitPrice": 5.90,
      "quantity": 2,
      "lineTotal": 11.80
    }
  ],
  "total": 21.30,
  "createdAt": "2026-12-03T19:26:42.146292+02:00",
  "updatedAt": "2026-12-03T19:26:42.146292+02:00"
}
```

</details>

<details>
<summary>Sėkmingai – padavėjas (`STAFF`)</summary>

```http
POST /api/restaurants/1/orders
Authorization: Bearer <padavėjo (Eglė) accessToken>
Content-Type: application/json

{
  "tableNumber": 5,
  "items": [
    {
      "menuItemId": 3,
      "quantity": 1
    }
  ]
}
```

Atsakymas: **201 Created** · `Location: http://localhost:8080/api/restaurants/1/orders/15`

```json
{
  "id": 15,
  "restaurantId": 1,
  "customerId": null,
  "tableId": 5,
  "tableNumber": 5,
  "source": "STAFF",
  "createdByName": "Eglė",
  "customerName": null,
  "note": null,
  "status": "PENDING",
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
  "updatedAt": "2026-12-03T19:26:42.193606+02:00"
}
```

</details>

<details>
<summary>422 – tuščias užsakymas</summary>

```http
POST /api/restaurants/1/orders
Content-Type: application/json

{
  "items": []
}
```

Atsakymas: **422 Unprocessable Entity**

```json
{
  "timestamp": "2026-12-03T19:26:42.082697+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants/1/orders",
  "errors": [
    {
      "field": "items",
      "message": "must not be empty"
    }
  ]
}
```

</details>

<details>
<summary>422 – neprieinamas patiekalas</summary>

```http
POST /api/restaurants/1/orders
Content-Type: application/json

{
  "items": [
    {
      "menuItemId": 4,
      "quantity": 1
    }
  ]
}
```

Atsakymas: **422 Unprocessable Entity**

```json
{
  "timestamp": "2026-12-03T19:26:42.053851+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants/1/orders",
  "errors": [
    {
      "field": "items[0].menuItemId",
      "message": "menu item 'Vėdarai' is currently unavailable"
    }
  ]
}
```

</details>

<details>
<summary>422 – kito restorano patiekalas</summary>

```http
POST /api/restaurants/1/orders
Content-Type: application/json

{
  "items": [
    {
      "menuItemId": 7,
      "quantity": 1
    }
  ]
}
```

Atsakymas: **422 Unprocessable Entity**

```json
{
  "timestamp": "2026-12-03T19:26:42.113574+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants/1/orders",
  "errors": [
    {
      "field": "items[0].menuItemId",
      "message": "menu item 7 does not exist in this restaurant's menu"
    }
  ]
}
```

</details>

[↑ Į viršų](#top)

---

<a id="update"></a>
## PUT `/api/restaurants/{restaurantId}/orders/{orderId}`

Keičia būseną, staliuką, vardą, pastabą ir (kol `PENDING`) sudėtį. Siunčiamas visas užsakymas; `items` galima praleisti. `SERVED` ir `CANCELLED` – galutinės būsenos.

**Teisės:** savininkas `CLIENT` (tik kol `PENDING`, būsena tik → `CANCELLED`), `WAITER` (savo vietos), `ADMIN`

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `status` | enum | ✅ | `PENDING` → `ACCEPTED` → `PREPARING` → `READY` → `SERVED` / `CANCELLED` |
| `tableNumber` | integer |  | staliukas turi egzistuoti |
| `customerName` | string |  | iki 100 simb. |
| `note` | string |  | iki 500 simb. |
| `items` | array |  | tik kol `PENDING` |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Atnaujinta |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Svetimas užsakymas arba klientas bando nustatyti kitą būseną nei `CANCELLED` |
| `404` | Užsakymas nerastas |
| `415` | `Content-Type` ne `application/json` |
| `422` | Atšaukiamas jau priimtas užsakymas, keičiama ne `PENDING` užsakymo sudėtis, keičiama galutinė būsena, neegzistuojantis staliukas |

**Pavyzdžiai:**

*Sėkmingai – klientas atšaukia savo užsakymą*

```http
PUT /api/restaurants/1/orders/14
Authorization: Bearer <kliento (Jonas) accessToken>
Content-Type: application/json

{
  "tableNumber": 3,
  "note": "Prie lango",
  "status": "CANCELLED"
}
```

Atsakymas: **200 OK**

```json
{
  "id": 14,
  "restaurantId": 1,
  "customerId": 2,
  "tableId": 3,
  "tableNumber": 3,
  "source": "ONLINE",
  "createdByName": null,
  "customerName": null,
  "note": "Prie lango",
  "status": "CANCELLED",
  "items": [
    {
      "id": 25,
      "menuItemId": 1,
      "name": "Cepelinai su mėsa",
      "unitPrice": 9.50,
      "quantity": 1,
      "lineTotal": 9.50
    },
    {
      "id": 26,
      "menuItemId": 2,
      "name": "Šaltibarščiai",
      "unitPrice": 5.90,
      "quantity": 2,
      "lineTotal": 11.80
    }
  ],
  "total": 21.30,
  "createdAt": "2026-12-03T19:26:42.146292+02:00",
  "updatedAt": "2026-12-03T19:26:42.411921+02:00"
}
```


<details>
<summary>Sėkmingai – padavėjas priima ir perkelia prie 2 staliuko</summary>

```http
PUT /api/restaurants/1/orders/15
Authorization: Bearer <padavėjo (Eglė) accessToken>
Content-Type: application/json

{
  "tableNumber": 2,
  "status": "ACCEPTED"
}
```

Atsakymas: **200 OK**

```json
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
}
```

</details>

<details>
<summary>403 – klientas bando priimti užsakymą</summary>

```http
PUT /api/restaurants/1/orders/1
Authorization: Bearer <kliento (Jonas) accessToken>
Content-Type: application/json

{
  "status": "ACCEPTED"
}
```

Atsakymas: **403 Forbidden**

```json
{
  "timestamp": "2026-12-03T19:26:42.444801+02:00",
  "status": 403,
  "error": "Forbidden",
  "message": "clients may only cancel an order; status ACCEPTED can only be set by staff",
  "path": "/api/restaurants/1/orders/1"
}
```

</details>

<details>
<summary>422 – atšaukti jau gaminamo negalima</summary>

```http
PUT /api/restaurants/1/orders/1
Authorization: Bearer <kliento (Jonas) accessToken>
Content-Type: application/json

{
  "tableNumber": null,
  "status": "CANCELLED"
}
```

Atsakymas: **422 Unprocessable Entity**

```json
{
  "timestamp": "2026-12-03T19:26:42.476407+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants/1/orders/1",
  "errors": [
    {
      "field": "status",
      "message": "order can no longer be cancelled: it has already been PREPARING"
    }
  ]
}
```

</details>

<details>
<summary>422 – staliukas neegzistuoja</summary>

```http
PUT /api/restaurants/1/orders/15
Authorization: Bearer <padavėjo (Eglė) accessToken>
Content-Type: application/json

{
  "tableNumber": 99,
  "status": "ACCEPTED"
}
```

Atsakymas: **422 Unprocessable Entity**

```json
{
  "timestamp": "2026-12-03T19:26:42.541869+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants/1/orders/15",
  "errors": [
    {
      "field": "tableNumber",
      "message": "table 99 does not exist in this restaurant"
    }
  ]
}
```

</details>

[↑ Į viršų](#top)

---

<a id="delete"></a>
## DELETE `/api/restaurants/{restaurantId}/orders/{orderId}`

Ištrina užsakymą.

**Teisės:** `ADMIN`

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `204` | Ištrinta |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` |
| `404` | Užsakymas nerastas |

**Pavyzdžiai:**

*Sėkmingai*

```http
DELETE /api/restaurants/1/orders/15
Authorization: Bearer <administratoriaus accessToken>
```

Atsakymas: **204 No Content**


<details>
<summary>403 – padavėjas</summary>

```http
DELETE /api/restaurants/1/orders/15
Authorization: Bearer <padavėjo (Eglė) accessToken>
```

Atsakymas: **403 Forbidden**

```json
{
  "timestamp": "2026-12-03T19:26:42.599782+02:00",
  "status": 403,
  "error": "Forbidden",
  "message": "You do not have permission to perform this action",
  "path": "/api/restaurants/1/orders/15"
}
```

</details>

<details>
<summary>404 – jau ištrintas</summary>

```http
DELETE /api/restaurants/1/orders/15
Authorization: Bearer <administratoriaus accessToken>
```

Atsakymas: **404 Not Found**

```json
{
  "timestamp": "2026-12-03T19:26:42.649993+02:00",
  "status": 404,
  "error": "Not Found",
  "message": "Order with id 15 was not found",
  "path": "/api/restaurants/1/orders/15"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="items"></a>
## GET `/api/restaurants/{restaurantId}/orders/{orderId}/items`

**Visi konkretaus užsakymo punktai** (hierarchinis metodas: restoranas → užsakymas → punktai).

**Teisės:** kaip `GET` užsakymo

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Punktų sąrašas |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Svetimas užsakymas |
| `404` | Užsakymas nerastas |

**Pavyzdžiai:**

*Sėkmingai*

```http
GET /api/restaurants/1/orders/14/items
Authorization: Bearer <kliento (Jonas) accessToken>
```

Atsakymas: **200 OK**

```json
[
  {
    "id": 25,
    "menuItemId": 1,
    "name": "Cepelinai su mėsa",
    "unitPrice": 9.50,
    "quantity": 1,
    "lineTotal": 9.50
  },
  {
    "id": 26,
    "menuItemId": 2,
    "name": "Šaltibarščiai",
    "unitPrice": 5.90,
    "quantity": 2,
    "lineTotal": 11.80
  }
]
```


[↑ Į viršų](#top)

---

← [API specifikacija](4-API-specifikacija.md) · [Pradžia](Home.md)
