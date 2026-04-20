import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

export const supabase = createClient(
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);

// ============================================================================
// Domain types
// ============================================================================

export type ModelType = "single" | "double" | "3d_letters";
export type LedType = "5V" | "220V";
export type InquiryStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "shipped"
  | "completed"
  | "rejected";

export interface HomepageSettings {
  id: number;
  hero_title: string;
  hero_subtitle: string;
  hero_badges: string[];
  cta_primary_text: string;
  cta_secondary_text: string;
  stat_delivery_time: string;
  stat_satisfaction_percent: number;
  updated_at: string;
}

export interface SiteStats {
  completed_projects: number;
  avg_rating: number;
  review_count: number;
}

export interface Material {
  id: number;
  name: string;
  description: string | null;
  thickness_options: number[] | null;
  indoor_outdoor: string | null;
  maintenance_info: string | null;
  price_per_m2: number;
  image_url: string | null;
  popular: boolean | null;
  created_at: string;
  updated_at: string;
}

export type MaterialInput = Partial<Omit<Material, "id" | "created_at" | "updated_at">> & {
  name: string;
  price_per_m2: number;
};

export interface Work {
  id: number;
  title: string;
  description: string | null;
  material_id: number;
  dimensions: string | null;
  has_led: boolean;
  tags: string[] | null;
  images: string[] | null;
  featured: boolean;
  model_type: ModelType | null;
  created_at: string;
  updated_at: string;
  materials?: Pick<Material, "id" | "name"> | null;
}

export type WorkInput = Partial<Omit<Work, "id" | "created_at" | "updated_at" | "materials">> & {
  title: string;
  material_id: number;
};

export interface Review {
  id: number;
  customer_name: string;
  rating: number;
  comment: string;
  photo_url: string | null;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface PricingConfig {
  id: number;
  material_id: number;
  base_price_m2: number;
  model_double_multiplier: number;
  model_3d_markup_percent: number;
  led_fixed_price: number;
  minimum_order: number;
  updated_at: string;
}

export interface Inquiry {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  material_id: number | null;
  width_mm: number | null;
  height_mm: number | null;
  model_type: ModelType | null;
  has_led: boolean;
  led_type: LedType | null;
  calculated_price: number | null;
  message: string | null;
  attachment_url: string | null;
  status: InquiryStatus;
  sent_review_request: string | null;
  created_at: string;
  updated_at: string;
  materials?: Pick<Material, "name"> | null;
}

export type InquiryInput = Omit<
  Inquiry,
  "id" | "sent_review_request" | "created_at" | "updated_at" | "materials" | "status"
> & {
  status?: InquiryStatus;
};

export interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
  order_position: number;
  created_at: string;
  updated_at: string;
}

export type FAQInput = Partial<Omit<FAQ, "id" | "created_at" | "updated_at">> & {
  question: string;
  answer: string;
};

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribed_at: string;
  active: boolean;
}

// ============================================================================
// API — Homepage & stats
// ============================================================================

