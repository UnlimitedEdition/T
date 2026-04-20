import { describe, expect, it } from "vitest";
import { contactSchema, inquirySchema, reviewSchema } from "./validation";

describe("contactSchema", () => {
  it("accepts a well-formed contact form", () => {
    const result = contactSchema.safeParse({
      name: "Marko Marković",
      email: "marko@example.com",
      phone: "+381 60 123 4567",
      message: "Zanima me tabla za kafić.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short names", () => {
    const result = contactSchema.safeParse({
      name: "A",
      email: "a@b.co",
      message: "Hello world",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = contactSchema.safeParse({
      name: "Marko",
      email: "not-an-email",
      message: "Hello world",
    });
    expect(result.success).toBe(false);
  });

  it("rejects phone with letters", () => {
    const result = contactSchema.safeParse({
      name: "Marko",
      email: "m@x.com",
      phone: "abc123",
      message: "Hello world",
    });
    expect(result.success).toBe(false);
  });
});

describe("inquirySchema", () => {
  it("accepts minimal inquiry", () => {
    const result = inquirySchema.safeParse({
      customer_name: "Ana",
      customer_email: "ana@example.com",
    });
    expect(result.success).toBe(true);
  });
});

describe("reviewSchema", () => {
  it("requires rating between 1 and 5", () => {
    expect(
      reviewSchema.safeParse({
        customer_name: "Ana",
        rating: 0,
        comment: "Ok ok ok",
      }).success,
    ).toBe(false);
    expect(
      reviewSchema.safeParse({
        customer_name: "Ana",
        rating: 6,
        comment: "Ok ok ok",
      }).success,
    ).toBe(false);
    expect(
      reviewSchema.safeParse({
        customer_name: "Ana",
        rating: 5,
        comment: "Odlična usluga!",
      }).success,
    ).toBe(true);
  });
});
