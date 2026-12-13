/** Seeding must fail before connecting when no explicit credential is supplied. */
export function requireStagingPassword(value: string | undefined): string {
  if (!value || value.trim().length < 16) {
    throw new Error("STAGING_TEST_PASSWORD must be explicitly supplied with at least 16 characters.");
  }
  return value;
}