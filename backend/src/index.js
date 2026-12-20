
import { createGroup } from "./groups.js";

export const handler = async (event) => {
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

    const userId =
      event.requestContext?.authorizer?.jwt?.claims?.sub;

    if (!userId) {
      return response(401, {
        success: false,
        message: "Unauthorized. Please sign in."
      });
    }

    // Create a new Secret Santa group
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
