import { getState } from "@/lib/demo/store";
import {
  assertMember,
  groupOrThrow,
  nameOf,
  recipientOf,
  requireUser,
} from "@/lib/services/mock/_helpers";

export const matchService = {
  /**
   * Returns ONLY the caller's own assignment. There is deliberately no
   * "list all matches" call anywhere in this service — the Lambda equivalent
   * reads the single item keyed by (groupId, santaId) using the Cognito sub.
   */
  async getMyMatch(groupId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    if (!group.draw) return null;

    const recipientId = recipientOf(group, user.id);
    if (!recipientId) return null;
    const recipient = state.users.find((entry) => entry.id === recipientId);
    if (!recipient) return null;

    const gift = state.gifts.find((entry) => entry.groupId === groupId && entry.santaId === user.id);

    return {
      recipient: {
        id: recipient.id,
        name: recipient.name,
        city: recipient.city || "",
        address: recipient.shareAddress ? recipient.address || "" : "",
        shareAddress: Boolean(recipient.shareAddress),
        accent: recipient.accent,
      },
      wishlist: state.wishlist
        .filter((item) => item.groupId === groupId && item.userId === recipientId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      giftStatus: gift?.status || "not_started",
      budget: group.budget,
      groupName: group.name,
      drawnAt: group.draw.createdAt,
    };
  },

  async amISomeonesSanta(groupId) {
    const user = requireUser();
    const group = groupOrThrow(getState(), groupId);
    return Boolean(recipientOf(group, user.id));
  },

  async recipientLabel(groupId) {
    const user = requireUser();
    const group = groupOrThrow(getState(), groupId);
    const recipientId = recipientOf(group, user.id);
    return recipientId ? nameOf(getState(), recipientId) : null;
  },
};