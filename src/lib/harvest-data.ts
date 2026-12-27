import type { HarvestBatch } from "@/types/harvest";

// Sample data for the UI only. Replace with the API in the next phase.
export const harvests: HarvestBatch[] = [
  {
    id: "rajshahi-mango",
    title: "Rajshahi Himsagar Mango",
    crop: "Himsagar Mango",
    category: "Fruit",
    district: "Rajshahi",
    operator: "Green Orchard Cooperative",
    harvestDate: "2027-06-10",
    totalKg: 2000,
    bookedKg: 780,
    pricePerKg: 120,
    minimumOrderKg: 5,
    deliveryCharge: 120,
    description:
      "Naturally ripened seasonal mangoes, harvested at peak maturity and packed by our farmer group.",
    image:
      "https://pub-b80211003304448e8a7f0edc480f0608.r2.dev/Mango%203%20_KMGidfhs_KMGss1jnq.webp",
  },
  {
    id: "dinajpur-rice",
    title: "Dinajpur Aromatic Rice",
    crop: "Katarivog Rice",
    category: "Rice & Grain",
    district: "Dinajpur",
    operator: "Northern Rice Collective",
    harvestDate: "2027-01-28",
    totalKg: 800,
    bookedKg: 560,
    pricePerKg: 95,
    minimumOrderKg: 5,
    deliveryCharge: 100,
    description:
      "Fragrant local rice grown by a small farmer collective in northern Bangladesh.",
    image:
      "https://nagoyahalalfood.com/storage/app/public/product/2024-07-09-668cc1c17cce7.webp",
  },
  {
    id: "naogaon-rice",
    title: "Naogaon Chinigura Rice",
    crop: "Chinigura Rice",
    category: "Rice & Grain",
    district: "Naogaon",
    operator: "Barind Harvest Collective",
    harvestDate: "2027-02-15",
    totalKg: 600,
    bookedKg: 180,
    pricePerKg: 150,
    minimumOrderKg: 5,
    deliveryCharge: 120,
    description:
      "A freshly milled batch of traditional aromatic rice, ideal for polao and family meals.",
    image:
      "https://nagoyahalalfood.com/storage/app/public/product/2024-07-09-668cc1c17cce7.webp",
  },
  {
    id: "chapai-mango",
    title: "Chapainawabganj Langra Mango",
    crop: "Langra Mango",
    category: "Fruit",
    district: "Chapainawabganj",
    operator: "Padma Orchard Farmers",
    harvestDate: "2027-06-25",
    totalKg: 500,
    bookedKg: 500,
    pricePerKg: 135,
    minimumOrderKg: 5,
    deliveryCharge: 120,
    description:
      "A seasonal orchard harvest, available for advance booking in limited quantities.",
    image:
      "https://www.livemint.com/lm-img/img/2025/06/27/optimize/mango_1751037624113_1751037624252_1751037626569.jpg",
  },
];

export const categories = [
  "Fruit",
  "Rice & Grain",
  "Vegetable",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export function formatHarvestDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
}
