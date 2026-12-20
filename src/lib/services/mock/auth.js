import { getState, makeId, update } from "@/lib/demo/store";
import { DEMO_ACCOUNTS } from "@/lib/demo/seed";

/**
 * Ensures the currently authenticated Cognito user exists in the local mock
 * store and owns the active mock session while the app runs in mock mode.
 * Preserves any profile/shipping fields the user already saved locally.
 */
export function syncCognitoUser(authUser) {
  if (!authUser?.id) return null;
  const cleanEmail = String(authUser.email || "").trim().toLowerCase();
  const displayName =
    String(authUser.name || "").trim() ||
    (cleanEmail ? cleanEmail.split("@")[0] : "") ||
    "Member";

  update((state) => {
    const existing = state.users.find((entry) => entry.id === authUser.id);
    const nextUsers = existing
      ? state.users.map((entry) =>
          entry.id === authUser.id
            ? {
                ...entry,
                email: cleanEmail || entry.email,
                name: entry.name || displayName,
                isCognito: true,
              }
            : entry,
        )
      : [
          ...state.users,
          {
            id: authUser.id,
            name: displayName,
            email: cleanEmail,
            city: "",
            address: "",
            shareAddress: false,
            accent: DEMO_ACCOUNTS[state.users.length % DEMO_ACCOUNTS.length].accent,
            isCognito: true,
          },
        ];

    const mine = state.groups.filter((group) => group.memberIds.includes(authUser.id));
    return {
      users: nextUsers,
      sessionUserId: authUser.id,
      activeGroupId: mine.some((group) => group.id === state.activeGroupId)
        ? state.activeGroupId
        : mine[0]?.id || null,
    };
  });

  return getState().users.find((entry) => entry.id === authUser.id) || null;
}

export function clearMockSession() {
  update(() => ({ sessionUserId: null }));
}

/**
 * Mock authService. Mirrors the interface the Cognito-backed API implements:
 * listAccounts / currentUser / signIn / signInWithEmail / signOut / updateProfile.
 * There are no passwords in demo mode; the switcher simply changes the session.
 */
export const authService = {
  async listAccounts() {
    return getState().users;
  },

  async currentUser() {
    const state = getState();
    return state.users.find((user) => user.id === state.sessionUserId) || null;
  },

  async signIn(userId) {
    const state = getState();
    const user = state.users.find((entry) => entry.id === userId);
    if (!user) throw new Error("That demo account is not available.");
    const mine = state.groups.filter((group) => group.memberIds.includes(user.id));
    update(() => ({
      sessionUserId: user.id,
      activeGroupId: mine.some((group) => group.id === state.activeGroupId)
        ? state.activeGroupId
        : mine[0]?.id || null,
    }));
    return user;
  },

  async signInWithEmail({ email, name, city }) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanName = String(name || "").trim();
    if (!cleanEmail.includes("@")) throw new Error("Enter a valid email address.");
    if (!cleanName) throw new Error("Tell us your name so your group recognises you.");

    const state = getState();
    let user = state.users.find((entry) => entry.email.toLowerCase() === cleanEmail);
    if (!user) {
      user = {
        id: makeId("u"),
        name: cleanName,
        email: cleanEmail,
        city: String(city || "").trim(),
        address: "",
        shareAddress: false,
        accent: DEMO_ACCOUNTS[state.users.length % DEMO_ACCOUNTS.length].accent,
      };
      update((current) => ({ users: [...current.users, user] }));
    }
    await this.signIn(user.id);
    return user;
  },

  async signOut() {
    update(() => ({ sessionUserId: null }));
  },

  async updateProfile(patch) {
    const user = getState().users.find((entry) => entry.id === getState().sessionUserId);
    if (!user) throw new Error("Please sign in to continue.");
    update((state) => ({
      users: state.users.map((entry) => (entry.id === user.id ? { ...entry, ...patch } : entry)),
    }));
    return { ...user, ...patch };
  },
};