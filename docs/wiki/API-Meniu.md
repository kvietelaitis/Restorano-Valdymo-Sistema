<a id="top"></a>

# API – Meniu punktai

Resursas `MenuItem` (restoranas 1 → * meniu punktai). Kainos ir prieinamumas kiekvienoje vietoje gali skirtis.

| Metodas | Kelias | Kas gali |
|---|---|---|
| [`GET`](#list) | `/api/restaurants/{restaurantId}/menu-items` | visi |
| [`GET`](#get) | `/api/restaurants/{restaurantId}/menu-items/{menuItemId}` | visi |
| [`POST`](#create) | `/api/restaurants/{restaurantId}/menu-items` | `ADMIN` |
| [`PUT`](#update) | `/api/restaurants/{restaurantId}/menu-items/{menuItemId}` | `ADMIN` |
| [`DELETE`](#delete) | `/api/restaurants/{restaurantId}/menu-items/{menuItemId}` | `ADMIN` |

<a id="list"></a>
## GET `/api/restaurants/{restaurantId}/menu-items`

**Visi konkretaus restorano meniu punktai** (hierarchinis metodas).

**Teisės:** visi

**Užklausos parametrai:** `category` – nebūtinas filtras (pvz. `?category=SOUP`).

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Sąrašas |
| `400` | Nežinoma `category` reikšmė arba blogas `restaurantId` |
| `404` | Restoranas nerastas |

**Pavyzdžiai:**

*Sėkmingai (filtras pagal kategoriją)*

```http
GET /api/restaurants/1/menu-items?category=SOUP
```

Atsakymas: **200 OK**

```json
[
  {
    "id": 2,
    "restaurantId": 1,
    "name": "Šaltibarščiai",
    "description": "Su karštomis bulvėmis ir krapais.",
    "price": 5.90,
    "category": "SOUP",
    "available": true
  }
]
```


[↑ Į viršų](#top)

---

<a id="get"></a>
## GET `/api/restaurants/{restaurantId}/menu-items/{menuItemId}`

Vienas meniu punktas.

**Teisės:** visi

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Meniu punktas |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `404` | Restoranas nerastas arba punktas nepriklauso šiam restoranui |

**Pavyzdžiai:**

*Sėkmingai*

```http
GET /api/restaurants/1/menu-items/1
```

Atsakymas: **200 OK**

```json
{
  "id": 1,
  "restaurantId": 1,
  "name": "Cepelinai su mėsa",
  "description": "Du didžkukuliai su spirgučių padažu ir grietine.",
  "price": 9.50,
  "category": "MAIN",
  "available": true
}
```


<details>
<summary>404 – punktas iš kito restorano</summary>

```http
GET /api/restaurants/2/menu-items/1
```

Atsakymas: **404 Not Found**

```json
{
  "timestamp": "2026-12-03T19:26:41.486343+02:00",
  "status": 404,
  "error": "Not Found",
  "message": "Menu item with id 1 was not found",
  "path": "/api/restaurants/2/menu-items/1"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="create"></a>
## POST `/api/restaurants/{restaurantId}/menu-items`

Prideda patiekalą į vietos meniu.

**Teisės:** `ADMIN`

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `name` | string | ✅ | iki 100 simb. |
| `description` | string |  | iki 1000 simb. |
| `price` | number | ✅ | 0,01–9999,99, ne daugiau 2 skaičių po kablelio |
| `category` | enum | ✅ | `APPETIZER`, `SOUP`, `SALAD`, `MAIN`, `DESSERT`, `DRINK` |
| `available` | boolean |  | numatyta `true` |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `201` | Sukurta, `Location` antraštė |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` |
| `404` | Restoranas nerastas |
| `415` | `Content-Type` ne `application/json` |
| `422` | Tuščias pavadinimas, neigiama kaina, trūksta kategorijos |

**Pavyzdžiai:**

*Sėkmingai*

```http
POST /api/restaurants/5/menu-items
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "name": "Šaltibarščiai",
  "description": "Su karštomis bulvėmis",
  "price": 5.90,
  "category": "SOUP",
  "available": true
}
```

Atsakymas: **201 Created** · `Location: http://localhost:8080/api/restaurants/5/menu-items/17`

```json
{
  "id": 17,
  "restaurantId": 5,
  "name": "Šaltibarščiai",
  "description": "Su karštomis bulvėmis",
  "price": 5.90,
  "category": "SOUP",
  "available": true
}
```


<details>
<summary>422 – neigiama kaina, nėra kategorijos</summary>

```http
POST /api/restaurants/5/menu-items
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "name": "Kava",
  "price": -1,
  "category": "DRINK"
}
```

Atsakymas: **422 Unprocessable Entity**

```json
{
  "timestamp": "2026-12-03T19:26:41.553253+02:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "path": "/api/restaurants/5/menu-items",
  "errors": [
    {
      "field": "price",
      "message": "must be greater than or equal to 0.01"
    }
  ]
}
```

</details>

<details>
<summary>400 – kaina tekstu, nežinoma kategorija</summary>

```http
POST /api/restaurants/5/menu-items
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "name": "Kava",
  "price": "brangu",
  "category": "KAVA"
}
```

Atsakymas: **400 Bad Request**

```json
{
  "timestamp": "2026-12-03T19:26:41.582191+02:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Malformed request body: request must be valid JSON with correct value types",
  "path": "/api/restaurants/5/menu-items"
}
```

</details>

[↑ Į viršų](#top)

---

<a id="update"></a>
## PUT `/api/restaurants/{restaurantId}/menu-items/{menuItemId}`

Atnaujina patiekalą (kainą, aprašymą, kategoriją); `available: false` pažymi jį neprieinamu.

**Teisės:** `ADMIN`

**Užklausos turinys:**

| Laukas | Tipas | Privalomas | Apribojimai |
|---|---|:-:|---|
| `name` | string | ✅ | iki 100 simb. |
| `description` | string |  | iki 1000 simb. |
| `price` | number | ✅ | 0,01–9999,99, ne daugiau 2 skaičių po kablelio |
| `category` | enum | ✅ | `APPETIZER`, `SOUP`, `SALAD`, `MAIN`, `DESSERT`, `DRINK` |
| `available` | boolean |  | numatyta `true` |

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `200` | Atnaujinta |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` |
| `404` | Restoranas ar punktas nerastas |
| `415` | `Content-Type` ne `application/json` |
| `422` | Kaip kuriant |

**Pavyzdžiai:**

*Sėkmingai*

```http
PUT /api/restaurants/5/menu-items/17
Authorization: Bearer <administratoriaus accessToken>
Content-Type: application/json

{
  "name": "Šaltibarščiai",
  "description": "Su karštomis bulvėmis",
  "price": 6.20,
  "category": "SOUP",
  "available": true
}
```

Atsakymas: **200 OK**

```json
{
  "id": 17,
  "restaurantId": 5,
  "name": "Šaltibarščiai",
  "description": "Su karštomis bulvėmis",
  "price": 6.20,
  "category": "SOUP",
  "available": true
}
```


[↑ Į viršų](#top)

---

<a id="delete"></a>
## DELETE `/api/restaurants/{restaurantId}/menu-items/{menuItemId}`

Pašalina patiekalą. Jau pateiktuose užsakymuose jo pavadinimas ir kaina išlieka (nukopijuoti užsakymo metu).

**Teisės:** `ADMIN`

**Atsako kodai:**

| Kodas | Kada |
|---|---|
| `204` | Ištrinta |
| `400` | Neteisingas JSON, netinkamas reikšmės tipas, nežinoma enum reikšmė ar laukas, blogas kelio parametras |
| `401` | Nėra žetono arba jis neteisingas / pasibaigęs |
| `403` | Rolė ne `ADMIN` |
| `404` | Restoranas ar punktas nerastas |

**Pavyzdžiai:**

*Sėkmingai*

```http
DELETE /api/restaurants/5/menu-items/17
Authorization: Bearer <administratoriaus accessToken>
```

Atsakymas: **204 No Content**


[↑ Į viršų](#top)

---

← [API specifikacija](4-API-specifikacija.md) · [Pradžia](Home.md)
