# 7. Testavimas

## 7.1. Postman kolekcija

Kolekcija – [`postman/restoranas.postman_collection.json`](../../postman/restoranas.postman_collection.json)
(ta pati kolekcija Postman sinchronizuojamu formatu – `postman/collections/`). Importuoti į Postman ir paleisti
**Run collection** iš eilės, arba iš komandinės eilutės (reikia Node.js):

```bash
./demo.sh                       # BASE_URL=https://<adresas>/api ./demo.sh – prieš įdiegtą sistemą
```

| Aplankas | Kas tikrinama |
|---|---|
| 0. Autentifikacija | Registracija, prisijungimas (admin, klientas, padavėjas – žetonai išsaugomi kolekcijos kintamuosiuose), rolė žetono viduje, `/auth/me`, `refreshToken` rotacija |
| 1. API metodai | Visi metodai iš eilės: sukuria restoraną → meniu punktą → staliuką → užsakymą, juos skaito, atnaujina ir ištrina (201, 200, 204) |
| 2. Kliento užsakymai | Klientas pateikia, mato tik savo, redaguoja ir atšaukia užsakymą; svetimas užsakymas → 403 |
| 3. Staliukai, QR ir padavėjai | Padavėjas mato savo vietos staliukus ir užsakymus, įveda užsakymą (`STAFF`), keičia būseną ir staliuką; svečias užsako per QR (`QR`); kita vieta → 403, blogas QR → 404 / 422, neegzistuojantis staliukas → 422, pasikartojantis numeris → 409; salės planas (padavėjui → 403, 422 atvejai) |
| 4. Autorizacijos klaidos | 401 (be žetono, suklastotas žetonas, blogas slaptažodis, refresh po logout), 403, 409 |
| 5. Klaidų scenarijai | 400, 404, 415, 422 |

Kiekviena užklausa turi testus (atsako kodas, `Content-Type`, turinys). Kolekciją galima kartoti – ji pati sutvarko
savo sukurtus duomenis. Klaidų scenarijai remiasi demonstraciniais duomenimis (pvz. užsakymas #1 yra `PREPARING`,
meniu punktas #4 – neprieinamas, #7 priklauso kitam restoranui).

**Rezultatas** (2026-12-03, H2 su demonstraciniais duomenimis):

```
requests     92 executed, 0 failed
assertions  277 executed, 0 failed
```

## 7.2. Automatiniai testai

[`OrderRulesTest`](../../src/test/java/lt/ktu/restoranas/OrderRulesTest.java) – Spring Boot + MockMvc testai prieš
demonstracinius duomenis (H2): klientas gali atšaukti savo `PENDING` užsakymą, negali atšaukti jau gaminamo,
padavėjas negali keisti kitos vietos užsakymo ir kt.

```bash
./mvnw test       # Tests run: 4, Failures: 0, Errors: 0
```

---
← [6. Diegimas](6-Diegimas.md) · [8. Išvados](8-Isvados.md) →
