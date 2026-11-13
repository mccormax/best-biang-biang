// Temporary sample data used until the backend endpoints exist.
// Restaurant names are fictional; addresses use real Berlin streets.
// Shapes are exactly what the API returns (see docs/openapi.yaml).
// Offerings are listed already ranked, as the API will return them
// (highest average first, ties by review count then name, unrated last).

import type { DishList, OfferingSummaryList, Restaurant } from '../types/api';

export const mockDishList: DishList = {
  items: [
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
      description:
        'Sichuan noodles with spicy minced pork and preserved greens.',
    },
    {
      id: 4,
      name: 'Döner Kebab',
      description: 'Shaved spit-roasted meat in toasted flatbread with salad.',
    },
    {
      id: 5,
      name: 'Käsespätzle',
    },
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
  ],
};

const restaurants = {
  redLantern: {
    id: 1,
    name: 'Red Lantern Noodle Bar',
    address: 'Oranienstraße 12, 10999 Berlin',
  },
  spreeHandPull: {
    id: 2,
    name: 'Spree Hand-Pull Kitchen',
    address: 'Kantstraße 88, 10627 Berlin',
  },
  noodleClub: {
    id: 3,
    name: 'Neukölln Noodle Club',
    address: 'Weserstraße 41, 12045 Berlin',
  },
  silkRoad: {
    id: 4,
    name: 'Silk Road Canteen',
    address: 'Torstraße 130, 10119 Berlin',
  },
  brueckeImbiss: {
    id: 5,
    name: 'Brücken-Imbiss',
    address: 'Warschauer Straße 6, 10243 Berlin',
  },
  hasenheideGrill: {
    id: 6,
    name: 'Hasenheide Grill',
    address: 'Hermannplatz 3, 10967 Berlin',
  },
  tbilisiTable: {
    id: 7,
    name: 'Tbilisi Table',
    address: 'Danziger Straße 59, 10435 Berlin',
  },
  mauerparkRamen: {
    id: 8,
    name: 'Mauerpark Ramen-ya',
    address: 'Eberswalder Straße 22, 10437 Berlin',
  },
  weddingPho: {
    id: 9,
    name: 'Wedding Pho Corner',
    address: 'Müllerstraße 147, 13353 Berlin',
  },
  alpenStube: {
    id: 10,
    name: 'Alpenstube Prenzlauer Berg',
  },
} satisfies Record<string, Restaurant>;

export const mockOfferingListsByDishId: Record<number, OfferingSummaryList> = {
  1: {
    items: [
      {
        id: 1,
        restaurant: restaurants.spreeHandPull,
        average_score: 8.9,
        review_count: 14,
      },
      {
        id: 2,
        restaurant: restaurants.redLantern,
        average_score: 8.4,
        review_count: 21,
      },
      {
        id: 3,
        restaurant: restaurants.silkRoad,
        average_score: 8.4,
        review_count: 6,
      },
      {
        id: 4,
        restaurant: restaurants.noodleClub,
        average_score: 7.2,
        review_count: 9,
      },
      {
        id: 5,
        restaurant: restaurants.weddingPho,
        average_score: null,
        review_count: 0,
      },
    ],
  },
  2: {
    items: [
      {
        id: 6,
        restaurant: restaurants.brueckeImbiss,
        average_score: 7.8,
        review_count: 32,
      },
      {
        id: 7,
        restaurant: restaurants.hasenheideGrill,
        average_score: 6.5,
        review_count: 11,
      },
    ],
  },
  3: {
    items: [
      {
        id: 8,
        restaurant: restaurants.redLantern,
        average_score: 8.1,
        review_count: 7,
      },
      {
        id: 9,
        restaurant: restaurants.noodleClub,
        average_score: 7.6,
        review_count: 3,
      },
      {
        id: 10,
        restaurant: restaurants.silkRoad,
        average_score: null,
        review_count: 0,
      },
    ],
  },
  4: {
    items: [
      {
        id: 11,
        restaurant: restaurants.hasenheideGrill,
        average_score: 8.6,
        review_count: 40,
      },
      {
        id: 12,
        restaurant: restaurants.brueckeImbiss,
        average_score: 7.4,
        review_count: 18,
      },
    ],
  },
  5: {
    items: [
      {
        id: 13,
        restaurant: restaurants.alpenStube,
        average_score: 7.9,
        review_count: 5,
      },
    ],
  },
  6: {
    items: [
      {
        id: 14,
        restaurant: restaurants.tbilisiTable,
        average_score: 9.1,
        review_count: 12,
      },
    ],
  },
  // 7 (Lahmacun) intentionally has no offerings, to exercise the empty state.
  8: {
    items: [
      {
        id: 15,
        restaurant: restaurants.weddingPho,
        average_score: 8.3,
        review_count: 16,
      },
      {
        id: 16,
        restaurant: restaurants.mauerparkRamen,
        average_score: null,
        review_count: 0,
      },
    ],
  },
  9: {
    items: [
      {
        id: 17,
        restaurant: restaurants.mauerparkRamen,
        average_score: 8.8,
        review_count: 25,
      },
      {
        id: 18,
        restaurant: restaurants.noodleClub,
        average_score: 6.9,
        review_count: 4,
      },
    ],
  },
  10: {
    items: [
      {
        id: 19,
        restaurant: restaurants.silkRoad,
        average_score: 8.2,
        review_count: 10,
      },
      {
        id: 20,
        restaurant: restaurants.spreeHandPull,
        average_score: 7.7,
        review_count: 8,
      },
    ],
  },
};
