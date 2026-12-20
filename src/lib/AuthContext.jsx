
import "aws-amplify/auth/enable-oauth-listener";
import { COGNITO_LOGOUT_URL } from "./cognito";
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  fetchAuthSession,
  getCurrentUser,
  signInWithRedirect,
  signOut,
} from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";
import { DATA_MODE } from "@/lib/services";
import { clearMockSession, syncCognitoUser } from "@/lib/services/mock/auth";

export const POST_LOGIN_REDIRECT_KEY = "ss_post_login_redirect";
const SESSION_TIMEOUT_MS = 8000;

function safeNextPath(value) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/login")
  ) {
    return "/dashboard";
  }
  return value;
}

function withTimeout(promise, ms, message) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(message);
      err.name = "AuthTimeoutError";
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    clearTimeout(timer);
  });
}

async function resolveSessionUser() {
  const current = await getCurrentUser();
  const session = await fetchAuthSession();
  const payload = session.tokens?.idToken?.payload ?? {};
  const email = typeof payload.email === "string" ? payload.email : "";
  const name =
    (typeof payload.name === "string" && payload.name) ||
    (typeof payload.given_name === "string" && payload.given_name) ||
    (email ? email.split("@")[0] : "") ||
    current.username;

  const user = {
    id: current.userId,
    sub: current.userId,
    username: current.username,
    email,
    name,
    phone: typeof payload.phone_number === "string" ? payload.phone_number : "",
  };

  if (DATA_MODE === "mock") {
    syncCognitoUser(user);
  }

  return user;
}

export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => {
    try {
      const user = await withTimeout(
        resolveSessionUser(),
        SESSION_TIMEOUT_MS,
        "Checking your session took too long. Please try signing in again.",
      );
      return { user, error: null };
    } catch (err) {
      if (err?.name === "UserUnAuthenticatedException") {
        return { user: null, error: null };
      }
      if (err?.name === "NotAuthorizedException" || err?.name === "AuthTimeoutError") {
        console.warn("Cognito session check did not complete:", err?.message || err);
        return {
          user: null,
          error: {
            type: err.name,
            message: err.message || "Your session expired. Please sign in again.",
          },
        };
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
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  const handlingOAuthRef = useRef(false);
  const [isClient, setIsClient] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    let active = true;

    const unsubscribe = Hub.listen("auth", ({ payload }) => {
      if (!active) return;

      switch (payload.event) {
        case "signInWithRedirect":
        case "signedIn": {
          if (handlingOAuthRef.current) return;
          handlingOAuthRef.current = true;

          queryClient
            .fetchQuery({ ...authQuery, staleTime: 0 })
            .then((result) => {
              if (!active || !result?.user) return;
              const pending =
                typeof window !== "undefined"
                  ? window.sessionStorage.getItem(POST_LOGIN_REDIRECT_KEY)
                  : null;
              if (pending) {
                window.sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);
                navigateRef.current({ to: safeNextPath(pending), replace: true });
              } else if (
                payload.event === "signInWithRedirect" &&
                typeof window !== "undefined" &&
                window.location.pathname === "/"
              ) {
                navigateRef.current({ to: "/dashboard", replace: true });
              }
            })
            .catch((err) => {
              console.error("Failed to refresh Cognito session after sign-in:", err);
            })
            .finally(() => {
              handlingOAuthRef.current = false;
            });
          break;
        }
        case "signInWithRedirect_failure": {
          if (typeof window !== "undefined") {
            window.sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);
          }
          const oauthErr = payload?.data?.error;
          queryClient.setQueryData(authQuery.queryKey, {
            user: null,
            error: {
              type: oauthErr?.name || "oauth_error",
              message: oauthErr?.message || "Unable to complete sign-in. Please try again.",
            },
          });
          break;
        }
        case "signedOut": {
          if (typeof window !== "undefined") {
            window.sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);
          }
          if (DATA_MODE === "mock") {
            clearMockSession();
          }
          queryClient.setQueryData(authQuery.queryKey, {
            user: null,
            error: null,
          });
          break;
        }
        default:
          break;
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [queryClient]);

  const { data, error, isPending } = useQuery({
    ...authQuery,
    enabled: isClient && !isLoggingOut,
  });

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: !!data?.user,
      isLoadingAuth: !isClient || isPending,
      isLoggingOut,
      authError: data?.error ?? (
        error
          ? { type: "unknown", message: error.message ?? "Failed to load session" }
          : null
      ),
      refresh: () =>
        queryClient.fetchQuery({ ...authQuery, staleTime: 0 }),
      logout: async () => {
        setIsLoggingOut(true);
        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);
        }
        try {
          await signOut();
        } catch (err) {
          console.warn("Amplify signOut reported an error:", err?.message || err);
        } finally {
          if (DATA_MODE === "mock") {
            clearMockSession();
          }
          queryClient.setQueryData(authQuery.queryKey, {
            user: null,
            error: null,
          });
          // Guarantee Cognito Hosted UI session cookies are cleared even if
          // Amplify's local oauthSignIn flag was missing or stale.
          if (typeof window !== "undefined") {
            window.location.assign(COGNITO_LOGOUT_URL);
          }
        }
      },
      navigateToLogin: () => signInWithRedirect({ options: { prompt: "LOGIN" } }),
    }),
    [data, error, isClient, isLoggingOut, isPending, queryClient],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
