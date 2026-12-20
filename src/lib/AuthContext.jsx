
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { DATA_MODE } from "@/lib/services";
import {
  completeCognitoLogin,
  consumeCognitoReturnTo,
  getCognitoUser,
  signOutFromCognito,
} from "@/lib/cognito";
import { currentUrl } from "@/lib/authReturnTo";

async function resolveCognitoUser() {
  // Prevent browser-only APIs from running during server-side rendering.
  if (typeof window === "undefined") {
    return null;
  }

  const params = new URLSearchParams(window.location.search);

  if (params.has("error")) {
    const errorDescription =
      params.get("error_description") || params.get("error");

    window.history.replaceState(
      {},
      document.title,
      window.location.pathname,
    );

    throw new Error(errorDescription);
  }

  if (params.has("code")) {
    const session = await completeCognitoLogin();

    const destination = consumeCognitoReturnTo();

    // Remove the OAuth authorization code from the visible URL.
    window.history.replaceState(
      {},
      document.title,
      destination,
    );

    const profile = session.profile || {};

    return {
      id: profile.sub,
      email: profile.email,
      name:
        profile.name ||
        profile.given_name ||
        profile.email ||
        "Santa member",
      ...profile,
    };
  }

  const session = await getCognitoUser();

  if (!session) return null;

  const profile = session.profile || {};

  return {
    id: profile.sub,
    email: profile.email,
    name:
      profile.name ||
      profile.given_name ||
      profile.email ||
      "Santa member",
    ...profile,
  };
}

export const authQuery = queryOptions({
  queryKey: ["auth", "me"],

  queryFn: async () => {
    if (DATA_MODE === "api") {
      const user = await resolveCognitoUser();
      return { user, error: null };
    }

    if (!base44.auth.hasToken()) {
      return { user: null, error: null };
    }

    try {
      return {
        user: await base44.auth.me(),
        error: null,
      };
    } catch (err) {
      if (
        err?.data?.extra_data?.reason === "user_not_registered"
      ) {
        return {
          user: null,
          error: {
            type: "user_not_registered",
            message: "Not registered",
          },
        };
      }

      if (err?.status === 401 || err?.status === 403) {
        return { user: null, error: null };
      }

      throw err;
    }
  },

  staleTime: Infinity,
  retry: false,
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery(authQuery);

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: !!data?.user,
      isLoadingAuth: isPending,

      authError:
        data?.error ??
        (error
          ? {
              type: "unknown",
              message:
                error.message ?? "Failed to load session",
            }
          : null),

      refresh: () =>
        queryClient.fetchQuery({
          ...authQuery,
          staleTime: 0,
        }),

      logout: async () => {
        queryClient.setQueryData(authQuery.queryKey, {
          user: null,
          error: null,
        });

        if (DATA_MODE === "api") {
          await signOutFromCognito();
          return;
        }

        if (typeof window !== "undefined") {
          base44.auth.logout(window.location.origin);
        }
      },

      navigateToLogin: () => {
        if (typeof window === "undefined") return;

        if (DATA_MODE === "api") {
          window.location.assign(
            `/login?next=${encodeURIComponent("/dashboard")}`,
          );
          return;
        }

        base44.auth.redirectToLogin(currentUrl());
      },
    }),
    [data, error, isPending, queryClient],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }

  return ctx;
}
