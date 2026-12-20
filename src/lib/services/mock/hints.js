import { getState, makeId, update } from "@/lib/demo/store";
import {
  assertMember,
  groupOrThrow,
  recipientOf,
  requireUser,
  santaOf,
} from "@/lib/services/mock/_helpers";

function shape(messages) {
  return messages
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((message) => ({
      id: message.id,
      text: message.text,
      fromRole: message.fromRole,
      createdAt: message.createdAt,
    }));
}

/**
 * Two anonymous threads per drawn member:
 *  - "incoming": messages between the caller and the person buying for them
 *  - "outgoing": messages between the caller and the person they are buying for
 * Neither side ever receives a name or user id, only the role label.
 */
export const hintChatService = {
  async threads(groupId) {
    const user = requireUser();
    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    if (!group.draw) return [];

    const mySanta = santaOf(group, user.id);
    const myRecipient = recipientOf(group, user.id);
    const threads = [];

    if (mySanta) {
      threads.push({
        key: "incoming",
        label: "Your Secret Santa",
        hint: "They know your wishlist. You do not know who they are.",
        messages: shape(
          state.messages.filter(
            (message) =>
              message.groupId === groupId && message.santaId === mySanta && message.recipientId === user.id,
          ),
        ),
      });
    }

    if (myRecipient) {
      threads.push({
        key: "outgoing",
        label: "Your recipient",
        hint: "Ask anything. Your name stays hidden until you choose to reveal it.",
        messages: shape(
          state.messages.filter(
            (message) =>
              message.groupId === groupId && message.santaId === user.id && message.recipientId === myRecipient,
          ),
        ),
      });
    }

    return threads;
  },

  async send(groupId, threadKey, text) {
    const user = requireUser();
    const clean = String(text || "").trim();
    if (!clean) throw new Error("Write a message first.");
    if (clean.length > 500) throw new Error("Keep messages under 500 characters.");

    const state = getState();
    const group = groupOrThrow(state, groupId);
    assertMember(group, user.id);
    if (!group.draw) throw new Error("Hints open once the draw has run.");

    let santaId;
    let recipientId;
    let fromRole;

    if (threadKey === "incoming") {
      santaId = santaOf(group, user.id);
      recipientId = user.id;
      fromRole = "recipient";
    } else {
      santaId = user.id;
      recipientId = recipientOf(group, user.id);
      fromRole = "santa";
    }

    if (!santaId || !recipientId) throw new Error("You do not have an active match in this group.");

    const message = {
      id: makeId("m"),
      groupId,
      santaId,
      recipientId,
      fromRole,
      text: clean,
      createdAt: new Date().toISOString(),
    };
    update((current) => ({ messages: [...current.messages, message] }));
    return message;
  },
};