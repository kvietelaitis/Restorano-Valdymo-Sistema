import { Page, PageHeader } from '../components/Layout'
import { HERO_PHOTO, PHOTOS } from '../lib/photos'

const names = {
  cepelinai: 'Cepelinai', saltibarsciai: 'Šaltibarščiai', kibinai: 'Kibinai', vedarai: 'Vėdarai', sakotis: 'Šakotis',
  gira: 'Gira', 'kepta-duona': 'Kepta duona', silke: 'Silkė', zuviene: 'Žuvienė', 'rukyta-zuvis': 'Rūkyta žuvis',
}

export function About() {
  return (
    <Page>
      <PageHeader title="Apie mus" />
      <div className="grid gap-10 md:grid-cols-12">
        <div className="photo self-start md:col-span-5">
          <img src="/img/dishes/kibinai.jpg" alt="Kibinai pintinėje" width="900" height="596" className="w-full" />
        </div>
        <div className="grid content-start gap-6 md:col-span-7">
          <p className="text-lg">
            „Smuklė“ atidaryta 1998 m. Kauno senamiestyje. Dabar turime penkis restoranus – du Kaune ir po vieną Klaipėdoje, Vilniuje ir Šiauliuose.
            Cepelinus vis dar lipdome rankomis.
          </p>
          {[
            ['Ką gaminame', 'Cepelinus, šaltibarščius, kibinus, vėdarus ir kitus lietuviškus patiekalus. Klaipėdoje – ir žuvį iš vietinių žvejų.'],
            ['Produktai', 'Bulves, mėsą ir pieną perkame iš ūkininkų Kauno ir Klaipėdos apylinkėse. Meniu keičiasi pagal sezoną.'],
            ['Užsakymai', 'Meniu galite peržiūrėti telefone ir užsakyti nurodę staliuko numerį arba nuskenavę QR kodą. Prisijungę matysite užsakymo būseną.'],
          ].map(([t, d]) => (
            <section key={t}>
              <h2 className="text-xl font-bold">{t}</h2>
              <p className="mt-1 text-muted-foreground">{d}</p>
            </section>
          ))}
        </div>
      </div>

      <section id="nuotraukos" className="mt-16 scroll-mt-24 border-t border-input pt-6 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">Nuotraukos</h2>
        <p className="mt-1">Visos nuotraukos – iš Wikimedia Commons, naudojamos pagal nurodytas licencijas.</p>
        <ul className="mt-3 grid gap-1 sm:grid-cols-2">
          {[{ ...HERO_PHOTO, label: 'Pradžios puslapis' }, ...PHOTOS].map((p) => (
            <li key={p.src}>
              {p.label ?? names[p.src.split('/').pop().replace('.jpg', '')]}:{' '}
              <a href={p.page} target="_blank" rel="noreferrer" className="underline hover:text-foreground">{p.author}</a>, {p.license}
            </li>
          ))}
        </ul>
      </section>
    </Page>
  )
}
