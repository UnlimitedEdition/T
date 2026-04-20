import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { buildCorsHeaders, jsonResponse } from "../_shared/cors.ts";

interface CalculatePriceInput {
  width_mm: number;
  height_mm: number;
  material_id: number;
  model_type: "single" | "double" | "3d_letters";
  has_led: boolean;
}

const MIN_DIMENSION_MM = 50;
const MAX_DIMENSION_MM = 5000;

function validate(input: Partial<CalculatePriceInput>): CalculatePriceInput {
  const { width_mm, height_mm, material_id, model_type, has_led } = input;

  const numeric = { width_mm, height_mm, material_id };
  for (const [key, value] of Object.entries(numeric)) {
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
      throw new Error(`Invalid ${key}: must be a positive number`);
    }
  }

  if (width_mm! < MIN_DIMENSION_MM || width_mm! > MAX_DIMENSION_MM) {
    throw new Error(`width_mm must be between ${MIN_DIMENSION_MM} and ${MAX_DIMENSION_MM}`);
  }
  if (height_mm! < MIN_DIMENSION_MM || height_mm! > MAX_DIMENSION_MM) {
    throw new Error(`height_mm must be between ${MIN_DIMENSION_MM} and ${MAX_DIMENSION_MM}`);
  }
  if (!["single", "double", "3d_letters"].includes(model_type ?? "")) {
    throw new Error("Invalid model_type");
  }
  if (typeof has_led !== "boolean") {
    throw new Error("has_led must be a boolean");
  }

  return {
    width_mm: width_mm!,
    height_mm: height_mm!,
    material_id: material_id!,
    model_type: model_type as CalculatePriceInput["model_type"],
    has_led,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: buildCorsHeaders(req) });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, { status: 405, req });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    );

    const body = await req.json().catch(() => {
      throw new Error("Invalid JSON body");
    });
    const input = validate(body);

    const [{ data: material, error: materialError }, { data: pricing, error: pricingError }] =
      await Promise.all([
        supabase
          .from("materials")
          .select("name, price_per_m2")
          .eq("id", input.material_id)
          .single(),
        supabase
          .from("pricing_config")
          .select("*")
          .eq("material_id", input.material_id)
          .single(),
      ]);

    if (materialError || !material) throw new Error("Materijal nije pronađen");
    if (pricingError || !pricing) throw new Error("Cenovna konfiguracija nije pronađena");

    const area_m2 = (input.width_mm * input.height_mm) / 1_000_000;
    const materialCost = area_m2 * material.price_per_m2;

    let modelMultiplier = 1;
    if (input.model_type === "double") {
      modelMultiplier = pricing.model_double_multiplier;
    } else if (input.model_type === "3d_letters") {
      modelMultiplier = 1 + pricing.model_3d_markup_percent / 100;
    }

    const ledCost = input.has_led ? pricing.led_fixed_price : 0;
    const subtotal = materialCost * modelMultiplier + ledCost;
    const minimumApplied = subtotal < pricing.minimum_order;
    const beforeRounding = minimumApplied ? pricing.minimum_order : subtotal;
    const roundedPrice = Math.round(beforeRounding / 10) * 10;

    const breakdown = {
      area_m2: parseFloat(area_m2.toFixed(4)),
      material_cost: parseFloat(materialCost.toFixed(2)),
      model_multiplier: modelMultiplier,
      led_cost: ledCost,
      subtotal: parseFloat(subtotal.toFixed(2)),
      minimum_applied: minimumApplied,
      final_price: roundedPrice,
    };

    return jsonResponse(
      { price: roundedPrice, breakdown, material_name: material.name },
      { req },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonResponse({ error: message }, { status: 400, req });
  }
});
