// Sample Berlin dataset. Restaurant names are fictional; addresses use real
// Berlin streets. The in-memory store is built from this on every start, so
// restarting the server resets the data (SPEC FR-5).

import type { Seed } from '../repositories/store.js';

const dishes: Seed['dishes'] = [
  {
    id: 1,
    name: 'Biang Biang Noodles',
    description:
      'Wide hand-pulled Shaanxi noodles with chili oil, garlic and black vinegar.',
  },
  {
    id: 2,
    name: 'Currywurst',
    description:
      'Sliced pork sausage with curried ketchup, usually with fries.',
  },
  {
    id: 3,
    name: 'Dan Dan Noodles',
    description: 'Sichuan noodles with spicy minced pork and preserved greens.',
  },
  {
    id: 4,
    name: 'Döner Kebab',
    description: 'Shaved spit-roasted meat in toasted flatbread with salad.',
  },
  { id: 5, name: 'Käsespätzle' },
  {
    id: 6,
    name: 'Khachapuri Adjaruli',
    description:
      'Georgian boat-shaped cheese bread topped with egg and butter.',
  },
  {
    id: 7,
    name: 'Lahmacun',
    description: 'Thin flatbread with spiced minced lamb, rolled with herbs.',
  },
  {
    id: 8,
    name: 'Pho Bo',
    description: 'Vietnamese beef noodle soup with a long-simmered broth.',
  },
  {
    id: 9,
    name: 'Tonkotsu Ramen',
    description: 'Rich pork-bone broth ramen with chashu and soft egg.',
  },
  {
    id: 10,
    name: 'Xiao Long Bao',
    description: 'Steamed soup dumplings with pork filling.',
  },
];

const restaurants: Seed['restaurants'] = [
  {
    id: 1,
    name: 'Red Lantern Noodle Bar',
    address: 'Oranienstraße 12, 10999 Berlin',
  },
  {
    id: 2,
    name: 'Spree Hand-Pull Kitchen',
    address: 'Kantstraße 88, 10627 Berlin',
  },
  {
    id: 3,
    name: 'Neukölln Noodle Club',
    address: 'Weserstraße 41, 12045 Berlin',
  },
  { id: 4, name: 'Silk Road Canteen', address: 'Torstraße 130, 10119 Berlin' },
  {
    id: 5,
    name: 'Brücken-Imbiss',
    address: 'Warschauer Straße 6, 10243 Berlin',
  },
  { id: 6, name: 'Hasenheide Grill', address: 'Hermannplatz 3, 10967 Berlin' },
  { id: 7, name: 'Tbilisi Table', address: 'Danziger Straße 59, 10435 Berlin' },
  {
    id: 8,
    name: 'Mauerpark Ramen-ya',
    address: 'Eberswalder Straße 22, 10437 Berlin',
  },
  {
    id: 9,
    name: 'Wedding Pho Corner',
    address: 'Müllerstraße 147, 13353 Berlin',
  },
  // Seeded restaurants may lack an address (SPEC §4).
  { id: 10, name: 'Alpenstube Prenzlauer Berg' },
];

// [id, dish_id, restaurant_id]. Lahmacun (7) has no offerings, and some
// offerings have no reviews, to exercise the empty and unrated states.
const offerings: Seed['offerings'] = (
  [
    [1, 1, 2],
    [2, 1, 1],
    [3, 1, 4],
    [4, 1, 3],
    [5, 1, 9],
    [6, 2, 5],
    [7, 2, 6],
    [8, 3, 1],
    [9, 3, 3],
    [10, 3, 4],
    [11, 4, 6],
    [12, 4, 5],
    [13, 5, 10],
    [14, 6, 7],
    [15, 8, 9],
    [16, 8, 8],
    [17, 9, 8],
    [18, 9, 3],
    [19, 10, 4],
    [20, 10, 2],
  ] as const
).map(([id, dish_id, restaurant_id]) => ({ id, dish_id, restaurant_id }));

