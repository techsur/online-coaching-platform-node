import { type FormEvent, useEffect, useState } from "react";

interface TenantSelection {
  slug: string;
  displayName: string;
  plan?: string;
}

type AllowedCourseType = "recorded" | "live" | "hybrid" | "test_series";
type AllowedCourseVisibility = "public" | "batch" | "paid";

interface CourseGovernancePayload {
  governance: {
    tenantSlug: string;
    subscriptionLabel: string;
    canManageCourses: boolean;
    restrictGoals: boolean;
    allowedGoals: string[];
    restrictCourseTypes: boolean;
    allowedCourseTypes: AllowedCourseType[];
    restrictVisibilities: boolean;
    allowedVisibilities: AllowedCourseVisibility[];
    maxCourses?: number | null;
    updatedAt: string;
  };
}

interface CourseGovernanceFormState {
  subscriptionLabel: string;
  canManageCourses: boolean;
  restrictGoals: boolean;
  allowedGoalsText: string;
  restrictCourseTypes: boolean;
  allowedCourseTypes: AllowedCourseType[];
  restrictVisibilities: boolean;
  allowedVisibilities: AllowedCourseVisibility[];
  maxCourses: string;
  updatedAt: string;
}

interface CourseGovernanceEditorProps {
  tenant: TenantSelection | null;
  onError: (message: string | null) => void;
  onSuccess: (message: string | null) => void;
  onSaved?: () => Promise<void> | void;
}

const allCourseTypes: Array<{ key: AllowedCourseType; label: string }> = [
  { key: "recorded", label: "Recorded" },
  { key: "live", label: "Live" },
  { key: "hybrid", label: "Hybrid" },
  { key: "test_series", label: "Test Series" },
];

const allVisibilities: Array<{ key: AllowedCourseVisibility; label: string }> = [
  { key: "public", label: "Public" },
  { key: "batch", label: "Batch" },
  { key: "paid", label: "Paid" },
];

