import { describe, expect, it } from "vitest";
import {
  PRODUCTION_BACKEND_REF,
  assertIsolatedStagingTarget,
  isProductionAppUrl,
  isProductionBackendUrl,
} from "./envGuard";

describe("envGuard — staging isolation", () => {
  it("detects the production backend reference", () => {
    expect(isProductionBackendUrl(`https://${PRODUCTION_BACKEND_REF}.supabase.co`)).toBe(true);
    expect(isProductionBackendUrl("https://staging-isolated-ref.supabase.co")).toBe(false);
    expect(isProductionBackendUrl("")).toBe(false);
  });

  it("detects production web hosts", () => {
    expect(isProductionAppUrl("https://aischolarhub.online")).toBe(true);
    expect(isProductionAppUrl("https://www.aischolarhub.online/courses")).toBe(true);
    expect(isProductionAppUrl("https://scholar-hub-global.lovable.app")).toBe(true);
    expect(isProductionAppUrl("https://staging.example.test")).toBe(false);
    expect(isProductionAppUrl("http://localhost:8080")).toBe(false);
  });

  it("refuses when backend URL points to production", () => {
    expect(() =>
      assertIsolatedStagingTarget({
        appEnv: "staging",
        backendUrl: `https://${PRODUCTION_BACKEND_REF}.supabase.co`,
        appUrl: "http://localhost:8080",
      }),
    ).toThrow(/production project reference/i);
  });

  it("refuses when app URL points to a production host", () => {
    expect(() =>
      assertIsolatedStagingTarget({
        appEnv: "staging",
        backendUrl: "https://isolated-staging.supabase.co",
        appUrl: "https://aischolarhub.online",
      }),
    ).toThrow(/production host/i);
  });

  it("refuses when APP_ENV is production or missing", () => {
    expect(() =>
      assertIsolatedStagingTarget({
        appEnv: "production",
        backendUrl: "https://isolated-staging.supabase.co",
      }),
    ).toThrow(/production/i);
    expect(() =>
      assertIsolatedStagingTarget({
        appEnv: "",
        backendUrl: "https://isolated-staging.supabase.co",
      }),
    ).toThrow(/APP_ENV/i);
  });

  it("permits an explicitly isolated staging target", () => {
    expect(() =>
      assertIsolatedStagingTarget({
        appEnv: "staging",
        backendUrl: "https://isolated-staging.supabase.co",
        appUrl: "http://localhost:8080",
      }),
    ).not.toThrow();
  });
});