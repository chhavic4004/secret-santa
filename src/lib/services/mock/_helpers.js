import { getState, makeId } from "@/lib/demo/store";

export function requireUser() {
  const state = getState();
  const user = state.users.find((entry) => entry.id === state.sessionUserId);
  if (!user) throw new Error("Please sign in to continue.");
  return user;
}

export function groupOrThrow(state, groupId) {
  const group = state.groups.find((entry) => entry.id === groupId);
  if (!group) throw new Error("That group no longer exists.");
  return group;
}

export function assertMember(group, userId) {
  if (!group.memberIds.includes(userId)) {
    throw new Error("You are not a member of this group.");
  }
}

export function nameOf(state, userId) {
  return state.users.find((user) => user.id === userId)?.name || "A member";
}

export function santaOf(group, userId) {
  if (!group.draw) return null;
  return group.draw.assignments.find((pair) => pair.recipientId === userId)?.santaId || null;
}

export function recipientOf(group, userId) {
  if (!group.draw) return null;
  return group.draw.assignments.find((pair) => pair.santaId === userId)?.recipientId || null;
}

export function makeNotifications(state, userIds, text) {
  const now = new Date().toISOString();
  return userIds
    .filter((id) => state.users.some((user) => user.id === id))
    .map((userId) => ({ id: makeId("n"), userId, text, createdAt: now, read: false }));
}

export function groupSummary(state, group, userId) {
  return {
    id: group.id,
    name: group.name,
    budget: group.budget,
    eventDate: group.eventDate,
    inviteCode: group.inviteCode,
    organizerId: group.organizerId,
    memberCount: group.memberIds.length,
    drawn: Boolean(group.draw),
    isOrganizer: group.organizerId === userId,
    myMatchReady: Boolean(group.draw) && Boolean(recipientOf(group, userId)),
  };
}