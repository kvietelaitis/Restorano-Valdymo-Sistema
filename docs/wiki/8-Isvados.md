# 8. Išvados

1. **Sukurta veikianti restoranų tinklo užsakymų sistema** – REST API (Java 21, Spring Boot 3.5, PostgreSQL) ir React
   naudotojo sąsaja. Įgyvendinti visi projekto aprašyme numatyti svečio ir administratoriaus funkciniai reikalavimai,
   o iš registruoto naudotojo reikalavimų – visi, išskyrus profilio informacijos redagavimą
   ([1.3](1-Uzdavinio-aprasymas.md#13-funkciniai-reikalavimai)).
2. **API suprojektuotas pagal REST principus:** 4 hierarchiškai susiję resursai (restoranas → meniu punktai / staliukai
   → užsakymai → užsakymo punktai), 29 metodai, vienodas klaidų formatas ir prasmingi atsako kodai. Aiškiai atskirta
   400 (neteisinga užklausos forma) nuo 422 (teisinga forma, bet netinkamos reikšmės) ir 401 (nežinoma, kas kreipiasi)
   nuo 403 (žinoma, bet neturi teisės). API aprašytas OpenAPI 3 specifikacija (`api-spec.yaml`), kurią rodo Swagger UI.
3. **Autentifikacija be serverio sesijų:** trumpai galiojantis JWT su role žetone ir ilgiau galiojantis `refreshToken`,
   saugomas tik maišos pavidalu ir keičiamas kiekvieną kartą (rotacija). Teisės tikrinamos dviem lygiais: rolės –
   saugumo konfigūracijoje pagal kelią ir metodą, savininko ir darbo vietos taisyklės – servisuose. Taip naujas
   padavėjo vaidmuo (tik savo vieta) pridėtas nekeičiant esamų rolių taisyklių.
4. **Verslo taisyklės serveryje, ne naršyklėje:** užsakymo šaltinį (`QR` / `STAFF` / `ONLINE`) nustato serveris, kainos ir
   pavadinimai nukopijuojami užsakymo metu (vėlesni meniu pakeitimai nekeičia istorijos), salės plano išsaugojimas
   atominis. Naudotojo sąsaja tik slepia nepasiekiamus veiksmus.
5. **Naudotojo sąsaja** atitinka sąsajos reikalavimus: suprojektuoti 7 langų wireframe'ai (desktop ir mobile),
   responsive išdėstymas su 768 px lūžio tašku, modaliniai langai, animacijos su `prefers-reduced-motion`,
   prieinamumas (semantinės žymos, `aria-*`, klaviatūros valdymas, įskaitant staliukų stumdymą rodyklėmis).
6. **Diegimas** paprastas ir atkartojamas: API ir DB – Docker konteineriai, API pasiekiamas tik iš paties serverio;
   serverio Caddy aptarnauja React programą, peradresuoja `/api` ir automatiškai gauna HTTPS sertifikatą. Tas pats
   adresas naršyklei ir API pašalina CORS poreikį.
7. **Kokybė patikrinta automatiškai:** Postman kolekcija (92 užklausos, 277 patikrinimai) apima visus metodus ir klaidų
   atvejus ir gali būti kartojama; JUnit testai tikrina užsakymų teisių taisykles.

**Galimi patobulinimai:** profilio redagavimas (`PUT /auth/me`), užsakymų atnaujinimas realiu laiku (WebSocket / SSE
vietoje periodinio užklausimo), daugiau automatinių testų (servisų ir naudotojo sąsajos), mokėjimas internetu.

---
← [7. Testavimas](7-Testavimas.md) · [Pradžia](Home.md)
