/**
 * Shared helpers for VPN service tests.
 * Add utility functions here as the framework grows.
 */

export function getEnvOrThrow(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Environment variable "${key}" is not set`);
  }
  return value;
}
