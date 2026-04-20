import type { ModelType, PricingConfig } from "./supabase";

export interface PricingInput {
  width_mm: number;
  height_mm: number;
  price_per_m2: number;
  model_type: ModelType;
  has_led: boolean;
  pricing: Pick<
    PricingConfig,
    "model_double_multiplier" | "model_3d_markup_percent" | "led_fixed_price" | "minimum_order"
  >;
}

export interface PricingResult {
  area_m2: number;
  material_cost: number;
  model_multiplier: number;
  led_cost: number;
  subtotal: number;
  minimum_applied: boolean;
  final_price: number;
}

/**
 * Pure pricing calculation. Kept in sync with the Deno edge function
 * (supabase/functions/calculate-price). Do not import from here in the
 * edge function — duplicate the logic there. This copy is the source
 * of truth for unit tests.
 */
export function computePrice({
  width_mm,
  height_mm,
  price_per_m2,
  model_type,
  has_led,
  pricing,
}: PricingInput): PricingResult {
  const area_m2 = (width_mm * height_mm) / 1_000_000;

  let model_multiplier = 1;
  if (model_type === "double") {
    model_multiplier = pricing.model_double_multiplier;
  } else if (model_type === "3d_letters") {
    model_multiplier = 1 + pricing.model_3d_markup_percent / 100;
  }

  const material_cost = area_m2 * price_per_m2;
  const led_cost = has_led ? pricing.led_fixed_price : 0;
  const subtotal = material_cost * model_multiplier + led_cost;

  const minimum_applied = subtotal < pricing.minimum_order;
  const beforeRounding = minimum_applied ? pricing.minimum_order : subtotal;
  const final_price = Math.round(beforeRounding / 10) * 10;

  return {
    area_m2,
    material_cost,
    model_multiplier,
    led_cost,
    subtotal,
    minimum_applied,
    final_price,
  };
}
