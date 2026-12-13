/**
 * Vercel Serverless Function — POST /api/callback
 * Delegates to the same Resend handler logic as Cloudflare Pages Functions.
 */
import { onRequestPost } from "../functions/api/callback.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method not allowed." });
    return;
  }

  const fakeRequest = new Request("https://localhost/api/callback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req.body || {}),
  });

  const response = await onRequestPost({
    request: fakeRequest,
    env: process.env,
  });

  const data = await response.json();
  res.status(response.status).json(data);
}
