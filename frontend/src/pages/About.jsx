import { Page, PageHeader } from '../components/Layout'

export function About() {
  return (
    <Page>
      <PageHeader eyebrow="Apie mus" title="Šeimos receptai nuo 1998-ųjų">
        „Smuklė“ prasidėjo nuo vienos nedidelės salės Kauno senamiestyje. Šiandien turime tris vietas, bet cepelinus vis dar lipdome rankomis.
      </PageHeader>
      <div className="grid gap-10 md:grid-cols-12">
        <img src="/img/hero.svg" alt="Tradicinių patiekalų iliustracija" width="560" height="420" className="rounded-xl md:col-span-6" />
        <div className="grid content-start gap-6 md:col-span-6">
          {[
            ['Ką gaminame', 'Cepelinus, šaltibarščius, kibinus, vėdarus ir kitus lietuviškus patiekalus. Klaipėdoje – ir žuvį iš vietinių žvejų.'],
            ['Iš kur produktai', 'Bendradarbiaujame su ūkininkais iš Kauno ir Klaipėdos apylinkių. Meniu keičiasi kartu su sezonu.'],
            ['Kaip užsakyti', 'Atsisėskite, pasirinkite meniu savo telefone, nurodykite staliuko numerį – ir viskas. Užsiregistravę matysite užsakymo būseną realiu laiku.'],
          ].map(([t, d]) => (
            <section key={t}>
              <h2 className="text-xl font-semibold">{t}</h2>
              <p className="mt-1.5 text-muted-foreground">{d}</p>
            </section>
          ))}
        </div>
      </div>
    </Page>
  )
}
