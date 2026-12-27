export type CropCategory =
  | "Fruit"
  | "Rice & Grain"
  | "Vegetable"
  | "Fish"
  | "Honey & Dairy"
  | "Spice";

export interface HarvestBatch {
  id: string;
  title: string;
  crop: string;
  category: CropCategory;
  district: string;
  operator: string;
  harvestDate: string;
  totalKg: number;
  bookedKg: number;
  pricePerKg: number;
  minimumOrderKg: number;
  deliveryCharge: number;
  description: string;
  image: string;
}
