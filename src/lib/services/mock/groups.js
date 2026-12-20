import { getState, inviteCode, makeId, update } from "@/lib/demo/store";
import { repair } from "@/lib/demo/draw-core";
import {
  assertMember,
  groupOrThrow,
  groupSummary,
  makeNotifications,
  nameOf,
  requireUser,
} from "@/lib/services/mock/_helpers";

function removeMember(state, groupId, userId) {
  const group = groupOrThrow(state, groupId);
  const remaining = group.memberIds.filter((id) => id !== userId);
  const exclusions = state.exclusions.filter(
    (rule) => rule.groupId !== groupId || (rule.aId !== userId && rule.bId !== userId),
  );

  let draw = group.draw;
  let notifications = state.notifications;

  if (draw) {
    const result = repair(remaining, exclusions.filter((rule) => rule.groupId === groupId), draw.assignments);
    if (result.ok) {
      draw = {
        assignments: result.assignments,
        createdAt: draw.createdAt,
        repairedAt: new Date().toISOString(),
        repairMode: result.mode,
      };
      notifications = [
        ...notifications,
        ...makeNotifications(
          state,
          result.changed,
          `${nameOf(state, userId)} left "${group.name}", so your Secret Santa match was updated. Open your match to see who you are buying for.`,
        ),
      ];
    } else {
      draw = null;
      notifications = [
        ...notifications,
        ...makeNotifications(
          state,
          remaining,
          `The draw for "${group.name}" was reset because no valid arrangement is left after a member left. The organiser can run a new draw.`,
        ),
      ];
    }
  }

  return {
    groups: state.groups.map((entry) =>
      entry.id === groupId ? { ...entry, memberIds: remaining, draw } : entry,
    ),
    exclusions,
    notifications,
    gifts: state.gifts.filter((gift) => gift.groupId !== groupId || gift.santaId !== userId),
  };
}

export const groupService = {
  async listMine() {
    const user = requireUser();
    const state = getState();
    return state.groups
      .filter((group) => group.memberIds.includes(user.id))
      .map((group) => groupSummary(state, group, user.id));
  },

  async get(groupId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    return {
      ...groupSummary(state, group, user.id),
      members: group.memberIds.map((id) => {
        const member = state.users.find((entry) => entry.id === id);
        return {
          id,
          name: member?.name || "Member",
          accent: member?.accent || "#C90012",
          isOrganizer: group.organizerId === id,
          isYou: id === user.id,
          hasWishlist: state.wishlist.some((item) => item.groupId === groupId && item.userId === id),
        };
      }),
      drawnAt: group.draw?.createdAt || null,
      repairedAt: group.draw?.repairedAt || null,
    };
  },

  async create({ name, budget, eventDate }) {
    const user = requireUser();
    const cleanName = String(name || "").trim();
    if (cleanName.length < 3) throw new Error("Give your group a name of at least 3 characters.");
    const amount = Number(budget);
    if (!amount || amount <= 0) throw new Error("Set a gift budget greater than zero.");
    if (!eventDate) throw new Error("Pick the date you are exchanging gifts.");

    const group = {
      id: makeId("g"),
      name: cleanName,
      budget: amount,
      eventDate,
      inviteCode: inviteCode(),
      organizerId: user.id,
      memberIds: [user.id],
      createdAt: new Date().toISOString(),
      draw: null,
    };
    update((state) => ({ groups: [...state.groups, group], activeGroupId: group.id }));
    return groupSummary(getState(), group, user.id);
  },

  async join(code) {
    const user = requireUser();
    const clean = String(code || "").trim().toUpperCase();
    if (!clean) throw new Error("Enter the invite code your organiser shared.");
    const state = getState();
    const group = state.groups.find((entry) => entry.inviteCode.toUpperCase() === clean);
    if (!group) throw new Error("No group matches that invite code. Check it and try again.");
    if (group.memberIds.includes(user.id)) {
      update(() => ({ activeGroupId: group.id }));
      return groupSummary(state, group, user.id);
    }
    update((current) => ({
      groups: current.groups.map((entry) =>
        entry.id === group.id ? { ...entry, memberIds: [...entry.memberIds, user.id] } : entry,
      ),
      activeGroupId: group.id,
    }));
    return groupSummary(getState(), getState().groups.find((entry) => entry.id === group.id), user.id);
  },

  async leave(groupId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    if (group.organizerId === user.id && group.memberIds.length > 1) {
      throw new Error("Organisers cannot leave while others are still in the group. Remove members first.");
    }
    const next = removeMember(state, groupId, user.id);
    update((current) => ({
      ...next,
      activeGroupId: current.activeGroupId === groupId ? null : current.activeGroupId,
    }));
  },

  async removeMember(groupId, memberId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    if (group.organizerId !== user.id) throw new Error("Only the organiser can remove members.");
    if (memberId === user.id) throw new Error("Use leave group to remove yourself.");
    if (!group.memberIds.includes(memberId)) throw new Error("That person is no longer in the group.");
    update(() => removeMember(state, groupId, memberId));
  },

  async setActive(groupId) {
    update(() => ({ activeGroupId: groupId }));
  },

  async previewByCode(code) {
    const clean = String(code || "").trim().toUpperCase();
    const group = getState().groups.find((entry) => entry.inviteCode.toUpperCase() === clean);
    if (!group) return null;
    return { name: group.name, memberCount: group.memberIds.length, budget: group.budget };
  },
};