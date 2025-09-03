# CSRF Token Handling

This application implements CSRF protection for all mutation requests. The CSRF token is automatically fetched when the application starts and included in the headers of all requests.

## How it works

1. The `AppProvider` component in `context/appContext.tsx` automatically fetches the CSRF token when the application initializes using React Query's `useQuery` hook.

2. The token is stored in the application context and automatically added to the `X-CSRF-TOKEN` header for all requests made through the `api` instance.

3. All mutations should use the `useMutationWithCsrf` hook instead of the standard `useMutation` hook to ensure the CSRF token is available before executing.

## Using CSRF-protected mutations

To create a mutation that requires the CSRF token:

```typescript
import { useMutationWithCsrf } from "@/hooks/useMutationWithCsrf";

const MyComponent = () => {
  const mutation = useMutationWithCsrf({
    mutationFn: (data) => api.post("/my-endpoint", data),
    onSuccess: () => {
      // Handle success
    },
    onError: (error) => {
      // Handle error
    }
  });

  const handleSubmit = (data) => {
    mutation.mutate(data);
  };

  // The mutation will automatically wait for the CSRF token to be available
  // before executing the request
};
```

## Checking CSRF token availability

You can check if the CSRF token is available in any component by using the app context:

```typescript
import { useAppContext } from "@/context/appContext";

const MyComponent = () => {
  const { isCsrfTokenAvailable, isCsrfLoading } = useAppContext();
  
  if (isCsrfLoading) {
    return <div>Loading...</div>;
  }
  
  if (!isCsrfTokenAvailable) {
    return <div>CSRF token not available</div>;
  }
  
  // Component content here
};
```

## Manual CSRF protection

For cases where you need to manually ensure CSRF protection, you can use the utility functions in `lib/csrfUtils.ts`:

```typescript
import { isCsrfTokenReady } from "@/lib/csrfUtils";
import { useAppContext } from "@/context/appContext";

const MyComponent = () => {
  const context = useAppContext();
  
  const handleRequest = () => {
    if (isCsrfTokenReady(context)) {
      // Safe to make request
      context.api.post("/my-endpoint", data);
    } else {
      // Handle case where CSRF token is not ready
      console.warn("CSRF token not available");
    }
  };
};
```