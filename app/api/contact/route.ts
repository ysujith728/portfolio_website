import { CONTACT_EMAIL } from "../../data/contact";

function configured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM);
}

export function GET() {
  return Response.json({ enabled: configured() }, { headers: { "Cache-Control": "no-store" } });
}

// Limit bursts on this server instance. The recipient and sender are never client input.
const recent: number[] = [];

export async function POST(request: Request) {
  const fail = (status: number) => Response.json({ accepted: false }, { status });
  if (!configured()) return fail(503);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail(415);
  if (Number(request.headers.get("content-length")) > 20000) return fail(413);

  const data = await request.json().catch(() => null);
  const field = (value: unknown) => typeof value === "string" ? value.trim() : "";
  const name = field(data?.name);
  const email = field(data?.email);
  const message = field(data?.message);
  if (!name || name.length > 100 || /[\r\n]/.test(name) || email.length > 254 ||
      !/^[^\s@<>;,]+@[^\s@<>;,]+\.[^\s@<>;,]+$/.test(email) ||
      !message || message.length > 3000 || data?.website) return fail(400);

  const now = Date.now();
  while (recent.length && recent[0] < now - 60000) recent.shift();
  if (recent.length >= 5) return fail(429);
  recent.push(now);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM,
        to: [CONTACT_EMAIL],
        reply_to: email,
        subject: "Portfolio inquiry from " + name,
        text: name + " <" + email + ">\n\n" + message,
      }),
      signal: AbortSignal.timeout(9000),
    });
    if (!response.ok || !(await response.json()).id) return fail(502);
    return Response.json({ accepted: true });
  } catch {
    return fail(502);
  }
}