const emptyForm: CourseGovernanceFormState = {
  subscriptionLabel: "Open catalog",
  canManageCourses: true,
  restrictGoals: false,
  allowedGoalsText: "",
  restrictCourseTypes: false,
  allowedCourseTypes: [],
  restrictVisibilities: false,
  allowedVisibilities: [],
  maxCourses: "",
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

function createDefaultForm(tenant: TenantSelection): CourseGovernanceFormState {
  const planLabel = tenant.plan ? `${tenant.plan.charAt(0).toUpperCase()}${tenant.plan.slice(1)} catalog` : "Open catalog";

  return {
    ...emptyForm,
    subscriptionLabel: planLabel,
  };
}

function toFormState(payload: CourseGovernancePayload["governance"]): CourseGovernanceFormState {
  return {
    subscriptionLabel: payload.subscriptionLabel,
    canManageCourses: payload.canManageCourses,
    restrictGoals: payload.restrictGoals,
    allowedGoalsText: payload.allowedGoals.join(", "),
    restrictCourseTypes: payload.restrictCourseTypes,
    allowedCourseTypes: payload.allowedCourseTypes,
    restrictVisibilities: payload.restrictVisibilities,
    allowedVisibilities: payload.allowedVisibilities,
    maxCourses: payload.maxCourses ? String(payload.maxCourses) : "",
    updatedAt: payload.updatedAt,
  };
}

function parseGoals(text: string): string[] {
  const seen = new Set<string>();

  for (const part of text.split(/[\n,]+/g)) {
    const normalized = part.trim();
    if (!normalized) {
      continue;
    }

    seen.add(normalized);
  }

  return [...seen];
}

function toPayload(form: CourseGovernanceFormState) {
  return {
    subscriptionLabel: form.subscriptionLabel.trim() || null,
    canManageCourses: form.canManageCourses,
    restrictGoals: form.restrictGoals,
    allowedGoals: parseGoals(form.allowedGoalsText),
    restrictCourseTypes: form.restrictCourseTypes,
    allowedCourseTypes: form.allowedCourseTypes,
    restrictVisibilities: form.restrictVisibilities,
    allowedVisibilities: form.allowedVisibilities,
    maxCourses: form.maxCourses.trim() ? Number(form.maxCourses.trim()) : null,
  };
}

export function CourseGovernanceEditor({ tenant, onError, onSuccess, onSaved }: CourseGovernanceEditorProps) {
  const [form, setForm] = useState<CourseGovernanceFormState>(emptyForm);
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

    void requestJson<CourseGovernancePayload>(`/clients/${encodeURIComponent(tenant.slug)}/course-governance`)
      .then((payload) => {
        if (active) {
          setForm(toFormState(payload.governance));
        }
      })
      .catch((error) => {
        if (active) {
          onError(error instanceof Error ? error.message : "Unable to load course governance.");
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

  function setField<K extends keyof CourseGovernanceFormState>(field: K, value: CourseGovernanceFormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function toggleCourseType(courseType: AllowedCourseType) {
    setForm((current) => ({
      ...current,
      allowedCourseTypes: current.allowedCourseTypes.includes(courseType)
        ? current.allowedCourseTypes.filter((item) => item !== courseType)
        : [...current.allowedCourseTypes, courseType],
    }));
  }

  function toggleVisibility(visibility: AllowedCourseVisibility) {
    setForm((current) => ({
      ...current,
      allowedVisibilities: current.allowedVisibilities.includes(visibility)
        ? current.allowedVisibilities.filter((item) => item !== visibility)
        : [...current.allowedVisibilities, visibility],
    }));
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
      const response = await requestJson<CourseGovernancePayload>(`/clients/${encodeURIComponent(tenant.slug)}/course-governance`, {
        method: "PATCH",
        body: JSON.stringify(toPayload(form)),
      });
      setForm(toFormState(response.governance));
      onSuccess(`${tenant.displayName} course subscription rules saved.`);
      await onSaved?.();
    }
    catch (error) {
      onError(error instanceof Error ? error.message : "Unable to update course governance.");
    }
    finally {
      setSaving(false);
    }
  }

  if (!tenant) {
    return (
      <article className="editor-card">
        <p className="eyebrow">Course subscription policy</p>
        <h3>Select a client to define course governance</h3>
        <p>Super admin can decide which goals, course types, and course limits are exposed to each client admin.</p>
      </article>
    );
  }

  return (
    <article className="editor-card">
      <p className="eyebrow">Course subscription policy</p>
      <h3>{tenant.displayName} course visibility and limits</h3>
      <form className="form-stack" onSubmit={handleSubmit}>
        <div className="policy-preview">
          <strong>{form.subscriptionLabel}</strong>
          <span>{form.canManageCourses ? "Client admin can manage courses." : "Client admin course CRUD is locked."}</span>
          <span>
            {form.maxCourses.trim()
              ? `Maximum ${form.maxCourses.trim()} courses for this subscription.`
              : "No course-count ceiling configured yet."}
          </span>
        </div>
        {loading ? <p className="hint-text">Loading Postgres-backed course governance...</p> : null}
        <div className="form-grid two-column">
          <label>
            Subscription label
            <input onChange={(event) => setField("subscriptionLabel", event.target.value)} value={form.subscriptionLabel} />
          </label>
          <label>
            Max courses
            <input
              min="1"
              onChange={(event) => setField("maxCourses", event.target.value)}
              placeholder="Leave blank for no limit"
              type="number"
              value={form.maxCourses}
            />
          </label>
        </div>

        <div className="toggle-row stacked">
          <label className="checkbox">
            <input
              checked={form.canManageCourses}
              onChange={(event) => setField("canManageCourses", event.target.checked)}
              type="checkbox"
            />
            Allow client admin course CRUD
          </label>
          <label className="checkbox">
            <input
              checked={form.restrictGoals}
              onChange={(event) => setField("restrictGoals", event.target.checked)}
              type="checkbox"
            />
            Restrict goals to super-admin-approved list
          </label>
          <label className="checkbox">
            <input
              checked={form.restrictCourseTypes}
              onChange={(event) => setField("restrictCourseTypes", event.target.checked)}
              type="checkbox"
            />
            Restrict available course types
          </label>
          <label className="checkbox">
            <input
              checked={form.restrictVisibilities}
              onChange={(event) => setField("restrictVisibilities", event.target.checked)}
              type="checkbox"
            />
            Restrict visibility modes
          </label>
        </div>

        <label>
          Allowed goals
          <textarea
            onChange={(event) => setField("allowedGoalsText", event.target.value)}
            placeholder="NEET/JEE, UPSC, SSC"
            rows={4}
            value={form.allowedGoalsText}
          />
        </label>

        <div>
          <span className="field-label">Allowed course types</span>
          <div className="module-grid">
            {allCourseTypes.map((courseType) => (
              <label className="module-option" key={courseType.key}>
                <input
                  checked={form.allowedCourseTypes.includes(courseType.key)}
                  onChange={() => toggleCourseType(courseType.key)}
                  type="checkbox"
                />
                <span>{courseType.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <span className="field-label">Allowed visibilities</span>
          <div className="module-grid">
            {allVisibilities.map((visibility) => (
              <label className="module-option" key={visibility.key}>
                <input
                  checked={form.allowedVisibilities.includes(visibility.key)}
                  onChange={() => toggleVisibility(visibility.key)}
                  type="checkbox"
                />
                <span>{visibility.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="toolbar-actions">
          <button className="ghost" onClick={() => tenant && setForm(createDefaultForm(tenant))} type="button">
            Reset to Plan Defaults
          </button>
          <button disabled={saving || loading} type="submit">
            {saving ? "Saving..." : "Save Course Policy"}
          </button>
        </div>
        <p className="hint-text">
          {form.updatedAt
            ? `Last saved from database: ${new Date(form.updatedAt).toLocaleString("en-IN")}`
            : "This tenant will remain on an unrestricted default until you save course governance rules."}
        </p>
      </form>
    </article>
  );
}
