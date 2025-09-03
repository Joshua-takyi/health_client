// appContext.tsx
"use client";
import axios, { type AxiosInstance } from "axios";
import { createContext, useContext, useMemo, useState } from "react";

const apiUrl =
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_PRODUCTION_URL
    : process.env.NEXT_PUBLIC_DEVELOPMENT_URL;

interface User {
  role: string;
  email: string;
  user_id: string;
  // Add other user properties as needed
}

interface AppContextTypes {
  api: AxiosInstance;
  user: User | null;
  setUser: (user: User | null) => void;
  setCsrfToken: (token: string | null) => void;
}

const AppContext = createContext<AppContextTypes | undefined>(undefined);

// This manager encapsulates CSRF token logic.
const createCsrfManager = (api: AxiosInstance) => {
  let csrfToken: string | null = null;
  let tokenPromise: Promise<string> | null = null;

  const setToken = (token: string | null) => {
    csrfToken = token;
    tokenPromise = null; // A new token has been set, so invalidate any pending fetches.
  };

  // This function is for the interceptor to get a token, fetching if necessary.
  const ensureToken = async (): Promise<string> => {
    if (csrfToken) {
      return Promise.resolve(csrfToken);
    }

    if (tokenPromise) {
      return tokenPromise;
    }

    tokenPromise = api
      .get("/csrf")
      .then((res) => {
        if (!res.data || !res.data.csrf_token) {
          throw new Error("No CSRF token found in response");
        }
        csrfToken = res.data.csrf_token;
        tokenPromise = null;
        return csrfToken;
      })
      .catch((error) => {
        tokenPromise = null;
        throw error;
      });
    return tokenPromise;
  };

  return { ensureToken, setToken };
};

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const { api, setCsrfToken } = useMemo(() => {
    const instance = axios.create({
      baseURL: apiUrl,
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
    });

    const csrfManager = createCsrfManager(instance);

    instance.interceptors.request.use(
      async (config) => {
        const method = config.method?.toLowerCase();
        const isMutation =
          method && ["post", "put", "patch", "delete"].includes(method);

        // The sign-in request does not need a CSRF token.
        const isSignInRequest = config.url === "/signin";

        if (isMutation && !isSignInRequest) {
          const token = await csrfManager.ensureToken();
          config.headers["X-CSRF-TOKEN"] = token;
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    return { api: instance, setCsrfToken: csrfManager.setToken };
  }, []);

  const contextValue = useMemo(
    () => ({
      api,
      user,
      setUser,
      setCsrfToken,
    }),
    [api, user, setUser, setCsrfToken],
  );

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
