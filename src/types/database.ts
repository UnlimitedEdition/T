/**
 * Placeholder Supabase database types.
 *
 * To regenerate from the live schema, run:
 *   npx supabase gen types typescript --project-id "$PROJECT_REF" \
 *     --schema public > src/types/database.ts
 *
 * See docs/development.md for details.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      homepage_settings: {
        Row: {
          id: number;
          hero_title: string;
          hero_subtitle: string;
          hero_badges: string[];
          cta_primary_text: string;
          cta_secondary_text: string;
          stat_delivery_time: string;
          stat_satisfaction_percent: number;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["homepage_settings"]["Row"]> & {
          id: number;
        };
        Update: Partial<Database["public"]["Tables"]["homepage_settings"]["Row"]>;
      };
      materials: {
        Row: {
          id: number;
          name: string;
          description: string;
          thickness_options: number[];
          indoor_outdoor: string;
          maintenance_info: string;
          price_per_m2: number;
          image_url: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["materials"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: number };
        Update: Partial<Database["public"]["Tables"]["materials"]["Row"]>;
      };
      works: {
        Row: {
          id: number;
          title: string;
          description: string;
          material_id: number;
          dimensions: string;
          has_led: boolean;
          tags: string[];
          images: string[];
          featured: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["works"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: number };
        Update: Partial<Database["public"]["Tables"]["works"]["Row"]>;
      };
      reviews: {
        Row: {
          id: number;
          customer_name: string;
          rating: number;
          comment: string;
          photo_url: string | null;
          verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["reviews"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: number };
        Update: Partial<Database["public"]["Tables"]["reviews"]["Row"]>;
      };
      pricing_config: {
        Row: {
          id: number;
          material_id: number;
          base_price_m2: number;
          model_double_multiplier: number;
          model_3d_markup_percent: number;
          led_fixed_price: number;
          minimum_order: number;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["pricing_config"]["Row"],
          "id" | "updated_at"
        > & { id?: number };
        Update: Partial<Database["public"]["Tables"]["pricing_config"]["Row"]>;
      };
      inquiries: {
        Row: {
          id: number;
          customer_name: string;
          customer_email: string;
          customer_phone: string | null;
          material_id: number;
          width_mm: number;
          height_mm: number;
          model_type: "single" | "double" | "3d_letters";
          has_led: boolean;
          led_type: "5V" | "220V" | null;
          calculated_price: number | null;
          message: string | null;
          attachment_url: string | null;
          status: string;
          sent_review_request: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["inquiries"]["Row"],
          "id" | "created_at" | "updated_at" | "status"
        > & { id?: number; status?: string };
        Update: Partial<Database["public"]["Tables"]["inquiries"]["Row"]>;
      };
      faq: {
        Row: {
          id: number;
          question: string;
          answer: string;
          category: string;
          order_position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["faq"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: number };
        Update: Partial<Database["public"]["Tables"]["faq"]["Row"]>;
      };
      newsletter_subscribers: {
        Row: {
          id: string;
          email: string;
          subscribed_at: string;
          active: boolean;
        };
        Insert: Omit<
          Database["public"]["Tables"]["newsletter_subscribers"]["Row"],
          "id" | "subscribed_at" | "active"
        > & { id?: string; active?: boolean };
        Update: Partial<Database["public"]["Tables"]["newsletter_subscribers"]["Row"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
