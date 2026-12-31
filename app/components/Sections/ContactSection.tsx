"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, Mail, Send } from "lucide-react";
import { CONTACT_EMAIL } from "../../data/contact";
import { GithubIcon } from "../Icons/GithubIcon";

const emptyDraft = { name: "", email: "", message: "" };
type Draft = typeof emptyDraft;
type Status = "idle" | "sending" | "failed" | "accepted" | "opened";

export function useContactDraft() {
  const [draft, onChange] = useState(emptyDraft);
  const [status, setStatus] = useState<Status>("idle");
  return { draft, onChange, status, setStatus };
}

export function ContactSection({ draft, onChange, status, setStatus }: ReturnType<typeof useContactDraft>) {
  const [enabled, setEnabled] = useState(false);
  const [copy, setCopy] = useState("");
  const busy = status === "sending";
  const body = [draft.message.trim(), draft.name.trim(), draft.email.trim()].filter(Boolean).join("\n\n");
  const mailto = "mailto:" + CONTACT_EMAIL + "?subject=Portfolio%20inquiry&body=" + encodeURIComponent(body);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/contact", { signal: controller.signal })
      .then(response => response.json())
      .then(data => setEnabled(data.enabled === true))
      .catch(() => { /* Direct email remains available offline. */ });
    return () => controller.abort();
  }, []);

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopy(label + " copied.");
    } catch {
      setCopy("Select the text and copy it manually.");
    }
  }

  function update(fields: Partial<Draft>) {
    onChange({ ...draft, ...fields });
    setCopy("");
    setStatus("idle");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!enabled) {
      setStatus("opened");
      window.location.href = mailto;
      return;
    }
    const website = new FormData(event.currentTarget).get("website");
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, website }),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok || (await response.json()).accepted !== true) throw new Error();
      onChange(emptyDraft);
      setStatus("accepted");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="contact-panel">
      <div>
        <h3>Get in touch</h3>
        <p>Have a project, a research question or an opportunity in mind? Email me directly.</p>
        <div className="direct-mail">
          <a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
          <button type="button" aria-label="Copy email address" onClick={() => copyText(CONTACT_EMAIL, "Address")}><Copy size={17} /></button>
        </div>
        <a className="contact-github" href="https://github.com/ysujith728" target="_blank" rel="noopener noreferrer">
          <GithubIcon /> GitHub <ArrowUpRight size={16} />
        </a>
        <p role="status">{copy}</p>
      </div>
      {status === "accepted" ? (
        <div role="status">
          <Check className="text-cyan-300" />
          <h3>Message accepted</h3>
          <p>The email service accepted your message for delivery.</p>
          <button className="send-button" onClick={() => setStatus("idle")}>Write another message</button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" />
          <label>Your name{!enabled && " (optional)"}
            <input name="name" autoComplete="name" disabled={busy} required={enabled} maxLength={100} pattern={enabled ? ".*\\S.*" : undefined} value={draft.name} onChange={e => update({ name: e.target.value })} />
          </label>
          {enabled && <label>Your email
            <input name="email" type="email" autoComplete="email" required disabled={busy} maxLength={254} value={draft.email} onChange={e => update({ email: e.target.value })} />
          </label>}
          <label>Message
            <textarea name="message" rows={5} required disabled={busy} maxLength={enabled ? 3000 : 1200} value={draft.message} onChange={e => update({ message: e.target.value })} />
          </label>
          {!enabled && <p>Review and send your draft in your email app. This page keeps your draft until you leave.</p>}
          {status === "failed" && <p role="alert">We couldn’t confirm delivery. Your draft is still here. Retry or <a href={mailto}>open your email app</a>.</p>}
          {status === "opened" && <p role="status">If your email app didn’t open, copy your message and use the address above.</p>}
          <div className="send-actions">
            <button className="send-button" disabled={busy || !draft.message.trim()} type="submit">
              {enabled ? <Send size={17} /> : <Mail size={17} />}
              {busy ? "Sending…" : !enabled ? "Open email app" : status === "failed" ? "Retry" : "Send message"}
            </button>
            {body && <button type="button" onClick={() => copyText(body, "Draft")}>Copy draft</button>}
          </div>
        </form>
      )}
    </div>
  );
}
