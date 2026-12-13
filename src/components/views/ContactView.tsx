"use client";

import { useState, useCallback } from "react";
import { contactLinks } from "@/content/contact";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

interface FormState  { name: string; email: string; message: string; }
interface FormErrors { name?: string; email?: string; message?: string; }

function validate(f: FormState): FormErrors {
  const e: FormErrors = {};
  if (!f.name.trim())                                       e.name    = "Required";
  if (!f.email.trim())                                      e.email   = "Required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))   e.email   = "Invalid email";
  if (!f.message.trim())                                    e.message = "Required";
  else if (f.message.trim().length > 2000)                 e.message = "Max 2000 chars";
  return e;
}

function Field({ label, name, value, onChange, error, type = "text", rows }: {
  label: string; name: string; value: string; onChange: (v: string) => void;
  error?: string; type?: string; rows?: number;
}) {
  const style: React.CSSProperties = {
    width: "100%",
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    color: "var(--text)",
    background: "var(--bg)",
    border: `1px solid ${error ? "var(--danger)" : "var(--line)"}`,
    borderRadius: "var(--radius-sm)",
    padding: "9px 12px",
    outline: "none",
    resize: rows ? "vertical" : undefined,
    transition: "border-color 0.15s",
    lineHeight: 1.5,
  };
  return (
    <div style={{ marginBottom: 16 }}>
      <label htmlFor={name} style={{
        display: "block",
        fontFamily: "var(--font-mono)",
        fontSize: 9,
        color: error ? "var(--danger)" : "var(--muted)",
        textTransform: "uppercase",
        letterSpacing: "0.1em",
        marginBottom: 6,
      }}>
        {label}{error && <span style={{ marginLeft: 8, fontWeight: 400 }}>— {error}</span>}
      </label>
      {rows ? (
        <textarea id={name} name={name} value={value} onChange={(e) => onChange(e.target.value)}
          rows={rows} style={style} aria-invalid={!!error}
          className="focus-visible:border-[var(--accent)]" />
      ) : (
        <input id={name} name={name} type={type} value={value} onChange={(e) => onChange(e.target.value)}
          style={style} aria-invalid={!!error}
          className="focus-visible:border-[var(--accent)]" />
      )}
    </div>
  );
}

export default function ContactView() {
  const [form, setForm]       = useState<FormState>({ name: "", email: "", message: "" });
  const [errors, setErrors]   = useState<FormErrors>({});
  const [status, setStatus]   = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [serverMsg, setMsg]   = useState("");

  const setField = useCallback((f: keyof FormState) => (v: string) => {
    setForm((s) => ({ ...s, [f]: v }));
    setErrors((e) => ({ ...e, [f]: undefined }));
  }, []);

  const submit = useCallback(async (ev: React.FormEvent) => {
    ev.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStatus("sending");
    try {
      const res  = await fetch(`${API}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const json = await res.json() as { ok?: boolean; error?: string; message?: string };
      if (!res.ok) { setStatus("error"); setMsg(json.error ?? "Something went wrong."); }
      else { setStatus("sent"); setMsg(json.message ?? "Message received."); setForm({ name: "", email: "", message: "" }); }
    } catch {
      setStatus("error");
      setMsg("Could not reach the backend. Email gargpranav.work@gmail.com directly.");
    }
  }, [form]);

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "28px 28px 40px" }} role="main" aria-label="Contact">

      {/* Links */}
      <div style={{ marginBottom: 32 }}>
        <p className="pane-label" style={{ marginBottom: 16 }}>Reach out</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {contactLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith("mailto") ? undefined : "_blank"}
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "11px 14px",
                borderRadius: "var(--radius-md)",
                textDecoration: "none",
                transition: "background 0.15s",
              }}
              className="hover:bg-[var(--panel-raised)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)] group"
              aria-label={`${l.label}: ${l.display}`}
            >
              <span style={{ fontSize: 14, width: 22, textAlign: "center", flexShrink: 0, color: "var(--muted)" }}>
                {l.icon}
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--muted)", width: 60, flexShrink: 0 }}>
                {l.label}
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-dim)", transition: "color 0.15s" }}
                className="group-hover:text-[var(--accent)]">
                {l.display}
              </span>
              <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--muted)" }}>↗</span>
            </a>
          ))}
        </div>
      </div>

      {/* Form */}
      <div style={{ borderTop: "1px solid var(--line)", paddingTop: 24 }}>
        <p className="pane-label" style={{ marginBottom: 20 }}>Send a message</p>

        {status === "sent" ? (
          <div style={{
            padding: "16px 20px",
            border: "1px solid var(--accent-dim)",
            borderRadius: "var(--radius-md)",
            background: "var(--accent-glow)",
          }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 16, color: "var(--accent)", marginBottom: 6 }}>✓</div>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--accent)" }}>{serverMsg}</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate aria-label="Contact form">
            <Field label="Name"    name="name"    value={form.name}    onChange={setField("name")}    error={errors.name} />
            <Field label="Email"   name="email"   value={form.email}   onChange={setField("email")}   error={errors.email}   type="email" />
            <Field label="Message" name="message" value={form.message} onChange={setField("message")} error={errors.message} rows={4} />

            {status === "error" && (
              <div role="alert" style={{
                fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--danger)",
                border: "1px solid var(--danger)", borderRadius: "var(--radius-sm)",
                padding: "8px 12px", marginBottom: 14, opacity: 0.8,
              }}>{serverMsg}</div>
            )}

            <button type="submit" disabled={status === "sending"} style={{
              fontFamily: "var(--font-mono)", fontSize: 11,
              color: status === "sending" ? "var(--muted)" : "var(--bg)",
              background: status === "sending" ? "transparent" : "var(--accent)",
              border: `1px solid ${status === "sending" ? "var(--line)" : "var(--accent)"}`,
              borderRadius: "var(--radius-sm)",
              padding: "9px 24px",
              cursor: status === "sending" ? "not-allowed" : "pointer",
              transition: "all 0.15s",
              letterSpacing: "0.04em",
            }}
              className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)] hover:opacity-90"
            >
              {status === "sending" ? "sending…" : "send →"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