export const getHomepageSettings = async (): Promise<HomepageSettings | null> => {
  const { data, error } = await supabase
    .from("homepage_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  return data as HomepageSettings | null;
};

export const getSiteStats = async (): Promise<SiteStats> => {
  const [{ count, error: projectError }, { data: reviewData, error: reviewError }] =
    await Promise.all([
      supabase.from("works").select("*", { count: "exact", head: true }),
      supabase.from("reviews").select("rating").eq("verified", true),
    ]);

  if (projectError) throw projectError;
  if (reviewError) throw reviewError;

  const ratings = (reviewData ?? []) as Array<{ rating: number }>;
  const reviewCount = ratings.length;
  const avgRating =
    reviewCount > 0
      ? Math.round((ratings.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10) / 10
      : 0;

  return {
    completed_projects: count ?? 0,
    avg_rating: avgRating,
    review_count: reviewCount,
  };
};

// ============================================================================
// API — Materials
// ============================================================================

export const getMaterials = async (): Promise<Material[]> => {
  const { data, error } = await supabase.from("materials").select("*").order("name");
  if (error) throw error;
  return (data ?? []) as Material[];
};

export const createMaterial = async (material: MaterialInput): Promise<void> => {
  const { error } = await supabase.from("materials").insert(material);
  if (error) throw error;
};

export const updateMaterial = async (id: number, material: Partial<MaterialInput>): Promise<void> => {
  const { error } = await supabase.from("materials").update(material).eq("id", id);
  if (error) throw error;
};

export const deleteMaterial = async (id: number): Promise<void> => {
  const { error } = await supabase.from("materials").delete().eq("id", id);
  if (error) throw error;
};

// ============================================================================
// API — Works (gallery)
// ============================================================================

export const getWorks = async (limit?: number): Promise<Work[]> => {
  let query = supabase
    .from("works")
    .select("*, materials(id, name)")
    .order("created_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as Work[];
};

export const createWork = async (work: WorkInput): Promise<void> => {
  const { error } = await supabase.from("works").insert(work);
  if (error) throw error;
};

export const updateWork = async (id: number, work: Partial<WorkInput>): Promise<void> => {
  const { error } = await supabase.from("works").update(work).eq("id", id);
  if (error) throw error;
};

export const deleteWork = async (id: number): Promise<void> => {
  const { error } = await supabase.from("works").delete().eq("id", id);
  if (error) throw error;
};

// ============================================================================
// API — Reviews
// ============================================================================

export interface ReviewsOptions {
  verifiedOnly?: boolean;
  limit?: number;
}

export const getReviews = async ({
  verifiedOnly = true,
  limit,
}: ReviewsOptions = {}): Promise<Review[]> => {
  let query = supabase.from("reviews").select("*").order("created_at", { ascending: false });
  if (verifiedOnly) query = query.eq("verified", true);
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Review[];
};

export const updateReview = async (id: number, review: Partial<Review>): Promise<void> => {
  const { error } = await supabase.from("reviews").update(review).eq("id", id);
  if (error) throw error;
};

export const deleteReview = async (id: number): Promise<void> => {
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  if (error) throw error;
};

export const submitReview = async (review: {
  customer_name: string;
  rating: number;
  comment: string;
  photo_url?: string | null;
}): Promise<void> => {
  const { error } = await supabase
    .from("reviews")
    .insert({ ...review, photo_url: review.photo_url ?? null, verified: false });
  if (error) throw error;
};

// ============================================================================
// API — FAQ
// ============================================================================

export const getFAQs = async (): Promise<FAQ[]> => {
  const { data, error } = await supabase.from("faq").select("*").order("order_position");
  if (error) throw error;
  return (data ?? []) as FAQ[];
};

export const createFAQ = async (faq: FAQInput): Promise<void> => {
  const { error } = await supabase.from("faq").insert(faq);
  if (error) throw error;
};

export const updateFAQ = async (id: number, faq: Partial<FAQInput>): Promise<void> => {
  const { error } = await supabase.from("faq").update(faq).eq("id", id);
  if (error) throw error;
};

export const deleteFAQ = async (id: number): Promise<void> => {
  const { error } = await supabase.from("faq").delete().eq("id", id);
  if (error) throw error;
};

// ============================================================================
// API — Inquiries
// ============================================================================

export const getInquiries = async (): Promise<Inquiry[]> => {
  const { data, error } = await supabase
    .from("inquiries")
    .select(
      `
      id, customer_name, customer_email, customer_phone, material_id,
      width_mm, height_mm, model_type, has_led, led_type, calculated_price,
      message, attachment_url, status, sent_review_request, created_at, updated_at,
      materials(name)
    `,
    )
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Inquiry[];
};

export const updateInquiryStatus = async (id: number, status: InquiryStatus): Promise<void> => {
  const { error } = await supabase
    .from("inquiries")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
};

export const submitInquiry = async (inquiry: InquiryInput): Promise<void> => {
  const { error } = await supabase.from("inquiries").insert(inquiry);
  if (error) throw error;
};

// ============================================================================
// API — Pricing
// ============================================================================

export const getPricingConfig = async (): Promise<PricingConfig[]> => {
  const { data, error } = await supabase
    .from("pricing_config")
    .select("*")
    .order("material_id");
  if (error) throw error;
  return (data ?? []) as PricingConfig[];
};

export const updatePricingConfig = async (
  id: number,
  config: Partial<PricingConfig>,
): Promise<void> => {
  const { error } = await supabase.from("pricing_config").update(config).eq("id", id);
  if (error) throw error;
};

// ============================================================================
// API — Price calculation
// ============================================================================

export interface CalculatePriceInput {
  width_mm: number;
  height_mm: number;
  material_id: number;
  model_type: ModelType;
  has_led: boolean;
}

export interface PriceBreakdown {
  price: number;
  breakdown?: {
    area_m2: number;
    material_cost: number;
    model_multiplier: number;
    led_cost: number;
    subtotal: number;
    minimum_applied: boolean;
    final_price: number;
  };
  material_name?: string;
}

export const calculatePrice = async (
  params: CalculatePriceInput,
): Promise<PriceBreakdown> => {
  const { data: material, error: mError } = await supabase
    .from("materials")
    .select("name, price_per_m2")
    .eq("id", params.material_id)
    .single();
  if (mError || !material) throw new Error("Materijal nije pronađen");

  const { data: pricing, error: pError } = await supabase
    .from("pricing_config")
    .select("*")
    .eq("material_id", params.material_id)
    .single();
  if (pError || !pricing) throw new Error("Cenovna konfiguracija nije pronađena");

  const m = material as unknown as { name: string; price_per_m2: number };
  const p = pricing as unknown as PricingConfig;

  const area_m2 = (params.width_mm * params.height_mm) / 1_000_000;
  let modelMultiplier = 1;
  if (params.model_type === "double") modelMultiplier = p.model_double_multiplier;
  else if (params.model_type === "3d_letters")
    modelMultiplier = 1 + p.model_3d_markup_percent / 100;

  const materialCost = area_m2 * m.price_per_m2;
  const ledCost = params.has_led ? p.led_fixed_price : 0;
  const subtotal = materialCost * modelMultiplier + ledCost;
  const beforeRounding = Math.max(subtotal, p.minimum_order);
  const final_price = Math.round(beforeRounding / 10) * 10;

  return {
    price: final_price,
    breakdown: {
      area_m2: parseFloat(area_m2.toFixed(4)),
      material_cost: parseFloat(materialCost.toFixed(2)),
      model_multiplier: modelMultiplier,
      led_cost: ledCost,
      subtotal: parseFloat(subtotal.toFixed(2)),
      minimum_applied: subtotal < p.minimum_order,
      final_price,
    },
    material_name: m.name,
  };
};

// ============================================================================
// API — Newsletter
// ============================================================================

export const subscribeToNewsletter = async (email: string): Promise<void> => {
  const { error } = await supabase.from("newsletter_subscribers").insert({ email });
  // 23505 = unique_violation — already subscribed, treat as success
  if (error && error.code !== "23505") throw error;
};
