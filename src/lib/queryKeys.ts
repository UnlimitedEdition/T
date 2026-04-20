/**
 * Centralized React Query key factory.
 *
 * Using a factory keeps keys consistent across queries and invalidations,
 * and makes typos into compile errors instead of stale-cache bugs.
 */
export const queryKeys = {
  homepage: ["homepage"] as const,
  siteStats: ["siteStats"] as const,

  materials: {
    all: ["materials"] as const,
  },

  works: {
    all: ["works"] as const,
    list: (limit?: number) => ["works", { limit }] as const,
  },

  reviews: {
    all: ["reviews"] as const,
    list: (options: { verifiedOnly: boolean; limit?: number }) =>
      ["reviews", options] as const,
  },

  faqs: {
    all: ["faqs"] as const,
  },

  inquiries: {
    all: ["inquiries"] as const,
  },

  pricing: {
    all: ["pricing"] as const,
  },

  price: (params: {
    width_mm: number;
    height_mm: number;
    material_id: number;
    model_type: string;
    has_led: boolean;
  }) => ["price", params] as const,
} as const;