// [dish_offering_id, score, date, text?]. Scores are whole numbers from 1 to
// 11; scores of 1 to 3 always have text (SPEC FR-4). For biang biang noodles
// (dish 1): Spree has median 9; Red Lantern and Neukölln both have median 8,
// and Red Lantern's higher mean ranks it first; Silk Road has only 2 reviews
// (not enough to rank); Wedding Pho has none.
const reviewData: [number, number, string, string?][] = [
  [1, 11, '2026-11-12', 'Perfect chew, and the chili oil is outrageous.'],
  [1, 9, '2026-11-03'],
  [1, 10, '2026-10-28', 'Noodles pulled to order, generous chili oil.'],
  [1, 9, '2026-10-15'],
  [1, 11, '2026-10-02', 'The best I have had outside Xi’an.'],
  [1, 8, '2026-09-20'],
  [1, 9, '2026-09-11'],
  [2, 8, '2026-11-10', 'Great chew; a little too much vinegar for me.'],
  [2, 9, '2026-10-30'],
  [2, 8, '2026-10-21', 'Ask for extra garlic.'],
  [2, 7, '2026-10-05'],
  [2, 9, '2026-09-25'],
  [2, 10, '2026-09-14'],
  [3, 9, '2026-11-08', 'Surprisingly good for a canteen.'],
  [3, 8, '2026-10-19'],
  [4, 8, '2026-11-01'],
  [4, 8, '2026-10-12', 'Solid and generous.'],
  [4, 3, '2026-09-29', 'Overcooked noodles and almost no sauce.'],
  [4, 9, '2026-09-18'],
  [6, 8, '2026-11-11', 'Proper crispy fries.'],
  [6, 7, '2026-10-26'],
  [6, 8, '2026-10-14'],
  [6, 9, '2026-09-30'],
  [7, 6, '2026-11-02'],
  [7, 7, '2026-10-09', 'Fine late at night.'],
  [8, 8, '2026-11-06'],
  [8, 9, '2026-10-24', 'Properly numbing.'],
  [8, 8, '2026-10-01'],
  [9, 7, '2026-11-04'],
  [11, 9, '2026-11-09', 'Fresh bread, great sauce.'],
  [11, 8, '2026-10-27'],
  [11, 11, '2026-10-08', 'Life-changing at 2 a.m.'],
  [11, 9, '2026-09-21'],
  [12, 7, '2026-11-05'],
  [12, 8, '2026-10-11'],
  [12, 2, '2026-09-28', 'The meat was dry and the bread was stale.'],
  [13, 8, '2026-11-07', 'Huge portion with crispy onions.'],
  [13, 7, '2026-10-18'],
  [13, 8, '2026-10-04'],
  [14, 11, '2026-11-12', 'Mix the egg in straight away.'],
  [14, 10, '2026-10-29'],
  [14, 11, '2026-10-10', 'Worth the trip across town.'],
  [15, 9, '2026-11-03', 'Clear, fragrant broth.'],
  [15, 8, '2026-10-22'],
  [15, 9, '2026-10-06'],
  [17, 9, '2026-11-10'],
  [17, 10, '2026-10-31', 'Rich broth, perfect egg.'],
  [17, 9, '2026-10-16'],
  [17, 11, '2026-10-03', 'Biáng biáng-level ramen, if that is a thing.'],
  [18, 7, '2026-11-01'],
  [18, 6, '2026-10-13'],
  [19, 8, '2026-11-08', 'Thin skins, lots of soup.'],
  [19, 9, '2026-10-20'],
  [19, 8, '2026-10-07'],
  [20, 8, '2026-11-02'],
];

const reviews: Seed['reviews'] = reviewData.map(
  ([dish_offering_id, score, date, text], index) => ({
    id: index + 1,
    dish_offering_id,
    score,
    ...(text !== undefined && { text }),
    created_at: `${date}T12:00:00Z`,
  }),
);

export const seed: Seed = { dishes, restaurants, offerings, reviews };
