// src/groups.js
import { randomUUID, randomBytes } from "node:crypto";
import { TransactWriteCommand } from "@aws-sdk/lib-dynamodb";

// src/db.js
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
var client = new DynamoDBClient({
  region: process.env.AWS_REGION || "ap-south-1"
});
var db = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true
  }
});
var TABLE_NAME = process.env.TABLE_NAME || "SecretSanta";

// src/groups.js
function generateInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(6);
  return Array.from(bytes).map((byte) => chars[byte % chars.length]).join("");
}
async function createGroup(userId, payload) {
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
  const now = (/* @__PURE__ */ new Date()).toISOString();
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

// src/index.js
var handler = async (event) => {
  try {
    const method = event.requestContext?.http?.method || "GET";
    const path = event.rawPath || "/";
    if (method === "OPTIONS") {
      return response(200, {});
    }
    if (method === "GET" && path === "/health") {
      return response(200, {
        success: true,
        message: "Secret Santa backend is running!"
      });
    }
    const userId = event.requestContext?.authorizer?.jwt?.claims?.sub;
    if (!userId) {
      return response(401, {
        success: false,
        message: "Unauthorized. Please sign in."
      });
    }
    if (method === "POST" && path === "/v1/groups") {
      const payload = JSON.parse(event.body || "{}");
      const group = await createGroup(userId, payload);
      return response(201, {
        success: true,
        group
      });
    }
    return response(404, {
      success: false,
      message: "API endpoint not found."
    });
  } catch (error) {
    console.error("Backend error:", error);
    return response(500, {
      success: false,
      message: error.message || "Internal server error."
    });
  }
};
function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type,Authorization",
      "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS"
    },
    body: JSON.stringify(body)
  };
}
export {
  handler
};
