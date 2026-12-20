import { getState, update } from "@/lib/demo/store";
import { assertMember, groupOrThrow, requireUser } from "@/lib/services/mock/_helpers";

export const GIFT_STATUSES = [
  { value: "not_started", label: "Not started", tone: "muted" },
  { value: "bought", label: "Bought", tone: "blush" },
  { value: "shipped", label: "Shipped", tone: "gold" },
  { value: "delivered", label: "Delivered", tone: "green" },
];

export const giftStatusService = {
  async getMine(groupId) {
    const user = requireUser();
    const state = getState();
    assertMember(groupOrThrow(state, groupId), user.id);
    const record = state.gifts.find((gift) => gift.groupId === groupId && gift.santaId === user.id);
    return record?.status || "not_started";
  },

  async setMine(groupId, status) {
    const user = requireUser();
    const state = getState();
    assertMember(groupOrThrow(state, groupId), user.id);
    if (!GIFT_STATUSES.some((entry) => entry.value === status)) {
      throw new Error("That gift status is not recognised.");
    }
    const existing = state.gifts.find((gift) => gift.groupId === groupId && gift.santaId === user.id);
    update((current) => ({
      gifts: existing
        ? current.gifts.map((gift) =>
            gift.id === existing.id ? { ...gift, status, updatedAt: new Date().toISOString() } : gift,
          )
        : [
            ...current.gifts,
            { id: `gs_${groupId}_${user.id}`, groupId, santaId: user.id, status, updatedAt: new Date().toISOString() },
          ],
    }));
    return status;
  },

  /** Aggregate only — counts, never who is buying for whom. */
  async progress(groupId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    const total = group.memberIds.length;
    const counts = GIFT_STATUSES.reduce((acc, entry) => ({ ...acc, [entry.value]: 0 }), {});
    state.gifts
      .filter((gift) => gift.groupId === groupId && group.memberIds.includes(gift.santaId))
      .forEach((gift) => {
        counts[gift.status] = (counts[gift.status] || 0) + 1;
      });
    const complete = counts.delivered || 0;
    return {
      total,
      counts,
      percent: total ? Math.round((complete / total) * 100) : 0,
    };
  },
};