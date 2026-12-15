// Part 1: small helpers for node:http.
import type { IncomingMessage, ServerResponse } from "node:http";

// Given: the only origin allowed to call the API: the React app in Week 10.
export const ALLOWED_ORIGIN = "http://localhost:5173";

// Send data as JSON with this status and the header
// Content-Type: application/json; charset=utf-8.
export function sendJson(res: ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(data));
}

// Read the whole request body with for await, and parse it as JSON.
// If the JSON is broken (or the body is empty), throw an error that your
// server turns into 400 { "error": "Body must be valid JSON" }.
export async function readBody(req: IncomingMessage): Promise<unknown> {
  let body = "";

  for await (const chunk of req) {
    body += chunk.toString();
  }

  if (!body.trim()) {
    throw new Error("Body must be valid JSON");
  }

  try {
    return JSON.parse(body);
  } catch {
    throw new Error("Body must be valid JSON");
  }
}

// Set the three CORS headers on res. See instructions.md, "CORS".
export function addCors(res: ServerResponse): void {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}
