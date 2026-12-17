// The pages build.mjs writes, and the example builds shown on the homepage.
import { lowestPrice, money } from '../docs/js/pricing.js';

const from = money(lowestPrice());

export const PAGES = [
  {
    file: 'index.html', src: 'home.html', nav: 'home',
    title: 'The Salon | A coffee and tea console, made to order by Selections',
    ogTitle: 'The Salon: a coffee and tea console, made to order',
    description: `The Salon is a coffee and tea console in reeded wood, stone and brass, made to order by Selections in Mississauga. Configure yours in 3D and see the price as you choose. From ${from}.`,
    search: 'The website for The Salon, a made-to-order coffee and tea console by Selections, a Mississauga millwork workshop. The homepage shows the piece, its fitted drawer inserts, materials with prices, six example builds, three sizes and how ordering works, with pages for luxury homes and hospitality, terms and a privacy policy. A 3D configurator shows a running price. A furniture product website and product configurator.'
  },
  {
    file: 'configure.html', src: 'configure.html', nav: 'configure', shell: 'bare', bodyClass: 'cfg-page',
    title: 'Configure The Salon | Selections',
    description: `Choose the size, wood, stone, metal and layout of your Salon on a 3D model and see the price update with every choice. From ${from}.`,
    search: 'The configurator for The Salon, a made-to-order coffee and tea console by Selections. Choose size, wood, stone, metal and layout on a live 3D model, watch the total update, open an itemised breakdown, and finish on a summary with a Pay here button and the build to copy or email. A 3D product configurator.'
  },
  {
    file: 'luxury-homes.html', src: 'luxury-homes.html', nav: 'homes',
    title: 'The Salon for luxury homes | Selections',
    description: 'A coffee and tea console for the kitchen, dining room or library, made to order in five woods, four stones and five metals by Selections in Mississauga.',
    search: 'A page about The Salon coffee and tea console in luxury homes: kitchen, dining room and library settings, fitted drawers, a recommended build with its price, and a link to configure it.'
  },
  {
    file: 'hospitality.html', src: 'hospitality.html', nav: 'hospitality',
    title: 'The Salon for hospitality | Selections',
    description: 'A made-to-order coffee and tea console for hotel suites, lounges and restaurant dining rooms, specified to your scheme and built by Selections in Mississauga.',
    search: 'A page about The Salon coffee and tea console for hotels, lounges and restaurants: suites, tableside coffee and tea service in a dining room, finishes matched to a scheme, ordering several pieces, a recommended build with its price, and trade contact details.'
  },
  {
    file: 'terms.html', src: 'terms.html', nav: 'terms', house: false, note: false,
    title: 'Terms of sale and use | Selections',
    description: 'The terms that apply to this website and to orders for The Salon, a made-to-order coffee and tea console by Selections.',
    search: 'The terms of sale and website use for The Salon by Selections: ordering, payment, delivery, changes and cancellation, materials and care. A legal page.'
  },
  {
    file: 'privacy.html', src: 'privacy.html', nav: 'privacy', house: false, note: false,
    title: 'Privacy policy | Selections',
    description: 'How Selections collects, uses and protects personal information on this website and when you order The Salon.',
    search: 'The privacy policy for The Salon by Selections: what personal information is collected, why, who it is shared with, how long it is kept and how to ask about it. A legal page.'
  }
];

// Each example opens in the configurator with these choices. The price is worked out from the catalog.
export const EXAMPLES = [
  { img: 'build-1.jpg', name: 'Black walnut, Verde Alpi, black nickel', meta: 'Standard, two drawers, on casters',
    alt: 'The Salon in black walnut with a green marble top and black nickel metal, on casters',
    build: 'size=standard&wood=walnut&stone=verde&metal=nickel&drawers=2&casters=exposed' },
  { img: 'build-2.jpg', name: 'Black walnut, Nero Marquina, brushed bronze', meta: 'Standard, two drawers, concealed plinth',
    alt: 'The Salon in black walnut with a black marble top and bronze metal, on a recessed plinth',
    build: 'size=standard&wood=walnut&stone=nero&metal=bronze&drawers=2&casters=concealed' },
  { img: 'build-3.jpg', name: 'Smoked oak, Calacatta Viola, brushed bronze', meta: 'Standard, two drawers, on casters',
    alt: 'The Salon in smoked oak with a white and burgundy marble top and bronze metal, on casters',
    build: 'size=standard&wood=smoked&stone=viola&metal=bronze&drawers=2&casters=exposed' },
  { img: 'build-4.jpg', name: 'Natural oak, Verde Alpi, aged brass', meta: 'Standard, two drawers, concealed plinth',
    alt: 'The Salon in natural oak with a green marble top and aged brass metal, on a recessed plinth',
    build: 'size=standard&wood=oak&stone=verde&metal=brass&drawers=2&casters=concealed' },
  { img: 'build-5.jpg', name: 'Macassar ebony, Nero Marquina, black nickel', meta: 'Standard, two drawers, concealed plinth',
    alt: 'The Salon in striped Macassar ebony with a black marble top and black nickel metal, on a recessed plinth',
    build: 'size=standard&wood=macassar&stone=nero&metal=nickel&drawers=2&casters=concealed' },
  { img: 'build-6.jpg', name: 'Black walnut, Taj Mahal, burnished bronze', meta: 'Standard, two drawers, concealed plinth',
    alt: 'The Salon in black walnut with a cream quartzite top and dark bronze metal, on a recessed plinth',
    build: 'size=standard&wood=walnut&stone=taj&metal=burnished&drawers=2&casters=concealed' }
];
