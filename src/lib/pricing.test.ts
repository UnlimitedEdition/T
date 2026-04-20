import { describe, expect, it } from "vitest";
import { computePrice } from "./pricing";

const basePricing = {
  model_double_multiplier: 1.8,
  model_3d_markup_percent: 50,
  led_fixed_price: 2500,
  minimum_order: 500,
};

describe("computePrice", () => {
  it("applies minimum order when subtotal is too low", () => {
    const r = computePrice({
      width_mm: 100,
      height_mm: 100,
      price_per_m2: 1000,
      model_type: "single",
      has_led: false,
      pricing: basePricing,
    });
    expect(r.minimum_applied).toBe(true);
    expect(r.final_price).toBe(500);
  });

  it("uses material cost when above minimum", () => {
    const r = computePrice({
      width_mm: 1000,
      height_mm: 1000,
      price_per_m2: 5000,
      model_type: "single",
      has_led: false,
      pricing: basePricing,
    });
    expect(r.minimum_applied).toBe(false);
    expect(r.final_price).toBe(5000);
  });

  it("applies double multiplier", () => {
    const r = computePrice({
      width_mm: 1000,
      height_mm: 1000,
      price_per_m2: 5000,
      model_type: "double",
      has_led: false,
      pricing: basePricing,
    });
    expect(r.model_multiplier).toBe(1.8);
    expect(r.final_price).toBe(9000);
  });

  it("applies 3d_letters markup percent", () => {
    const r = computePrice({
      width_mm: 1000,
      height_mm: 1000,
      price_per_m2: 5000,
      model_type: "3d_letters",
      has_led: false,
      pricing: basePricing,
    });
    expect(r.model_multiplier).toBe(1.5);
    expect(r.final_price).toBe(7500);
  });

  it("adds LED fixed price after model multiplier", () => {
    const r = computePrice({
      width_mm: 1000,
      height_mm: 1000,
      price_per_m2: 5000,
      model_type: "single",
      has_led: true,
      pricing: basePricing,
    });
    expect(r.led_cost).toBe(2500);
    expect(r.final_price).toBe(7500);
  });

  it("rounds to the nearest 10 RSD", () => {
    const r = computePrice({
      width_mm: 234,
      height_mm: 567,
      price_per_m2: 9999,
      model_type: "single",
      has_led: false,
      pricing: basePricing,
    });
    expect(r.final_price % 10).toBe(0);
  });
});
