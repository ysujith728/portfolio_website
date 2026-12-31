import { test } from "node:test";
import assert from "node:assert/strict";
import { GET, POST } from "../app/api/contact/route";
import { CONTACT_EMAIL } from "../app/data/contact";

const inquiry = { name: "Test", email: "visitor@example.org", message: "Portfolio test" };

function post(data: unknown) {
  return POST(new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }));
}

test("contact never confirms a message without provider acceptance", async context => {
  // Network stays mocked even if a developer has local email credentials.
  const send = context.mock.method(globalThis, "fetch", async () => Response.json({ id: "accepted" }));
  delete process.env.RESEND_API_KEY;
  delete process.env.CONTACT_FROM;
  assert.deepEqual(await GET().json(), { enabled: false });
  assert.equal((await post(inquiry)).status, 503);

  process.env.RESEND_API_KEY = "local-test";
  process.env.CONTACT_FROM = "sender@example.org";
  assert.deepEqual(await GET().json(), { enabled: true });
  for (const fields of [{ name: " " }, { email: "invalid" }, { name: "a\r\nb" },
    { message: "" }, { message: "a".repeat(3001) }, { website: "spam" }]) {
    assert.equal((await post({ ...inquiry, ...fields })).status, 400);
  }
  assert.equal(send.mock.callCount(), 0);
  const result = await post({ ...inquiry, to: "ignored@example.org" });
  assert.deepEqual(await result.json(), { accepted: true });
  const options = send.mock.calls[0].arguments[1] as RequestInit;
  const email = JSON.parse(String(options.body));
  assert.deepEqual(email.to, [CONTACT_EMAIL]);
  assert.equal(email.reply_to, inquiry.email);
  assert.ok(email.text.includes(inquiry.message));

  send.mock.mockImplementation(async () => Response.json({}, { status: 403 }));
  assert.equal((await post(inquiry)).status, 502);
  send.mock.mockImplementation(async () => Response.json({}));
  assert.equal((await post(inquiry)).status, 502);
  send.mock.mockImplementation(async () => { throw new Error("network down"); });
  assert.deepEqual(await (await post(inquiry)).json(), { accepted: false });
  assert.equal((await post(inquiry)).status, 502);
  assert.equal((await post(inquiry)).status, 429);
});
