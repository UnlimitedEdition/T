import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { buildCorsHeaders, jsonResponse } from "../_shared/cors.ts";

interface InquiryInput {
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  material_id: number;
  width_mm: number;
  height_mm: number;
  model_type: "single" | "double" | "3d_letters";
  has_led: boolean;
  led_type?: "5V" | "220V";
  message?: string;
  attachment_url?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_DIMENSION_MM = 50;
const MAX_DIMENSION_MM = 5000;
const MAX_STRING = 500;
const MAX_MESSAGE = 2000;

function sanitize(s: unknown, max: number): string {
  if (typeof s !== "string") throw new Error("Expected string");
  const trimmed = s.trim();
  if (trimmed.length === 0) throw new Error("Empty string");
  if (trimmed.length > max) throw new Error(`String too long (max ${max})`);
  return trimmed;
}

function validate(body: Record<string, unknown>): InquiryInput {
  const customer_name = sanitize(body.customer_name, 120);
  const customer_email = sanitize(body.customer_email, 160);
  if (!EMAIL_RE.test(customer_email)) throw new Error("Invalid email");

  const customer_phone =
    body.customer_phone == null || body.customer_phone === ""
      ? undefined
      : sanitize(body.customer_phone, 40);

  const material_id = Number(body.material_id);
  if (!Number.isInteger(material_id) || material_id <= 0) {
    throw new Error("Invalid material_id");
  }

  const width_mm = Number(body.width_mm);
  const height_mm = Number(body.height_mm);
  for (const [key, value] of [
    ["width_mm", width_mm],
    ["height_mm", height_mm],
  ] as const) {
    if (!Number.isFinite(value) || value < MIN_DIMENSION_MM || value > MAX_DIMENSION_MM) {
      throw new Error(`${key} must be between ${MIN_DIMENSION_MM} and ${MAX_DIMENSION_MM}`);
    }
  }

  if (!["single", "double", "3d_letters"].includes(String(body.model_type))) {
    throw new Error("Invalid model_type");
  }

  const has_led = Boolean(body.has_led);
  const led_type =
    has_led && body.led_type && ["5V", "220V"].includes(String(body.led_type))
      ? (body.led_type as "5V" | "220V")
      : undefined;

  const message =
    body.message == null || body.message === "" ? undefined : sanitize(body.message, MAX_MESSAGE);

  const attachment_url =
    body.attachment_url == null || body.attachment_url === ""
      ? undefined
      : sanitize(body.attachment_url, MAX_STRING);

  return {
    customer_name,
    customer_email,
    customer_phone,
    material_id,
    width_mm,
    height_mm,
    model_type: body.model_type as InquiryInput["model_type"],
    has_led,
    led_type,
    message,
    attachment_url,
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

    const raw = await req.json().catch(() => {
      throw new Error("Invalid JSON body");
    });
    const input = validate(raw);

    const [{ data: material, error: materialError }, { data: pricing, error: pricingError }] =
      await Promise.all([
        supabase
          .from("materials")
          .select("price_per_m2")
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
    let basePrice = area_m2 * material.price_per_m2;

    if (input.model_type === "double") {
      basePrice *= pricing.model_double_multiplier;
    } else if (input.model_type === "3d_letters") {
      basePrice *= 1 + pricing.model_3d_markup_percent / 100;
    }

    if (input.has_led) basePrice += pricing.led_fixed_price;

    const finalPrice = Math.max(basePrice, pricing.minimum_order);
    const calculated_price = Math.round(finalPrice / 10) * 10;

    const { data, error } = await supabase
      .from("inquiries")
      .insert({ ...input, calculated_price })
      .select("id")
      .single();

    if (error) throw error;

    return jsonResponse(
      { success: true, inquiry_id: data.id, calculated_price },
      { req },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonResponse({ error: message }, { status: 400, req });
  }
});
