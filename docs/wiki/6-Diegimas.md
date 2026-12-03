# 6. Diegimas

## 6.1. Paleidimas kuriant

| Būdas | Komandos | Pastabos |
|---|---|---|
| **A. Docker** (API + PostgreSQL) | `docker compose up --build` | API – `:8080`, DB – `:5432` |
| **B. Lokaliai su PostgreSQL konteineryje** | `docker compose up -d db` → `./mvnw spring-boot:run` | |
| **C. Be Docker** (H2 atmintyje) | `./mvnw spring-boot:run -Dspring-boot.run.profiles=h2` | Greitam bandymui; duomenys dingsta sustabdžius |
| **Naudotojo sąsaja** | `cd frontend && npm install && npm run dev` | `http://localhost:5173`, `/api` peradresuojama į `:8080` |

Paleidus su tuščia DB, ji automatiškai užpildoma demonstraciniais duomenimis (`DataSeeder`): 3 vietos, 24 staliukai,
15 meniu punktų, 10 užsakymų, 7 naudotojai. Išjungti – `--app.seed=false`; pradėti iš naujo su PostgreSQL –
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
(Spring Boot) → `web` (Caddy su sukompiliuota React programa). Į internetą atidarytas tik Caddy (80 / 443),
žr. [diegimo diagramą](2-Sistemos-architektura.md#21-diegimo-diagrama-uml).

Tinka bet kuri debesų VM (AWS EC2, Azure VM, Google Compute Engine; pakanka 1 vCPU / 1–2 GB RAM, Ubuntu 24.04):

```bash
# 1. VM: atidaryti 22, 80, 443 prievadus (security group / firewall)
# 2. Įdiegti Docker
curl -fsSL https://get.docker.com | sh && sudo usermod -aG docker $USER && newgrp docker
# 3. Kodas ir konfigūracija
git clone https://github.com/kvietelaitis/Restorano-Valdymo-Sistema.git && cd Restorano-Valdymo-Sistema
cp .env.example .env
#   POSTGRES_PASSWORD, JWT_SECRET (openssl rand -base64 48)
#   SITE_ADDRESS=<vm-ip-su-brūkšneliais>.sslip.io  -> automatinis HTTPS be domeno (pvz. 34-118-20-5.sslip.io)
# 4. Paleisti
docker compose -f docker-compose.prod.yml up -d --build
```

Atnaujinimas: `git pull && docker compose -f docker-compose.prod.yml up -d --build`.

| `SITE_ADDRESS` | Rezultatas |
|---|---|
| `:80` | Paprastas HTTP serverio IP adresu |
| `smukle.example.com` | Domenas, nukreiptas į serverį – Caddy automatiškai gauna Let's Encrypt sertifikatą |
| `1-2-3-4.sslip.io` | Nemokamas DNS pagal IP (domeno nereikia), taip pat su HTTPS |

Caddy papildomai: `gzip` / `zstd` suspaudimas, ilgas `assets/*` talpinimas (`immutable`), antraštės
`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`.

**Įdiegta:** _įrašyti adresą ir debesų paslaugą (pvz. `https://…sslip.io`, AWS EC2)_

---
← [5. Autentifikacija ir autorizacija](5-Autentifikacija-ir-autorizacija.md) · [7. Testavimas](7-Testavimas.md) →
