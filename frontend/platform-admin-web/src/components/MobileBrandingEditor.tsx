import { type FormEvent, useEffect, useState } from "react";

interface TenantSelection {
  slug: string;
  displayName: string;
  logoUrl?: string;
  brandColor?: string;
  supportEmail?: string;
}

interface MobileBrandingFormState {
  appName: string;
  primaryLabel: string;
  secondaryLabel: string;
  tagline: string;
  logoText: string;
  logoUrl: string;
  logoAssetPath: string;
  logoBackgroundColor: string;
  logoForegroundColor: string;
  supportEmail: string;
  primaryColor: string;
  accentColor: string;
  termsUrl: string;
  privacyUrl: string;
  shareMessage: string;
  youtubeUrl: string;
  socialLinksUrl: string;
  updatedAt: string;
}

interface MobileBrandingPayload {
  branding: {
    appName: string;
    primaryLabel: string;
    secondaryLabel: string;
    tagline: string;
    logoText: string;
    logoUrl?: string | null;
    logoAssetPath?: string | null;
    logoBackgroundColor: string;
    logoForegroundColor: string;
    supportEmail?: string | null;
    primaryColor: string;
    accentColor: string;
    termsUrl?: string | null;
    privacyUrl?: string | null;
    shareMessage?: string | null;
    youtubeUrl?: string | null;
    socialLinksUrl?: string | null;
    updatedAt: string;
  };
}

interface MobileBrandingEditorProps {
  tenant: TenantSelection | null;
  onError: (message: string | null) => void;
  onSuccess: (message: string | null) => void;
  onSaved?: () => Promise<void> | void;
}

