# 1. Sprendžiamo uždavinio aprašymas

## 1.1. Sistemos paskirtis

Projekto tikslas – sukurti sistemą restoranų tinklui, kuri palengvintų ne tik užsisakymo procesą klientams, bet ir
aptarnavimą bei darbo organizavimą pačiam restoranui.

Sistemą sudaro internetinė programa (React) ir REST API (Spring Boot), su kuriuo ji sąveikauja.

- **Viešoji dalis** pasiekiama visiems. Lankytojas pasirenka tinklo vietą („Kurioje vietoje valgysite?“), mato jos
  meniu, kainas, darbo laiką ir kontaktus, susideda krepšelį ir pateikia užsakymą. Prie staliuko sėdintis svečias
  nuskenuoja QR kodą – atsidaro tos vietos meniu, o užsakymas automatiškai priskiriamas jo staliukui.
- **Privačioji dalis** skirta restorano darbuotojams. **Padavėjas** mato savo vietos salės planą: kurie staliukai
  laisvi, kur laukia naujas užsakymas, kas paruošta nešti; keičia užsakymų būsenas ir įveda užsakymus už svečius.
  **Administratorius** papildomai valdo tinklo vietas, jų meniu ir staliukus, dėlioja salės planą.

Kiekvienas `Restaurant` įrašas – atskira tinklo vieta (filialas) su savo adresu, darbo laiku, meniu (kainos ir
prieinamumas gali skirtis), staliukais ir užsakymais. Pradiniai duomenys: tinklas „Smuklė“ su 3 vietomis
(Kaunas – Senamiestis, Kaunas – Laisvės al., Klaipėda).

## 1.2. Naudotojų rolės

| Rolė | Kas tai |
|---|---|
| Svečias | Neprisijungęs lankytojas |
| `CLIENT` | Užsiregistravęs klientas |
| `WAITER` | Padavėjas, priskirtas vienai tinklo vietai |
| `ADMIN` | Tinklo administratorius |

## 1.3. Funkciniai reikalavimai

Reikalavimai suformuluoti projekto aprašyme (0 lab.); stulpelyje „Įgyvendinimas“ – kur jie realizuoti.

### Neregistruotas naudotojas (svečias)

| # | Reikalavimas | Būsena | Įgyvendinimas |
|---|---|:-:|---|
| 1 | Peržiūrėti meniu | ✅ | `/vietos/:id`, `GET /restaurants/{id}/menu-items` |
| 2 | Pridėti prekes prie užsakymo | ✅ | Krepšelis (`CartProvider`, saugomas naršyklėje) |
| 3 | Redaguoti užsakymo sudėtį | ✅ | Kiekio keitimas ir šalinimas krepšelyje |
| 4 | Pridėti pastabą prie užsakymo (alergijos, pageidavimai) | ✅ | Laukas „Pastaba virtuvei“ → `note` |
| 5 | Prisijungti prie paskyros | ✅ | `/prisijungti`, `POST /auth/login` |
| 6 | Pateikti (patvirtinti) užsakymą | ✅ | `POST /restaurants/{id}/orders`, patvirtinimo modalas |
| 7 | Peržiūrėti restorano informaciją (adresą, darbo laiką, kontaktus) | ✅ | Vietos pasirinkimas, meniu puslapio antraštė, `/apie` |

### Registruotas naudotojas (`CLIENT`)

| # | Reikalavimas | Būsena | Įgyvendinimas |
|---|---|:-:|---|
| 1 | Atsijungti | ✅ | `POST /auth/logout` (anuliuojamas `refreshToken`) |
| 2 | Peržiūrėti meniu pagal kategorijas | ✅ | Kategorijų skirtukai, `?category=` |
| 3 | Peržiūrėti savo užsakymų istoriją | ✅ | `/mano-uzsakymai` – skiltis „Istorija“ |
| 4 | Stebėti aktyvaus užsakymo būsenos pasikeitimus | ✅ | Eigos juosta, atnaujinama kas 15 s |
| 5 | Atšaukti užsakymą, kol jis dar nepriimtas gaminti | ✅ | Leidžiama tik kol `PENDING` (kitaip 422) |
| 6 | Redaguoti savo profilio informaciją | ❌ | Neįgyvendinta – nėra profilio keitimo metodo |

### Administratorius (`ADMIN`)

| # | Reikalavimas | Būsena | Įgyvendinimas |
|---|---|:-:|---|
| 1 | Redaguoti restorano informaciją | ✅ | `/admin` → „Vietos informacija“, `PUT /restaurants/{id}` |
| 2 | Valdyti meniu: pridėti, redaguoti, pažymėti neprieinamu, pašalinti | ✅ | `/admin` → „Meniu“, `menu-items` CRUD, `available` |
| 3 | Valdyti staliukų sąrašą (pridėti, redaguoti, šalinti) | ✅ | `/admin` → „Staliukai“, `tables` CRUD |
| 4 | Peržiūrėti visus užsakymus | ✅ | `/admin` → „Užsakymai“ (filtras pagal būseną) |
| 5 | Keisti užsakymo būseną (priimtas, gaminamas, paruoštas, atiduotas / atšauktas) | ✅ | `PUT /orders/{id}` – `status` |
| 6 | Priskirti užsakymą konkrečiam staliukui | ✅ | `PUT /orders/{id}` – `tableNumber` |

### Įgyvendinta papildomai (be pradinių reikalavimų)

- **Restoranų tinklas:** kelios vietos, vietos pasirinkimas, kiekviena turi atskirą meniu, staliukus ir užsakymus; administratorius kuria ir trina vietas.
- **Padavėjo rolė (`WAITER`):** mato ir valdo tik savo vietos staliukus ir užsakymus, įveda užsakymus už svečius (`source = STAFF`).
- **Staliukų QR kodai:** kiekvienas staliukas turi QR kodą (PNG atsisiuntimas); jį nuskenavus užsakymas pažymimas `QR` ir priskiriamas staliukui.
- **Vizualus salės planas:** staliukai su forma, kėdėmis ir zonomis, nuspalvinti pagal būseną; administratorius juos tempia pele / pirštu arba rodyklėmis ir išsaugo vienu `PUT /tables/layout`.
- **Užsakymo šaltinis** (`QR` / `STAFF` / `ONLINE`), matomas personalui ženkleliais.

---
← [Pradžia](Home.md) · [2. Sistemos architektūra](2-Sistemos-architektura.md) →
