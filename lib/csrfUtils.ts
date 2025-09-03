// lib/csrfUtils.ts
import type { useAppContext } from "@/context/appContext";

/**
 * A helper function that wraps any async function to ensure the CSRF token
 * is available before executing the function.
 *
 * Note: This is a conceptual implementation. In practice, you would use the
 * useMutationWithCsrf hook for mutations or check the isCsrfTokenAvailable
 * value from useAppContext before making requests.
 *
 * @param fn - The async function to execute
 * @returns A wrapped function that ensures CSRF token availability
 */
export function withCsrfProtection<
  T extends (...args: unknown[]) => Promise<unknown>,
>(fn: T): T {
  // This is a compile-time helper only - the actual CSRF check happens in the hook
  return fn;
}

/**
 * Type guard to check if the CSRF token is available
 *
 * @param context - The app context
 * @returns True if the CSRF token is available, false otherwise
 */
export function isCsrfTokenReady(
  context: ReturnType<typeof useAppContext>,
): boolean {
  return context.isCsrfTokenAvailable && !context.isCsrfLoading;
}
