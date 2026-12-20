/**
 * AWS-backed implementation. Same function names and return shapes as
 * `src/lib/services/mock`, so switching `VITE_DATA_MODE=api` changes nothing in
 * the UI.
 *
 * Target stack:
 *   Cognito user pool  -> identity, authorises every request
 *   API Gateway HTTP API (/v1) -> routes below
 *   Lambda             -> one handler per service, all ownership checks server side
 *   DynamoDB           -> groups, memberships, wishlists, exclusions, draws, hints, gifts
 *
 * The browser never receives an AWS credential: it sends the Cognito ID token
 * to our own API, and the API decides what the caller may see. There is no
 * endpoint that returns a full assignment list; matches are read one at a time
 * by the caller's Cognito sub.
 */

import { fetchAuthSession } from "aws-amplify/auth";
import "@/lib/cognito";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

async function token() {
  try {
    const session = await fetchAuthSession();
    return session.tokens?.idToken?.toString() ?? null;
  } catch {
    return null;
  }
}

async function request(path, { method = "GET", body } = {}) {
  const idToken = await token();
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    try {
      const payload = await response.json();
      message = payload?.message || message;
    } catch {
      /* non-JSON error */
    }
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

const groupPath = (groupId, suffix = "") => `/v1/groups/${groupId}${suffix}`;

export const authService = {
  listAccounts: () => request("/v1/demo/accounts"),
  currentUser: () => request("/v1/me"),
  signIn: (userId) => request("/v1/demo/session", { method: "POST", body: { userId } }),
  signInWithEmail: (payload) => request("/v1/session", { method: "POST", body: payload }),
  signOut: () => request("/v1/session", { method: "DELETE" }),
  updateProfile: (patch) => request("/v1/me", { method: "PATCH", body: patch }),
};

export const groupService = {
  listMine: () => request("/v1/groups"),
  get: (groupId) => request(groupPath(groupId)),
  create: (payload) => request("/v1/groups", { method: "POST", body: payload }),
  join: (code) => request("/v1/groups/join", { method: "POST", body: { code } }),
  previewByCode: (code) => request(`/v1/groups/lookup?code=${encodeURIComponent(code)}`),
  leave: (groupId) => request(groupPath(groupId, "/membership"), { method: "DELETE" }),
  removeMember: (groupId, memberId) =>
    request(groupPath(groupId, `/members/${memberId}`), { method: "DELETE" }),
  setActive: () => Promise.resolve(null),
};

export const wishlistService = {
  listMine: (groupId) => request(groupPath(groupId, "/wishlist")),
  listForRecipient: (groupId, recipientId) =>
    request(groupPath(groupId, `/wishlist/for/${recipientId}`)),
  add: (groupId, item) => request(groupPath(groupId, "/wishlist"), { method: "POST", body: item }),
  update: (itemId, patch) => request(`/v1/wishlist/${itemId}`, { method: "PATCH", body: patch }),
  remove: (itemId) => request(`/v1/wishlist/${itemId}`, { method: "DELETE" }),
};

export const exclusionService = {
  list: (groupId) => request(groupPath(groupId, "/exclusions")),
  add: (groupId, payload) => request(groupPath(groupId, "/exclusions"), { method: "POST", body: payload }),
  remove: (ruleId) => request(`/v1/exclusions/${ruleId}`, { method: "DELETE" }),
};

export const drawService = {
  feasibility: (groupId) => request(groupPath(groupId, "/draw/feasibility")),
  run: (groupId) => request(groupPath(groupId, "/draw"), { method: "POST" }),
  reset: (groupId) => request(groupPath(groupId, "/draw"), { method: "DELETE" }),
  statuses: () => Promise.resolve(["not_started", "bought", "shipped", "delivered"]),
};

export const matchService = {
  getMyMatch: (groupId) => request(groupPath(groupId, "/my-match")),
  amISomeonesSanta: (groupId) => request(groupPath(groupId, "/my-match/exists")),
  recipientLabel: (groupId) => request(groupPath(groupId, "/my-match/label")),
};

export const hintChatService = {
  threads: (groupId) => request(groupPath(groupId, "/hints")),
  send: (groupId, threadKey, text) =>
    request(groupPath(groupId, `/hints/${threadKey}`), { method: "POST", body: { text } }),
};

export const giftStatusService = {
  getMine: (groupId) => request(groupPath(groupId, "/gift")),
  setMine: (groupId, status) => request(groupPath(groupId, "/gift"), { method: "PUT", body: { status } }),
  progress: (groupId) => request(groupPath(groupId, "/gift/progress")),
};

export const shippingService = {
  getMine: () => request("/v1/me/shipping"),
  save: (payload) => request("/v1/me/shipping", { method: "PUT", body: payload }),
};

export const notificationService = {
  listMine: () => request("/v1/notifications"),
  markAllRead: () => request("/v1/notifications/read", { method: "POST" }),
  dismiss: (id) => request(`/v1/notifications/${id}`, { method: "DELETE" }),
};

export const GIFT_STATUSES = [
  { value: "not_started", label: "Not started", tone: "muted" },
  { value: "bought", label: "Bought", tone: "blush" },
  { value: "shipped", label: "Shipped", tone: "gold" },
  { value: "delivered", label: "Delivered", tone: "green" },
];