"use client";

/**
 * ContactView.tsx — contact links + validated form that POSTs to /api/contact.
 * Backend stores messages in PostgreSQL via Prisma; Redis rate-limits submissions.
 */

import { useState, useCallback } from "react";
import { contactLinks } from "@/content/contact";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

// ── form state ────────────────────────────────────────────────────────────────
interface FormState {
  name:    string;
  email:   string;
  message: string;
}

interface FormErrors {
  name?:    string;
  email?:   string;
  message?: string;
}

function validate(f: FormState): FormErrors {
  const e: FormErrors = {};
  if (!f.name.trim())                                           e.name    = "Name is required";
  if (!f.email.trim())                                          e.email   = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))       e.email   = "Enter a valid email";
  if (!f.message.trim())                                        e.message = "Message can't be empty";
  else if (f.message.trim().length > 2000)                     e.message = "Keep it under 2000 chars";
  return e;
}

// ── field component ───────────────────────────────────────────────────────────
function Field({
  label, name, value, onChange, error, type = "text", rows,
}: {
  label:    string;
  name:     string;
  value:    string;
  onChange: (v: string) => void;
  error?:   string;
  type?:    string;
  rows?:    number;
}) {
  const sharedStyle: React.CSSProperties = {
    width:        "100%",
    fontFamily:   "var(--font-jetbrains), monospace",
    fontSize:     12,
    color:        "var(--text)",
    background:   "var(--bg)",
    border:       `1px solid ${error ? "var(--danger)" : "var(--line)"}`,
    borderRadius: 4,
    padding:      "8px 10px",
    outline:      "none",
    resize:       rows ? "vertical" : undefined,
    transition:   "border-color 0.15s ease",
  };

  return (
    <div style={{ marginBottom: 14 }}>
      <label
        htmlFor={name}
        style={{
          display:    "block",
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize:   10,
          color:      error ? "var(--danger)" : "var(--muted)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom:  5,
        }}
      >
        {label}
        {error && <span style={{ marginLeft: 8, fontStyle: "normal", textTransform: "none" }}>— {error}</span>}
      </label>
      {rows ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          style={sharedStyle}
          aria-describedby={error ? `${name}-err` : undefined}
          aria-invalid={!!error}
          className="focus-visible:border-[var(--accent)]"
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={sharedStyle}
          aria-describedby={error ? `${name}-err` : undefined}
          aria-invalid={!!error}
          className="focus-visible:border-[var(--accent)]"
        />
      )}
    </div>
  );
}

