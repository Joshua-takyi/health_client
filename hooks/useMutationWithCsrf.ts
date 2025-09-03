// hooks/useMutationWithCsrf.ts
import {
  type UseMutationOptions,
  type UseMutationResult,
  useMutation,
} from "@tanstack/react-query";
import { useAppContext } from "@/context/appContext";

/**
 * A wrapper around useMutation that ensures the CSRF token is available before executing the mutation.
 * If the CSRF token is not available, the mutation will not be executed.
 *
 * @param options - The options to pass to useMutation
 * @returns The result of useMutation
 */
export function useMutationWithCsrf<
  TData = unknown,
  TError = unknown,
  TVariables = void,
  TContext = unknown,
>(
  options: UseMutationOptions<TData, TError, TVariables, TContext>,
): UseMutationResult<TData, TError, TVariables, TContext> {
  const { isCsrfTokenAvailable, isCsrfLoading } = useAppContext();

  // Override the mutate function to check for CSRF token availability
  const originalMutate = useMutation(options).mutate;

  const mutate: typeof originalMutate = (variables, mutateOptions) => {
    // Only execute the mutation if the CSRF token is available or still loading
    // If we're still loading, the mutation might succeed once loading completes
    if (isCsrfTokenAvailable || isCsrfLoading) {
      originalMutate(variables, mutateOptions);
    } else {
      console.warn("CSRF token not available. Mutation not executed.");
      // Optionally, you could trigger some UI feedback here
    }
  };

  // Override the mutateAsync function as well
  const originalMutateAsync = useMutation(options).mutateAsync;

  const mutateAsync: typeof originalMutateAsync = async (
    variables,
    mutateOptions,
  ) => {
    if (isCsrfTokenAvailable || isCsrfLoading) {
      return originalMutateAsync(variables, mutateOptions);
    } else {
      console.warn("CSRF token not available. Mutation not executed.");
      throw new Error("CSRF token not available");
    }
  };

  // Get the original mutation result and override the mutate functions
  const mutationResult = useMutation(options);

  return {
    ...mutationResult,
    mutate,
    mutateAsync,
  };
}
