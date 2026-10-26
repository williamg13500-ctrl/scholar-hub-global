import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact-validation";

const valid = { firstName: "William", lastName: "G", email: "william@example.org", message: "I would like to discuss a program." };
describe("contact validation", () => {
  it("accepts a complete enquiry and trims input", () => {
    expect(contactSchema.parse({ ...valid, firstName: " William " }).firstName).toBe("William");
  });
  it("rejects malformed email", () => {
    expect(contactSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });
  it("rejects whitespace-only messages", () => {
    expect(contactSchema.safeParse({ ...valid, message: "  " }).success).toBe(false);
  });
  it("rejects oversized messages", () => {
    expect(contactSchema.safeParse({ ...valid, message: "x".repeat(5001) }).success).toBe(false);
  });
});