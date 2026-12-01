/**
 * Dish photos (public/img/dishes) – all from Wikimedia Commons under free licenses.
 * Matched by dish name; dishes without a photo fall back to a plain placeholder.
 */
const C = 'https://commons.wikimedia.org/wiki/File:'

export const PHOTOS = [
  { match: /cepelin/i, src: '/img/dishes/cepelinai.jpg', author: 'Diliff', license: 'CC BY-SA 3.0', page: `${C}Cepelinai_1,_Vilnius,_Lithuania_-_Diliff.jpg` },
  { match: /šaltibarš/i, src: '/img/dishes/saltibarsciai.jpg', author: 'Bdx', license: 'CC0', page: `${C}Šaltibarščiai,_Pirmas_blynas,_Vilnius,_June_2026.jpg` },
  { match: /kibin/i, src: '/img/dishes/kibinai.jpg', author: 'Silar', license: 'CC BY-SA 4.0', page: `${C}02021_0718_Lithuanian_pastries,_Kibinai.jpg` },
  { match: /vėdar/i, src: '/img/dishes/vedarai.jpg', author: 'Silar', license: 'CC BY-SA 4.0', page: `${C}02017_0072_Kartoffelwurst_mit_Sauerkraut,_Litauische_Küche_in_Schlesien.jpg` },
  { match: /šakot/i, src: '/img/dishes/sakotis.jpg', author: 'Sven Teschke', license: 'CC BY-SA 3.0 DE', page: `${C}Šakotis_3799.jpg` },
  { match: /gira/i, src: '/img/dishes/gira.jpg', author: 'Liftarn', license: 'CC BY 2.5', page: `${C}Glass-of-kvass.jpg` },
  { match: /kepta duona/i, src: '/img/dishes/kepta-duona.jpg', author: 'Bernt Rostad', license: 'CC BY 2.0', page: `${C}Alaus_Namai3.jpg` },
  { match: /silk/i, src: '/img/dishes/silke.jpg', author: 'Jessica from Hove', license: 'CC BY 2.0', page: `${C}Herring_with_sour_cream_and_onion_and_fried_potato.jpg` },
  { match: /žuvienė/i, src: '/img/dishes/zuviene.jpg', author: 'JIP', license: 'CC BY-SA 3.0', page: `${C}Fish_soup_in_Pori.jpg` },
  { match: /rūkyt/i, src: '/img/dishes/rukyta-zuvis.jpg', author: 'Bernt Rostad', license: 'CC BY 2.0', page: `${C}Smoked_fish_in_Nida.jpg` },
]

export const HERO_PHOTO = { src: '/img/hero.jpg', author: 'Diliff', license: 'CC BY-SA 3.0', page: `${C}Cepelinai_2,_Vilnius,_Lithuania_-_Diliff.jpg` }

export const photoFor = (name = '') => PHOTOS.find((p) => p.match.test(name))?.src ?? null
