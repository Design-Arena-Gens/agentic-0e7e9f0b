"use client";

import { useState } from "react";

type Generated = {
  email: { subject: string; html: string };
  channels: { twitter: string; linkedin: string; instagram: string; bluesky: string };
};

export default function Page() {
  const [prompt, setPrompt] = useState("");
  const [product, setProduct] = useState("");
  const [tone, setTone] = useState("professional");
  const [linksText, setLinksText] = useState("");
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [loading, setLoading] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const links = linksText.split(/\s+/).filter(Boolean);

  async function onGenerate() {
    setLoading(true); setError(null); setStatus(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, product, tone, links })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate");
      setGenerated(data.generated);
      setStatus("Generated content");
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function onSendEmail() {
    if (!generated) return;
    setLoading(true); setError(null); setStatus(null);
    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: emailTo, subject: generated.email.subject, html: generated.email.html })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send email");
      setStatus("Email sent");
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function onPostBluesky() {
    if (!generated) return;
    setLoading(true); setError(null); setStatus(null);
    try {
      const res = await fetch("/api/post-bluesky", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: generated.channels.bluesky })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post to Bluesky");
      setStatus("Posted to Bluesky");
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function onSendWebhook(url: string, payload: any) {
    setLoading(true); setError(null); setStatus(null);
    try {
      const res = await fetch("/api/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, payload })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Webhook failed");
      setStatus(`Webhook status ${data.status}`);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="container">
      <h1>Email & Social Agent</h1>
      <div className="card stack" style={{ marginTop: 16 }}>
        <div className="row">
          <div className="stack">
            <div>
              <label>Prompt</label>
              <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe the announcement, campaign, or update" />
            </div>
            <div>
              <label>Product / Context</label>
              <input value={product} onChange={e => setProduct(e.target.value)} placeholder="Optional" />
            </div>
            <div className="row">
              <div>
                <label>Tone</label>
                <select value={tone} onChange={e => setTone(e.target.value)}>
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="playful">Playful</option>
                  <option value="confident">Confident</option>
                </select>
              </div>
              <div>
                <label>Links (space-separated)</label>
                <input value={linksText} onChange={e => setLinksText(e.target.value)} placeholder="https://example.com https://docs" />
              </div>
            </div>
            <div className="flex">
              <button onClick={onGenerate} disabled={loading || !prompt}>Generate</button>
              <span className="small">Drafts for email, Twitter, LinkedIn, Instagram, Bluesky</span>
            </div>
            {status && <div className="alert success">{status}</div>}
            {error && <div className="alert error">{error}</div>}
          </div>
          <div className="stack">
            <div className="section-title">Email</div>
            <div className="stack">
              <input placeholder="Recipient email" value={emailTo} onChange={e => setEmailTo(e.target.value)} />
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: 12, borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>{generated?.email.subject || "(subject)"}</div>
                <div style={{ padding: 12 }} dangerouslySetInnerHTML={{ __html: generated?.email.html || "<p>(email preview)</p>" }} />
              </div>
              <div className="flex">
                <button onClick={onSendEmail} disabled={loading || !generated || !emailTo}>Send Email</button>
              </div>
              <div className="hr" />
              <div className="section-title">Social Drafts</div>
              <div className="stack">
                <div>
                  <div className="badge">Twitter</div>
                  <textarea readOnly value={generated?.channels.twitter || ""} />
                </div>
                <div>
                  <div className="badge">LinkedIn</div>
                  <textarea readOnly value={generated?.channels.linkedin || ""} />
                </div>
                <div>
                  <div className="badge">Instagram</div>
                  <textarea readOnly value={generated?.channels.instagram || ""} />
                </div>
                <div>
                  <div className="badge">Bluesky</div>
                  <textarea readOnly value={generated?.channels.bluesky || ""} />
                </div>
                <div className="flex">
                  <button className="secondary" onClick={onPostBluesky} disabled={loading || !generated}>Post Bluesky</button>
                  <button className="ghost" onClick={() => onSendWebhook(typeof window !== 'undefined' ? (window.prompt("Webhook URL to receive payload JSON:") || "") : "", generated)} disabled={loading || !generated}>Send to Webhook</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="small" style={{ marginTop: 12 }}>
        Configure environment for SMTP and Bluesky to enable sending. Generation can use OpenAI if OPENAI_API_KEY is set, otherwise uses a built-in heuristic.
      </div>
    </div>
  );
}