// ── main view ─────────────────────────────────────────────────────────────────
export default function ContactView() {
  const [form, setForm]     = useState<FormState>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [serverMsg, setServerMsg] = useState("");

  const setField = useCallback((field: keyof FormState) => (val: string) => {
    setForm((f) => ({ ...f, [field]: val }));
    // Clear error on change
    setErrors((e) => ({ ...e, [field]: undefined }));
  }, []);

  const handleSubmit = useCallback(async (ev: React.FormEvent) => {
    ev.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setStatus("sending");
    try {
      const res  = await fetch(`${API}/api/contact`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(form),
      });
      const json = await res.json() as { ok?: boolean; error?: string; message?: string };
      if (!res.ok) {
        setStatus("error");
        setServerMsg(json.error ?? "Something went wrong. Try emailing directly.");
      } else {
        setStatus("sent");
        setServerMsg(json.message ?? "Message received.");
        setForm({ name: "", email: "", message: "" });
      }
    } catch {
      setStatus("error");
      setServerMsg("Could not reach the backend. Email gargpranav.work@gmail.com directly.");
    }
  }, [form]);

  return (
    <div
      style={{ height: "100%", overflowY: "auto", padding: "20px 24px" }}
      role="main"
      aria-label="Contact Pranav Garg"
    >
      {/* ── links ──────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: 24, borderBottom: "1px solid var(--line)", paddingBottom: 16 }}>
        <div style={{
          fontFamily:    "var(--font-jetbrains), monospace",
          fontSize:      10,
          color:         "var(--muted)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom:  12,
        }}>
          Links
        </div>
        {contactLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.href.startsWith("mailto") ? undefined : "_blank"}
            rel="noopener noreferrer"
            style={{
              display:      "flex",
              alignItems:   "center",
              gap:          10,
              padding:      "7px 0",
              borderBottom: "1px solid var(--line)",
              textDecoration: "none",
            }}
            className="group focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            aria-label={`${link.label}: ${link.display}`}
          >
            <span style={{
              fontFamily: "var(--font-jetbrains), monospace",
              fontSize:   14,
              color:      "var(--muted)",
              width:      20,
              textAlign:  "center",
              flexShrink: 0,
            }}>
              {link.icon}
            </span>
            <span style={{
              fontFamily: "var(--font-jetbrains), monospace",
              fontSize:   10,
              color:      "var(--muted)",
              width:      62,
              flexShrink: 0,
            }}>
              {link.label}
            </span>
            <span
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                fontSize:   12,
                color:      "var(--text)",
                transition: "color 0.15s ease",
              }}
              className="group-hover:text-[var(--accent)]"
            >
              {link.display}
            </span>
            <span style={{ marginLeft: "auto", color: "var(--muted)", fontSize: 11 }}>↗</span>
          </a>
        ))}
      </div>

      {/* ── form ───────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: 8 }}>
        <div style={{
          fontFamily:    "var(--font-jetbrains), monospace",
          fontSize:      10,
          color:         "var(--muted)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom:  14,
        }}>
          Send a message
        </div>

        {status === "sent" ? (
          <div
            role="status"
            aria-live="polite"
            style={{
              fontFamily:   "var(--font-jetbrains), monospace",
              fontSize:     12,
              color:        "var(--accent)",
              border:       "1px solid var(--accent)40",
              borderRadius: 5,
              padding:      "12px 16px",
              lineHeight:   1.6,
            }}
          >
            <div style={{ fontSize: 16, marginBottom: 6 }}>✓</div>
            {serverMsg}
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate aria-label="Contact form">
            <Field label="Name"    name="name"    value={form.name}    onChange={setField("name")}    error={errors.name} />
            <Field label="Email"   name="email"   value={form.email}   onChange={setField("email")}   error={errors.email}   type="email" />
            <Field label="Message" name="message" value={form.message} onChange={setField("message")} error={errors.message} rows={5} />

            {status === "error" && (
              <div
                role="alert"
                style={{
                  fontFamily:   "var(--font-jetbrains), monospace",
                  fontSize:     11,
                  color:        "var(--danger)",
                  border:       "1px solid var(--danger)40",
                  borderRadius: 4,
                  padding:      "8px 12px",
                  marginBottom: 12,
                }}
              >
                {serverMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              style={{
                fontFamily:   "var(--font-jetbrains), monospace",
                fontSize:     12,
                color:        status === "sending" ? "var(--muted)" : "var(--bg)",
                background:   status === "sending" ? "transparent" : "var(--accent)",
                border:       `1px solid ${status === "sending" ? "var(--line)" : "var(--accent)"}`,
                borderRadius: 4,
                padding:      "8px 20px",
                cursor:       status === "sending" ? "not-allowed" : "pointer",
                transition:   "all 0.15s ease",
              }}
              className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              {status === "sending" ? "sending…" : "send message"}
            </button>
          </form>
        )}
      </div>

      {/* ── small note ─────────────────────────────────────────────────── */}
      <div style={{
        marginTop:  20,
        fontFamily: "var(--font-jetbrains), monospace",
        fontSize:   10,
        color:      "var(--line)",
        lineHeight: 1.6,
      }}>
        Messages are stored securely. I usually reply within a day.
      </div>
    </div>
  );
}
