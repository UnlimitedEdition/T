import type { LedType, ModelType } from "@/lib/supabase";

export type ProductType = "tabla" | "privezak";

export interface ConfiguratorState {
  width: number;
  height: number;
  materialId: number | null;
  productType: ProductType;
  model: ModelType;
  ledLighting: boolean;
  ledType: LedType;
}

export const DEFAULT_CONFIG: ConfiguratorState = {
  width: 300,
  height: 150,
  materialId: null,
  productType: "tabla",
  model: "single",
  ledLighting: false,
  ledType: "5V",
};

export const MIN_PRICE = 500;
