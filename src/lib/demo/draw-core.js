/**
 * Pure draw engine. No storage, no React — so both the mock services and the
 * future API/Lambda implementation can share the exact same rules.
 */

export function buildAllowed(memberIds, exclusions = []) {
  const blocked = {};
  memberIds.forEach((id) => {
    blocked[id] = new Set([id]);
  });
  exclusions.forEach(({ aId, bId }) => {
    if (blocked[aId] && blocked[bId]) {
      blocked[aId].add(bId);
      blocked[bId].add(aId);
    }
  });
  const allowed = {};
  memberIds.forEach((santaId) => {
    allowed[santaId] = memberIds.filter((recipientId) => !blocked[santaId].has(recipientId));
  });
  return allowed;
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Backtracking perfect matching. Every santa gets exactly one recipient, every
 * recipient is used once, and no santa can be excluded from (or matched with)
 * themselves. Returns a plain { santaId: recipientId } map, or null.
 */
export function solve(santas, allowed, { randomize = true } = {}) {
  const result = {};
  const used = new Set();
  const order = [...santas].sort(
    (a, b) => (allowed[a]?.length ?? 0) - (allowed[b]?.length ?? 0),
  );

  function place(index) {
    if (index === order.length) return true;
    const santaId = order[index];
    const candidates = allowed[santaId] || [];
    const list = randomize ? shuffle(candidates) : candidates;
    for (const recipientId of list) {
      if (used.has(recipientId)) continue;
      used.add(recipientId);
      result[santaId] = recipientId;
      if (place(index + 1)) return true;
      used.delete(recipientId);
      delete result[santaId];
    }
    return false;
  }

  return place(0) ? { ...result } : null;
}

export function toPairs(solution) {
  return Object.entries(solution).map(([santaId, recipientId]) => ({ santaId, recipientId }));
}

/**
 * Evaluates a group as it stands right now: are there enough members, does
 * anyone have zero options, and does a full valid draw actually exist?
 */
export function evaluate(memberIds, exclusions = [], nameOf = (id) => id) {
  const allowed = buildAllowed(memberIds, exclusions);
  const tight = memberIds
    .map((id) => ({ id, count: allowed[id]?.length ?? 0 }))
    .sort((a, b) => a.count - b.count);

  if (memberIds.length < 3) {
    return {
      ok: false,
      tight,
      reasons: [
        {
          code: "too-few",
          text: "A draw needs at least three people. Invite one more friend to get started.",
        },
      ],
    };
  }

  const stuck = tight.filter((entry) => entry.count === 0);
  if (stuck.length) {
    return {
      ok: false,
      tight,
      reasons: stuck.map((entry) => ({
        code: "no-options",
        memberId: entry.id,
        text: `${nameOf(entry.id)} has nobody left to draw — every other member is excluded for them.`,
      })),
    };
  }

  const solution = solve(memberIds, allowed);
  if (!solution) {
    return {
      ok: false,
      tight,
      reasons: [
        {
          code: "loop",
          memberId: tight[0]?.id,
          text: "These exclusion rules form a closed loop, so no complete draw exists. Removing one exclusion usually fixes it.",
        },
      ],
    };
  }

  return { ok: true, tight, reasons: [], solution, allowed };
}

/**
 * Repair after somebody leaves. Unaffected pairs are preserved first; only if
 * that is impossible do we re-draw everyone. Returns the new assignment list
 * plus the santas whose match changed (the only people to notify).
 */
export function repair(memberIds, exclusions, previousAssignments = []) {
  const members = [...memberIds];
  const kept = previousAssignments.filter(
    (pair) => members.includes(pair.santaId) && members.includes(pair.recipientId),
  );

  const usedRecipients = new Set(kept.map((pair) => pair.recipientId));
  const assignedSantas = new Set(kept.map((pair) => pair.santaId));
  const needSanta = members.filter((id) => !assignedSantas.has(id));
  const needRecipient = members.filter((id) => !usedRecipients.has(id));

  const allowedFor = (santas, recipients) => {
    const allowed = buildAllowed(members, exclusions);
    const narrowed = {};
    santas.forEach((santaId) => {
      narrowed[santaId] = (allowed[santaId] || []).filter((id) => recipients.includes(id));
    });
    return narrowed;
  };

  let assignments = null;
  let mode = "minimal";

  if (needSanta.length && needSanta.length === needRecipient.length) {
    const patch = solve(needSanta, allowedFor(needSanta, needRecipient));
    if (patch) {
      assignments = [...kept, ...toPairs(patch)];
    }
  } else if (!needSanta.length) {
    assignments = kept;
  }

  if (!assignments) {
    mode = "full";
    const full = solve(members, buildAllowed(members, exclusions));
    if (!full) return { ok: false, mode, assignments: [], changed: [] };
    assignments = toPairs(full);
  }

  const previous = new Map(previousAssignments.map((pair) => [pair.santaId, pair.recipientId]));
  const changed = assignments
    .filter((pair) => previous.get(pair.santaId) !== pair.recipientId)
    .map((pair) => pair.santaId);

  return { ok: true, mode, assignments, changed };
}