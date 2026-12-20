import { getState, makeId, update } from "@/lib/demo/store";
import { assertMember, groupOrThrow, requireUser, recipientOf } from "@/lib/services/mock/_helpers";

function cleanItem(item) {
  const name = String(item.name || "").trim();
  if (!name) throw new Error("Give the item a name.");
  const price = Number(item.price);
  if (Number.isNaN(price) || price < 0) throw new Error("Enter a price of zero or more.");
  return {
    name,
    price,
    url: String(item.url || "").trim(),
    size: String(item.size || "").trim(),
    colour: String(item.colour || "").trim(),
    notes: String(item.notes || "").trim(),
    image: String(item.image || "").trim(),
  };
}

export const wishlistService = {
  async listMine(groupId) {
    const user = requireUser();
    return getState().wishlist
      .filter((item) => item.groupId === groupId && item.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  /** Only the assigned santa may read somebody else's list. */
  async listForRecipient(groupId, recipientId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    if (recipientOf(group, user.id) !== recipientId) {
      throw new Error("You can only see the wishlist of the person you are buying for.");
    }
    return state.wishlist
      .filter((item) => item.groupId === groupId && item.userId === recipientId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async add(groupId, item) {
    const user = requireUser();
    const state = getState();
    assertMember(groupOrThrow(state, groupId), user.id);
    const clean = cleanItem(item);
    const record = {
      id: makeId("w"),
      groupId,
      userId: user.id,
      createdAt: new Date().toISOString(),
      ...clean,
    };
    update((current) => ({ wishlist: [...current.wishlist, record] }));
    return record;
  },

  async update(itemId, patch) {
    const user = requireUser();
    const state = getState();
    const existing = state.wishlist.find((item) => item.id === itemId);
    if (!existing) throw new Error("That wishlist item no longer exists.");
    if (existing.userId !== user.id) throw new Error("You can only edit your own wishlist.");
    const clean = cleanItem({ ...existing, ...patch });
    update((current) => ({
      wishlist: current.wishlist.map((item) => (item.id === itemId ? { ...item, ...clean } : item)),
    }));
    return { ...existing, ...clean };
  },

  async remove(itemId) {
    const user = requireUser();
    const state = getState();
    const existing = state.wishlist.find((item) => item.id === itemId);
    if (!existing) return;
    if (existing.userId !== user.id) throw new Error("You can only remove your own wishlist items.");
    update((current) => ({ wishlist: current.wishlist.filter((item) => item.id !== itemId) }));
  },
};