// Temporary sample data used until the backend endpoints exist.
// Restaurant names are fictional; addresses use real Berlin streets.
// Offerings are listed already ranked, as the API will return them
// (highest average first, ties by review count then name, unrated last).

import type { Dish, DishOffering, Restaurant } from '../types/dish';

export const mockDishes: Dish[] = [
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
  {
    id: 5,
    name: 'Käsespätzle',
    description: null,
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
];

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
    address: null,
  },
} satisfies Record<string, Restaurant>;

export const mockOfferingsByDishId: Record<number, DishOffering[]> = {
  1: [
    {
      id: 1,
      restaurant: restaurants.spreeHandPull,
      averageScore: 8.9,
      reviewCount: 14,
    },
    {
      id: 2,
      restaurant: restaurants.redLantern,
      averageScore: 8.4,
      reviewCount: 21,
    },
    {
      id: 3,
      restaurant: restaurants.silkRoad,
      averageScore: 8.4,
      reviewCount: 6,
    },
    {
      id: 4,
      restaurant: restaurants.noodleClub,
      averageScore: 7.2,
      reviewCount: 9,
    },
    {
      id: 5,
      restaurant: restaurants.weddingPho,
      averageScore: null,
      reviewCount: 0,
    },
  ],
  2: [
    {
      id: 6,
      restaurant: restaurants.brueckeImbiss,
      averageScore: 7.8,
      reviewCount: 32,
    },
    {
      id: 7,
      restaurant: restaurants.hasenheideGrill,
      averageScore: 6.5,
      reviewCount: 11,
    },
  ],
  3: [
    {
      id: 8,
      restaurant: restaurants.redLantern,
      averageScore: 8.1,
      reviewCount: 7,
    },
    {
      id: 9,
      restaurant: restaurants.noodleClub,
      averageScore: 7.6,
      reviewCount: 3,
    },
    {
      id: 10,
      restaurant: restaurants.silkRoad,
      averageScore: null,
      reviewCount: 0,
    },
  ],
  4: [
    {
      id: 11,
      restaurant: restaurants.hasenheideGrill,
      averageScore: 8.6,
      reviewCount: 40,
    },
    {
      id: 12,
      restaurant: restaurants.brueckeImbiss,
      averageScore: 7.4,
      reviewCount: 18,
    },
  ],
  5: [
    {
      id: 13,
      restaurant: restaurants.alpenStube,
      averageScore: 7.9,
      reviewCount: 5,
    },
  ],
  6: [
    {
      id: 14,
      restaurant: restaurants.tbilisiTable,
      averageScore: 9.1,
      reviewCount: 12,
    },
  ],
  // 7 (Lahmacun) intentionally has no offerings, to exercise the empty state.
  8: [
    {
      id: 15,
      restaurant: restaurants.weddingPho,
      averageScore: 8.3,
      reviewCount: 16,
    },
    {
      id: 16,
      restaurant: restaurants.mauerparkRamen,
      averageScore: null,
      reviewCount: 0,
    },
  ],
  9: [
    {
      id: 17,
      restaurant: restaurants.mauerparkRamen,
      averageScore: 8.8,
      reviewCount: 25,
    },
    {
      id: 18,
      restaurant: restaurants.noodleClub,
      averageScore: 6.9,
      reviewCount: 4,
    },
  ],
  10: [
    {
      id: 19,
      restaurant: restaurants.silkRoad,
      averageScore: 8.2,
      reviewCount: 10,
    },
    {
      id: 20,
      restaurant: restaurants.spreeHandPull,
      averageScore: 7.7,
      reviewCount: 8,
    },
  ],
};