const emptyForm: MobileBrandingFormState = {
  appName: "",
  primaryLabel: "",
  secondaryLabel: "",
  tagline: "",
  logoText: "",
  logoUrl: "",
  logoAssetPath: "",
  logoBackgroundColor: "#E3F2FD",
  logoForegroundColor: "#1565C0",
  supportEmail: "",
  primaryColor: "#2196F3",
  accentColor: "#F59E0B",
  termsUrl: "",
  privacyUrl: "",
  shareMessage: "",
  youtubeUrl: "",
  socialLinksUrl: "",
  updatedAt: "",
};

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const text = await response.text();
  const payload = text ? (JSON.parse(text) as T & { message?: string }) : null;

  if (!response.ok) {
    const message = payload && typeof payload === "object" && "message" in payload && payload.message
      ? String(payload.message)
      : `Request failed with HTTP ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

function splitDisplayName(displayName: string): { primaryLabel: string; secondaryLabel: string } {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { primaryLabel: "LEARN", secondaryLabel: "Academy" };
  }

  if (parts.length === 1) {
    return { primaryLabel: parts[0].toUpperCase(), secondaryLabel: "" };
  }

  return {
    primaryLabel: parts[0].toUpperCase(),
    secondaryLabel: parts.slice(1).join(" "),
  };
}

function createDefaultForm(tenant: TenantSelection): MobileBrandingFormState {
  const labels = splitDisplayName(tenant.displayName);
  return {
    appName: tenant.displayName,
    primaryLabel: labels.primaryLabel,
    secondaryLabel: labels.secondaryLabel,
    tagline: "",
    logoText: labels.primaryLabel.slice(0, 2) || "L",
    logoUrl: tenant.logoUrl ?? "",
    logoAssetPath: "",
    logoBackgroundColor: "#E3F2FD",
    logoForegroundColor: tenant.brandColor ?? "#1565C0",
    supportEmail: tenant.supportEmail ?? "",
    primaryColor: tenant.brandColor ?? "#2196F3",
    accentColor: "#F59E0B",
    termsUrl: "",
    privacyUrl: "",
    shareMessage: `Join ${tenant.displayName} and prepare smarter with our learner app.`,
    youtubeUrl: "",
    socialLinksUrl: "",
    updatedAt: "",
  };
}

function toFormState(payload: MobileBrandingPayload["branding"]): MobileBrandingFormState {
  return {
    appName: payload.appName,
    primaryLabel: payload.primaryLabel,
    secondaryLabel: payload.secondaryLabel,
    tagline: payload.tagline,
    logoText: payload.logoText,
    logoUrl: payload.logoUrl ?? "",
    logoAssetPath: payload.logoAssetPath ?? "",
    logoBackgroundColor: payload.logoBackgroundColor,
    logoForegroundColor: payload.logoForegroundColor,
    supportEmail: payload.supportEmail ?? "",
    primaryColor: payload.primaryColor,
    accentColor: payload.accentColor,
    termsUrl: payload.termsUrl ?? "",
    privacyUrl: payload.privacyUrl ?? "",
    shareMessage: payload.shareMessage ?? "",
    youtubeUrl: payload.youtubeUrl ?? "",
    socialLinksUrl: payload.socialLinksUrl ?? "",
    updatedAt: payload.updatedAt,
  };
}

function toPayload(form: MobileBrandingFormState) {
  return {
    appName: form.appName.trim() || null,
    primaryLabel: form.primaryLabel.trim() || null,
    secondaryLabel: form.secondaryLabel.trim() || null,
    tagline: form.tagline.trim() || null,
    logoText: form.logoText.trim() || null,
    logoUrl: form.logoUrl.trim() || null,
    logoAssetPath: form.logoAssetPath.trim() || null,
    logoBackgroundColor: form.logoBackgroundColor.trim() || null,
    logoForegroundColor: form.logoForegroundColor.trim() || null,
    supportEmail: form.supportEmail.trim() || null,
    primaryColor: form.primaryColor.trim() || null,
    accentColor: form.accentColor.trim() || null,
    termsUrl: form.termsUrl.trim() || null,
    privacyUrl: form.privacyUrl.trim() || null,
    shareMessage: form.shareMessage.trim() || null,
    youtubeUrl: form.youtubeUrl.trim() || null,
    socialLinksUrl: form.socialLinksUrl.trim() || null,
  };
}

export function MobileBrandingEditor({ tenant, onError, onSuccess, onSaved }: MobileBrandingEditorProps) {
  const [form, setForm] = useState<MobileBrandingFormState>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!tenant) {
      setForm(emptyForm);
      return;
    }

    setForm(createDefaultForm(tenant));
    let active = true;
    setLoading(true);

    void requestJson<MobileBrandingPayload>(`/clients/${encodeURIComponent(tenant.slug)}/mobile-branding`)
      .then((payload) => {
        if (active) {
          setForm(toFormState(payload.branding));
        }
      })
      .catch((error) => {
        if (active) {
          onError(error instanceof Error ? error.message : "Unable to load mobile branding.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [tenant, onError]);

  function setField<K extends keyof MobileBrandingFormState>(field: K, value: MobileBrandingFormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tenant) {
      onError("Select a client first.");
      return;
    }

    setSaving(true);
    onError(null);
    onSuccess(null);

    try {
      const response = await requestJson<MobileBrandingPayload>(`/clients/${encodeURIComponent(tenant.slug)}/mobile-branding`, {
        method: "PATCH",
        body: JSON.stringify(toPayload(form)),
      });
      setForm(toFormState(response.branding));
      onSuccess(`${tenant.displayName} mobile branding saved to Postgres.`);
      await onSaved?.();
    }
    catch (error) {
      onError(error instanceof Error ? error.message : "Unable to update mobile branding.");
    }
    finally {
      setSaving(false);
    }
  }

  if (!tenant) {
    return (
      <article className="editor-card">
        <p className="eyebrow">Mobile white-label branding</p>
        <h3>Select a client to edit mobile branding</h3>
        <p>Select a client to edit the learner mobile app identity, colors, tagline, and support links.</p>
      </article>
    );
  }

  return (
    <article className="editor-card">
      <p className="eyebrow">Mobile white-label branding</p>
      <h3>{tenant.displayName} learner app identity</h3>
      <form className="form-stack" onSubmit={handleSubmit}>
        <div className="brand-preview">
          <div className="brand-mark" style={{ background: form.logoBackgroundColor, color: form.logoForegroundColor }}>
            {form.logoText || "L"}
          </div>
          <div>
            <strong>{form.primaryLabel || form.appName}</strong>
            <div>{form.secondaryLabel}</div>
            <p>{form.tagline || "Set the mobile app subtitle and value proposition here."}</p>
          </div>
        </div>
        {loading ? <p className="hint-text">Loading Postgres-backed mobile branding...</p> : null}
        <div className="form-grid two-column">
          <label>App name<input onChange={(event) => setField("appName", event.target.value)} required value={form.appName} /></label>
          <label>Logo text<input onChange={(event) => setField("logoText", event.target.value)} value={form.logoText} /></label>
          <label>Primary label<input onChange={(event) => setField("primaryLabel", event.target.value)} value={form.primaryLabel} /></label>
          <label>Secondary label<input onChange={(event) => setField("secondaryLabel", event.target.value)} value={form.secondaryLabel} /></label>
          <label className="span-two">Tagline<input onChange={(event) => setField("tagline", event.target.value)} value={form.tagline} /></label>
          <label>Logo URL<input onChange={(event) => setField("logoUrl", event.target.value)} value={form.logoUrl} /></label>
          <label>Logo asset path<input onChange={(event) => setField("logoAssetPath", event.target.value)} value={form.logoAssetPath} /></label>
          <label>Primary color<input onChange={(event) => setField("primaryColor", event.target.value)} type="color" value={form.primaryColor} /></label>
          <label>Accent color<input onChange={(event) => setField("accentColor", event.target.value)} type="color" value={form.accentColor} /></label>
          <label>Logo background<input onChange={(event) => setField("logoBackgroundColor", event.target.value)} type="color" value={form.logoBackgroundColor} /></label>
          <label>Logo foreground<input onChange={(event) => setField("logoForegroundColor", event.target.value)} type="color" value={form.logoForegroundColor} /></label>
          <label>Support email<input onChange={(event) => setField("supportEmail", event.target.value)} value={form.supportEmail} /></label>
          <label>YouTube URL<input onChange={(event) => setField("youtubeUrl", event.target.value)} value={form.youtubeUrl} /></label>
          <label>Social links URL<input onChange={(event) => setField("socialLinksUrl", event.target.value)} value={form.socialLinksUrl} /></label>
          <label>Terms URL<input onChange={(event) => setField("termsUrl", event.target.value)} value={form.termsUrl} /></label>
          <label>Privacy URL<input onChange={(event) => setField("privacyUrl", event.target.value)} value={form.privacyUrl} /></label>
          <label className="span-two">Share message<textarea onChange={(event) => setField("shareMessage", event.target.value)} value={form.shareMessage} /></label>
        </div>
        <div className="toolbar-actions">
          <button className="ghost" onClick={() => setForm(createDefaultForm(tenant))} type="button">Reset to Tenant Defaults</button>
          <button disabled={saving || loading} type="submit">{saving ? "Saving..." : "Save Mobile Branding"}</button>
        </div>
        <p className="hint-text">
          {form.updatedAt
            ? `Last saved from database: ${new Date(form.updatedAt).toLocaleString("en-IN")}`
            : "This tenant will use its seeded defaults until you save custom mobile branding."}
        </p>
      </form>
    </article>
  );
}
