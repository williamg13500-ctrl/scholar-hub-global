/**
 * Guards staging seed, reset, and E2E scripts against ever targeting
 * the live production backend or public production origins.
 */

export const PRODUCTION_BACKEND_REF = "hudwtgnqbboygcqzppgx";

export const PRODUCTION_HOSTS = [
  "aischolarhub.online",
  "www.aischolarhub.online",
  "scholar-hub-global.lovable.app",
] as const;

export type AppEnvironment = "development" | "staging" | "test" | "production";

export interface StagingTargetConfig {
  appEnv?: string;
  backendUrl?: string;
  appUrl?: string;
  allowLocalhost?: boolean;
}

export function extractHost(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

export function isProductionBackendUrl(url?: string): boolean {
  if (!url) return false;
  const normalized = url.trim().toLowerCase();
  return normalized.includes(PRODUCTION_BACKEND_REF);
}

export function isProductionAppUrl(url?: string): boolean {
  if (!url) return false;
  const host = extractHost(url);
  return PRODUCTION_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

/**
 * Throws if the provided environment configuration could touch production.
 * Every staging seed, reset, and E2E script must call this before any I/O.
 */
export function assertIsolatedStagingTarget(config: StagingTargetConfig): void {
  const env = (config.appEnv ?? "").trim().toLowerCase();
  if (env === "production" || env === "prod") {
    throw new Error("Refusing to run staging operation: APP_ENV is set to production.");
  }
  if (env !== "staging" && env !== "test" && env !== "development") {
    throw new Error(
      `Refusing to run staging operation: APP_ENV must be "staging", "test", or "development" (received "${config.appEnv ?? ""}").`,
    );
  }
  if (!config.backendUrl || !config.backendUrl.trim()) {
    throw new Error("Refusing to run staging operation: STAGING_BACKEND_URL is required.");
  }
  if (isProductionBackendUrl(config.backendUrl)) {
    throw new Error(
      "Refusing to run staging operation: target backend URL matches the production project reference.",
    );
  }
  if (config.appUrl && isProductionAppUrl(config.appUrl)) {
    throw new Error(
      `Refusing to run staging operation: target app URL (${config.appUrl}) points to a production host.`,
    );
  }
  if (config.allowLocalhost === false && config.appUrl) {
    const host = extractHost(config.appUrl);
    if (host === "localhost" || host === "127.0.0.1") {
      throw new Error("Refusing to run staging operation: localhost is disabled for this check.");
    }
  }
}