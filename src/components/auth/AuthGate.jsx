
import { redirect } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { UserNotRegistered } from "@/components/auth/UserNotRegistered";
import { authQuery } from "@/lib/AuthContext";
import { DATA_MODE } from "@/lib/services";

class NotRegisteredError extends Error {}

export async function requireSignedIn({ context, location }) {
  if (DATA_MODE === "mock") {
    return {};
  }

  const { user, error } =
    await context.queryClient.ensureQueryData(authQuery);

  if (user) {
    return { user };
  }

  if (error?.type === "user_not_registered") {
    throw new NotRegisteredError(error.message);
  }

  throw redirect({
    to: "/login",
    search: {
      next: location.href,
    },
    replace: true,
  });
}

export function AuthGateError({ error }) {
  return error instanceof NotRegisteredError ? (
    <UserNotRegistered />
  ) : (
    <DefaultCatchBoundary error={error} />
  );
}
