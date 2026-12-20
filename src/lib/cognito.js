
import { UserManager, WebStorageStateStore } from "oidc-client-ts";
import { sanitizeReturnTo } from "@/lib/authReturnTo";

const userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID;
const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID;
const redirectUri = import.meta.env.VITE_COGNITO_REDIRECT_URI;
const logoutUri = import.meta.env.VITE_COGNITO_LOGOUT_URI;

const authority = `https://cognito-idp.ap-south-1.amazonaws.com/${userPoolId}`;

const RETURN_TO_KEY = "sss.cognito.returnTo";

if (!userPoolId || !clientId || !redirectUri || !logoutUri) {
  throw new Error(
    "Missing Cognito environment variables. Check .env.local."
  );
}

// Create the Cognito manager only inside the browser.
// This prevents window/sessionStorage errors during server rendering.
let cognitoUserManager = null;

function getCognitoUserManager() {
  if (typeof window === "undefined") {
    throw new Error("Cognito authentication is only available in the browser.");
  }

  if (!cognitoUserManager) {
    cognitoUserManager = new UserManager({
      authority,
      client_id: clientId,
      redirect_uri: redirectUri,
      post_logout_redirect_uri: logoutUri,
      response_type: "code",
      scope: "openid email phone",

      userStore: new WebStorageStateStore({
        store: window.sessionStorage,
      }),

      stateStore: new WebStorageStateStore({
        store: window.sessionStorage,
      }),

      automaticSilentRenew: false,
      loadUserInfo: true,
    });
  }

  return cognitoUserManager;
}

export async function signInWithCognito(returnTo = "/dashboard") {
  const safeDestination = sanitizeReturnTo(returnTo);

  await getCognitoUserManager().signinRedirect({
    state: {
      returnTo: safeDestination,
    },
  });
}

export async function completeCognitoLogin() {
  const user = await getCognitoUserManager().signinRedirectCallback();

  if (!user?.id_token) {
    throw new Error("Cognito did not return an ID token.");
  }

  window.sessionStorage.setItem("sss.cognito.idToken", user.id_token);

  const returnTo = sanitizeReturnTo(user.state?.returnTo);

  window.sessionStorage.setItem(RETURN_TO_KEY, returnTo);

  return user;
}

export function consumeCognitoReturnTo() {
  const destination = window.sessionStorage.getItem(RETURN_TO_KEY);

  window.sessionStorage.removeItem(RETURN_TO_KEY);

  return destination || "/dashboard";
}

export async function signOutFromCognito() {
  window.sessionStorage.removeItem("sss.cognito.idToken");
  window.sessionStorage.removeItem(RETURN_TO_KEY);

  await getCognitoUserManager().signoutRedirect();
}

export async function getCognitoUser() {
  const user = await getCognitoUserManager().getUser();

  if (!user || user.expired) {
    window.sessionStorage.removeItem("sss.cognito.idToken");
    return null;
  }

  if (user.id_token) {
    window.sessionStorage.setItem("sss.cognito.idToken", user.id_token);
  }

  return user;
}
