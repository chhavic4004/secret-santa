import { useSyncExternalStore } from "react";
import { getState, getVersion, subscribe } from "@/lib/demo/store";

/** Re-renders whenever the demo store changes (any tab of the app). */
export function useDemoState() {
  useSyncExternalStore(subscribe, getVersion, () => 0);
  return getState();
}

export function useCurrentUser() {
  const state = useDemoState();
  return state.users.find((user) => user.id === state.sessionUserId) || null;
}

export function useActiveGroup() {
  const state = useDemoState();
  const user = state.users.find((entry) => entry.id === state.sessionUserId) || null;
  if (!user) return null;
  const mine = state.groups.filter((group) => group.memberIds.includes(user.id));
  return mine.find((group) => group.id === state.activeGroupId) || mine[0] || null;
}

export function useGroup(groupId) {
  const state = useDemoState();
  return state.groups.find((group) => group.id === groupId) || null;
}

export function useUsersById() {
  const state = useDemoState();
  return Object.fromEntries(state.users.map((user) => [user.id, user]));
}