# Restorano užsakymų sistema „Smuklė“ – projekto wiki

**T120B165 Saityno taikomųjų programų projektavimas** · KTU Informatikos fakultetas · 2026
Autorius: Martynas Kvietelaitis · IFF-3/4

Restoranų tinklo užsakymų sistema: svečias pasirenka vietą, užsisako iš meniu (taip pat nuskenavęs staliuko QR kodą),
padavėjas mato savo vietos salės planą ir užsakymus, administratorius valdo vietas, meniu ir staliukus.

| | |
|---|---|
| Kodas | šis Git repozitorijus (`src/` – API, `frontend/` – naudotojo sąsaja) |
| API specifikacija (OpenAPI 3) | [`src/main/resources/static/api-spec.yaml`](../../src/main/resources/static/api-spec.yaml) · Swagger UI: `/swagger-ui.html` |
| Postman kolekcija | [`postman/restoranas.postman_collection.json`](../../postman/restoranas.postman_collection.json) |
| Veikianti sistema | _įrašyti debesyje įdiegtos sistemos adresą_ |

## Ataskaitos turinys

| # | Skyrius | Ataskaitos reikalavimas |
|---|---|---|
| 1 | [Sprendžiamo uždavinio aprašymas](1-Uzdavinio-aprasymas.md) | Sistemos paskirtis, funkciniai reikalavimai |
| 2 | [Sistemos architektūra](2-Sistemos-architektura.md) | UML diegimo diagrama, duomenų modelis |
| 3 | [Naudotojo sąsajos projektas](3-Naudotojo-sasaja.md) | Wireframe'ai ir juos atitinkančios realizacijos iškarpos |
| 4 | [API specifikacija](4-API-specifikacija.md) | OpenAPI (`api-spec.yaml`), kiekvieno metodo atsako kodai ir pavyzdžiai |
| 5 | [Autentifikacija ir autorizacija](5-Autentifikacija-ir-autorizacija.md) | JWT, rolės, teisių lentelė |
| 6 | [Diegimas](6-Diegimas.md) | Paleidimas lokaliai ir debesyje |
| 7 | [Testavimas](7-Testavimas.md) | Postman kolekcija, automatiniai testai |
| 8 | [Išvados](8-Isvados.md) | Projekto išvados |

API metodai pagal resursą: [Autentifikacija](API-Autentifikacija.md) · [Restoranai](API-Restoranai.md) ·
[Meniu](API-Meniu.md) · [Staliukai ir QR](API-Staliukai.md) · [Užsakymai](API-Uzsakymai.md)

## Laboratoriniai darbai

| Darbas | Kas padaryta | Kur aprašyta |
|---|---|---|
| **0. Projekto aprašas** | Paskirtis, funkciniai reikalavimai, architektūra, technologijų pasirinkimas | [1](1-Uzdavinio-aprasymas.md), [2](2-Sistemos-architektura.md) |
| **1. REST API** | 4 hierarchiškai susiję resursai (restoranas → meniu / staliukai → užsakymai → punktai), CRUD, hierarchiniai metodai, PostgreSQL su pradiniais duomenimis, prasmingi atsako kodai (200, 201, 204, 400, 404, 409, 415, 422), OpenAPI, Postman demonstracija | [4](4-API-specifikacija.md), [7](7-Testavimas.md) |
| **2. Autentifikacija ir autorizacija** | JWT (rolė žetone), `refreshToken` rotacija, 3 rolės + svečias, savininko ir darbo vietos taisyklės, 401 / 403 | [5](5-Autentifikacija-ir-autorizacija.md) |
| **3. Naudotojo sąsaja ir diegimas** | Wireframe'ai, React SPA (responsive, modalai, animacijos, prieinamumas), diegimas debesyje (Docker Compose + serverio Caddy, HTTPS) | [3](3-Naudotojo-sasaja.md), [6](6-Diegimas.md) |

## Technologijos

- **Serveris:** Java 21 · Spring Boot 3.5 · Spring Data JPA · Spring Security (OAuth2 Resource Server, JWT) · Flyway · PostgreSQL 17
- **Naudotojo sąsaja:** React 19 · Vite · React Router 7 · Tailwind CSS 4 · Lucide ikonos · `qrcode`
- **Diegimas:** Docker Compose (API + PostgreSQL) · serverio Caddy 2 (statiniai failai, reverse proxy, automatinis HTTPS)
