import { getState, makeId, update } from "@/lib/demo/store";
import { assertMember, groupOrThrow, requireUser } from "@/lib/services/mock/_helpers";

export const exclusionService = {
  async list(groupId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    return state.exclusions
      .filter((rule) => rule.groupId === groupId)
      .map((rule) => ({
        ...rule,
        aName: state.users.find((entry) => entry.id === rule.aId)?.name || "Member",
        bName: state.users.find((entry) => entry.id === rule.bId)?.name || "Member",
      }));
  },

  async add(groupId, { aId, bId, label }) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    if (!aId || !bId) throw new Error("Pick two people to keep apart.");
    if (aId === bId) throw new Error("A person cannot be excluded from themselves.");
    if (!group.memberIds.includes(aId) || !group.memberIds.includes(bId)) {
      throw new Error("Both people need to be in this group.");
    }
    const duplicate = state.exclusions.some(
      (rule) =>
        rule.groupId === groupId &&
        ((rule.aId === aId && rule.bId === bId) || (rule.aId === bId && rule.bId === aId)),
    );
    if (duplicate) throw new Error("That pair is already excluded.");
    const record = {
      id: makeId("x"),
      groupId,
      aId,
      bId,
      label: String(label || "").trim() || "Excluded pair",
    };
    update((current) => ({ exclusions: [...current.exclusions, record] }));
    return record;
  },

  async remove(ruleId) {
    requireUser();
    update((current) => ({ exclusions: current.exclusions.filter((rule) => rule.id !== ruleId) }));
  },
};