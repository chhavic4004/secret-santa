
import { randomUUID, randomBytes } from "node:crypto";
import { TransactWriteCommand } from "@aws-sdk/lib-dynamodb";
import { db, TABLE_NAME } from "./db.js";

function generateInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(6);

  return Array.from(bytes)
    .map((byte) => chars[byte % chars.length])
    .join("");
}

export async function createGroup(userId, payload) {
  const name = String(payload?.name || "").trim();
  const budget = Number(payload?.budget);
  const eventDate = payload?.eventDate;

  if (name.length < 3) {
    throw new Error("Group name must contain at least 3 characters.");
  }

  if (!Number.isFinite(budget) || budget <= 0) {
    throw new Error("Please enter a valid positive budget.");
  }

  if (!eventDate || Number.isNaN(Date.parse(eventDate))) {
    throw new Error("Please provide a valid event date.");
  }

  const groupId = randomUUID();
  const inviteCode = generateInviteCode();
  const now = new Date().toISOString();

  const group = {
    PK: `GROUP#${groupId}`,
    SK: "META",
    entityType: "GROUP",
    id: groupId,
    name,
    budget,
    eventDate,
    inviteCode,
    organizerId: userId,
    memberCount: 1,
    createdAt: now,
    drawn: false
  };

  const membership = {
    PK: `GROUP#${groupId}`,
    SK: `MEMBER#${userId}`,
    entityType: "MEMBER",
    userId,
    joinedAt: now,
    GSI1PK: `USER#${userId}`,
    GSI1SK: `GROUP#${groupId}`
  };

  const invite = {
    PK: `INVITE#${inviteCode}`,
    SK: "GROUP",
    entityType: "INVITE",
    groupId
  };

  await db.send(new TransactWriteCommand({
    TransactItems: [
      {
        Put: {
          TableName: TABLE_NAME,
          Item: group,
          ConditionExpression: "attribute_not_exists(PK)"
        }
      },
      {
        Put: {
          TableName: TABLE_NAME,
          Item: membership,
          ConditionExpression: "attribute_not_exists(PK)"
        }
      },
      {
        Put: {
          TableName: TABLE_NAME,
          Item: invite,
          ConditionExpression: "attribute_not_exists(PK)"
        }
      }
    ]
  }));

  return {
    id: groupId,
    name,
    budget,
    eventDate,
    inviteCode,
    organizerId: userId,
    memberCount: 1,
    drawn: false,
    isOrganizer: true,
    myMatchReady: false
  };
}
