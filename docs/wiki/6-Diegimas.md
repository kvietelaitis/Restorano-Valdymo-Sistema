# 6. Diegimas

## 6.1. Paleidimas kuriant

| Būdas | Komandos | Pastabos |
|---|---|---|
| **A. Docker** (API + PostgreSQL) | `docker compose up --build` | API – `:8080`, DB – `:5432` |
| **B. Lokaliai su PostgreSQL konteineryje** | `docker compose up -d db` → `./mvnw spring-boot:run` | |
| **C. Be Docker** (H2 atmintyje) | `./mvnw spring-boot:run -Dspring-boot.run.profiles=h2` | Greitam bandymui; duomenys dingsta sustabdžius |
| **Naudotojo sąsaja** | `cd frontend && npm install && npm run dev` | `http://localhost:5173`, `/api` peradresuojama į `:8080` |

Paleidus su tuščia DB, ji automatiškai užpildoma demonstraciniais duomenimis (`DataSeeder`): 5 vietos, 35 staliukai,
26 meniu punktai, 14 užsakymų, 9 naudotojai. Išjungti – `--app.seed=false`; pradėti iš naujo su PostgreSQL –
`docker compose down -v`.

### Aplinkos kintamieji

| Kintamasis | Numatyta | Paskirtis |
|---|---|---|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | `localhost:5432/restoranas` | DB prisijungimas |
| `PORT` | `8080` | Serverio prievadas |
| `JWT_SECRET` | kūrimo raktas | JWT pasirašymo raktas (≥ 32 simboliai) – **produkcijoje būtina pakeisti** |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL` | `15m` / `7d` | Žetonų galiojimas |

## 6.2. Diegimas debesyje

Produkcinė konfigūracija – [`docker-compose.prod.yml`](../../docker-compose.prod.yml): `db` (PostgreSQL) → `api`
(Spring Boot). API prievadas atidarytas tik `127.0.0.1:${API_PORT:-8080}`, todėl iš interneto jis nepasiekiamas.
Serveryje jau veikiantis **Caddy** aptarnauja sukompiliuotą React programą ir `/api` peradresuoja į API
([svetainės blokas `deploy/Caddyfile`](../../deploy/Caddyfile)), žr. [diegimo diagramą](2-Sistemos-architektura.md#21-diegimo-diagrama-uml).

```bash
# 1. Serveryje jau veikia Caddy (80 / 443). Įdiegti Docker, jei jo nėra
curl -fsSL https://get.docker.com | sh && sudo usermod -aG docker $USER && newgrp docker
# 2. Kodas ir konfigūracija
git clone https://github.com/kvietelaitis/Restorano-Valdymo-Sistema.git && cd Restorano-Valdymo-Sistema
cp .env.example .env            # POSTGRES_PASSWORD, JWT_SECRET (openssl rand -base64 48), API_PORT
# 3. API + DB (API klausosi tik 127.0.0.1:8080)
docker compose -f docker-compose.prod.yml up -d --build
# 4. React programa: sukompiliuoti (Node nereikia – naudojamas konteineris) ir nukopijuoti Caddy'ui
docker run --rm -v "$PWD/frontend":/app -w /app node:22-alpine sh -c "npm ci && npm run build"
sudo mkdir -p /var/www/smukle && sudo rsync -a --delete frontend/dist/ /var/www/smukle/
# 5. Caddy: įtraukti deploy/Caddyfile svetainės bloką (pakeisti domeną) ir perkrauti
sudo systemctl reload caddy
```

Atnaujinimas: `git pull`, tada 3 ir 4 žingsniai (Caddy perkrauti nereikia).

`deploy/Caddyfile` bloke pakeisti `smukle.example.com` savo domenu (arba `<ip-su-brūkšneliais>.sslip.io` – nemokamas
DNS pagal IP, domeno nereikia); Caddy automatiškai gauna HTTPS sertifikatą. Jei `API_PORT` pakeistas, pakeisti ir
`reverse_proxy` adresą. Blokas papildomai įjungia `gzip` / `zstd` suspaudimą, ilgą `assets/*` talpinimą (`immutable`)
ir antraštes `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`.

**Įdiegta:** _įrašyti adresą ir debesų paslaugą (pvz. `https://…sslip.io`, AWS EC2)_

---
← [5. Autentifikacija ir autorizacija](5-Autentifikacija-ir-autorizacija.md) · [7. Testavimas](7-Testavimas.md) →
