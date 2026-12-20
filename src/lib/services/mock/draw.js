import { getState, update } from "@/lib/demo/store";
import { evaluate, solve, toPairs, buildAllowed } from "@/lib/demo/draw-core";
import {
  assertMember,
  groupOrThrow,
  makeNotifications,
  nameOf,
  requireUser,
} from "@/lib/services/mock/_helpers";

const STATUSES = ["not_started", "bought", "shipped", "delivered"];

export const drawService = {
  async feasibility(groupId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    const exclusions = state.exclusions.filter((rule) => rule.groupId === groupId);
    const result = evaluate(group.memberIds, exclusions, (id) => nameOf(state, id));
    return {
      ok: result.ok,
      reasons: result.reasons,
      tight: result.tight.map((entry) => ({ id: entry.id, name: nameOf(state, entry.id), count: entry.count })),
      memberCount: group.memberIds.length,
      exclusionCount: exclusions.length,
      drawn: Boolean(group.draw),
      isOrganizer: group.organizerId === user.id,
    };
  },

  /** Validates first; nothing is written unless a complete draw exists. */
  async run(groupId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    if (group.organizerId !== user.id) throw new Error("Only the organiser can run the draw.");
    if (group.draw) throw new Error("This group has already been drawn.");
    if (group.memberIds.length < 3) throw new Error("You need at least three members for a draw.");

    const exclusions = state.exclusions.filter((rule) => rule.groupId === groupId);
    const check = evaluate(group.memberIds, exclusions, (id) => nameOf(state, id));
    if (!check.ok) {
      throw new Error(check.reasons[0]?.text || "This group cannot be drawn with the current rules.");
    }

    const solution = solve(group.memberIds, buildAllowed(group.memberIds, exclusions));
    if (!solution) throw new Error("No valid draw exists with these rules. Adjust the exclusions and try again.");
    const assignments = toPairs(solution);
    if (assignments.length !== group.memberIds.length) {
      throw new Error("The draw came back incomplete. Please try again.");
    }

    update((current) => ({
      groups: current.groups.map((entry) =>
        entry.id === groupId
          ? { ...entry, draw: { assignments, createdAt: new Date().toISOString() } }
          : entry,
      ),
      gifts: [
        ...current.gifts.filter((gift) => gift.groupId !== groupId),
        ...group.memberIds.map((santaId) => ({
          id: `gs_${groupId}_${santaId}`,
          groupId,
          santaId,
          status: "not_started",
          updatedAt: new Date().toISOString(),
        })),
      ],
      notifications: [
        ...current.notifications,
        ...makeNotifications(
          current,
          group.memberIds,
          `Your Secret Santa match for "${group.name}" is ready. Only you can open it.`,
        ),
      ],
    }));

    return { assignments: assignments.length };
  },

  /** Organiser-only escape hatch for demos: clears the draw without revealing it. */
  async reset(groupId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    if (group.organizerId !== user.id) throw new Error("Only the organiser can reset the draw.");
    update((current) => ({
      groups: current.groups.map((entry) => (entry.id === groupId ? { ...entry, draw: null } : entry)),
      gifts: current.gifts.filter((gift) => gift.groupId !== groupId),
    }));
  },

  async statuses() {
    return STATUSES;
  },
};