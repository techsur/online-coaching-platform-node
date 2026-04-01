import { type FormEvent, useEffect, useState } from "react";
import { CourseGovernanceEditor } from "./components/CourseGovernanceEditor";
import { MobileBrandingEditor } from "./components/MobileBrandingEditor";

type ClientStatus = "trial" | "active" | "suspended" | "revoked";
type TenantPlan = "trial" | "scale" | "enterprise";

interface Tenant {
  id: string;
  slug: string;
  displayName: string;
  primaryDomain: string;
  schemaName: string;
  status: ClientStatus;
  plan: TenantPlan;
  modules: string[];
  monthlyRecurringRevenue: number;
  logoUrl?: string;
  brandColor?: string;
  supportEmail?: string;
  createdAt: string;
  updatedAt: string;
}

interface DashboardPayload {
  metrics: {
    totalClients: number;
    activeClients: number;
    trialsConverting: number;
    monthlyRecurringRevenue: number;
    monthlyRecurringRevenueLabel: string;
  };
  clients: Tenant[];
}

interface TenantFormState {
  displayName: string;
  slug: string;
  primaryDomain: string;
  plan: TenantPlan;
  modules: string[];
  supportEmail: string;
  brandColor: string;
  logoUrl: string;
  monthlyRecurringRevenue: string;
}

const moduleCatalog = [
  { key: "courses", label: "Courses" },
  { key: "live_classes", label: "Live Classes" },
  { key: "test_series", label: "Test Series" },
  { key: "pdf_library", label: "PDF Library" },
  { key: "blogs_feed", label: "Current Affairs Feed" },
  { key: "commerce", label: "Commerce" },
  { key: "affiliate_reseller", label: "Affiliate / Reseller" },
];

const emptyTenantForm: TenantFormState = {
  displayName: "",
  slug: "",
  primaryDomain: "",
  plan: "trial",
  modules: ["courses", "live_classes"],
  supportEmail: "",
  brandColor: "#14213d",
  logoUrl: "",
  monthlyRecurringRevenue: "",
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

function toTenantFormState(tenant: Tenant): TenantFormState {
  return {
    displayName: tenant.displayName,
    slug: tenant.slug,
    primaryDomain: tenant.primaryDomain,
    plan: tenant.plan,
    modules: tenant.modules,
    supportEmail: tenant.supportEmail ?? "",
    brandColor: tenant.brandColor ?? "#14213d",
    logoUrl: tenant.logoUrl ?? "",
    monthlyRecurringRevenue: String(tenant.monthlyRecurringRevenue ?? 0),
  };
}

function toPayload(form: TenantFormState, options?: { includeSlug?: boolean }) {
  return {
    ...(options?.includeSlug ? { slug: form.slug.trim() } : {}),
    displayName: form.displayName.trim(),
    primaryDomain: form.primaryDomain.trim(),
    plan: form.plan,
    modules: form.modules,
    supportEmail: form.supportEmail.trim() || null,
    brandColor: form.brandColor.trim() || null,
    logoUrl: form.logoUrl.trim() || null,
    monthlyRecurringRevenue: form.monthlyRecurringRevenue.trim()
      ? Number(form.monthlyRecurringRevenue.trim())
      : undefined,
  };
}

function humanizeModule(moduleKey: string): string {
  return moduleCatalog.find((module) => module.key === moduleKey)?.label ?? moduleKey.replace(/_/g, " ");
}

function humanizePlan(plan: TenantPlan): string {
  return plan.charAt(0).toUpperCase() + plan.slice(1);
}

function humanizeStatus(status: ClientStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function App() {
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState<TenantFormState>(emptyTenantForm);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TenantFormState>(emptyTenantForm);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [busySlug, setBusySlug] = useState<string | null>(null);

  async function loadDashboard(options?: { preserveSelection?: boolean }) {
    setLoading(true);
    setErrorMessage(null);

    try {
      const payload = await requestJson<DashboardPayload>("/dashboard");
      setDashboard(payload);

      if (!options?.preserveSelection) {
        const firstSlug = payload.clients[0]?.slug ?? null;
        setSelectedSlug((currentSlug) => currentSlug ?? firstSlug);
      }
    }
    catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load platform dashboard.");
    }
    finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  const selectedTenant = dashboard?.clients.find((client) => client.slug === selectedSlug) ?? null;

  useEffect(() => {
    if (selectedTenant) {
      setEditForm(toTenantFormState(selectedTenant));
      return;
    }

    setEditForm(emptyTenantForm);
  }, [selectedTenant]);

  function setCreateField<K extends keyof TenantFormState>(field: K, value: TenantFormState[K]) {
    setCreateForm((current) => ({ ...current, [field]: value }));
  }

  function setEditField<K extends keyof TenantFormState>(field: K, value: TenantFormState[K]) {
    setEditForm((current) => ({ ...current, [field]: value }));
  }

  function toggleCreateModule(moduleKey: string) {
    setCreateForm((current) => ({
      ...current,
      modules: current.modules.includes(moduleKey)
        ? current.modules.filter((module) => module !== moduleKey)
        : [...current.modules, moduleKey],
    }));
  }

  function toggleEditModule(moduleKey: string) {
    setEditForm((current) => ({
      ...current,
      modules: current.modules.includes(moduleKey)
        ? current.modules.filter((module) => module !== moduleKey)
        : [...current.modules, moduleKey],
    }));
  }

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsCreating(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const payload = toPayload(createForm, { includeSlug: true });
      await requestJson<{ client: Tenant }>("/clients", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setCreateForm(emptyTenantForm);
      setShowCreateForm(false);
      setSuccessMessage("Client workspace created successfully.");
      await loadDashboard();
    }
    catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create client workspace.");
    }
    finally {
      setIsCreating(false);
    }
  }

  async function handleSaveBrand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedTenant) {
      setErrorMessage("Select a client card first, then edit its branding settings.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await requestJson<{ client: Tenant }>(`/clients/${encodeURIComponent(selectedTenant.slug)}`, {
        method: "PATCH",
        body: JSON.stringify(toPayload(editForm)),
      });
      setSuccessMessage(`${selectedTenant.displayName} updated successfully.`);
      await loadDashboard({ preserveSelection: true });
      setSelectedSlug(selectedTenant.slug);
    }
    catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update client branding.");
    }
    finally {
      setIsSaving(false);
    }
  }

  async function updateStatus(slug: string, status: ClientStatus, successCopy: string) {
    setBusySlug(slug);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await requestJson<{ client: Tenant }>(`/clients/${encodeURIComponent(slug)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setSuccessMessage(successCopy);
      await loadDashboard({ preserveSelection: true });
      setSelectedSlug(slug);
    }
    catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update tenant status.");
    }
    finally {
      setBusySlug(null);
    }
  }

  async function revokeClient(slug: string, displayName: string) {
    const confirmed = window.confirm(`Revoke access for ${displayName}? Learner and admin access will be blocked.`);
    if (!confirmed) {
      return;
    }

    setBusySlug(slug);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await requestJson<{ client: Tenant }>(`/clients/${encodeURIComponent(slug)}/revoke`, {
        method: "POST",
        body: JSON.stringify({ reason: "Manual platform action" }),
      });
      setSuccessMessage(`${displayName} has been revoked.`);
      await loadDashboard({ preserveSelection: true });
      setSelectedSlug(slug);
    }
    catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to revoke client access.");
    }
    finally {
      setBusySlug(null);
    }
  }

  return (
    <div className="page">
      <aside className="sidebar">
        <p className="eyebrow">Platform owner</p>
        <h1>Super Admin</h1>
        <nav>
          <a href="#overview">Overview</a>
          <a href="#clients">Clients</a>
          <a href="#services">Services</a>
          <a href="#controls">Access Control</a>
        </nav>
      </aside>

      <main className="content">
        <section id="overview" className="hero">
          <div>
            <p className="eyebrow">White-label SaaS cockpit</p>
            <h2>Sell, provision, brand, and revoke client LMS instances from one place.</h2>
            <p>
              This panel now reads live data from the tenant-management service so your onboarding, branding, and access
              control actions round-trip through the backend instead of staying as mock cards.
            </p>
          </div>
          {errorMessage ? <div className="message error">{errorMessage}</div> : null}
          {successMessage ? <div className="message success">{successMessage}</div> : null}
          <div className="stats">
            <article>
              <strong>{dashboard?.metrics.totalClients ?? "--"}</strong>
              <span>Total clients</span>
            </article>
            <article>
              <strong>{dashboard?.metrics.activeClients ?? "--"}</strong>
              <span>Active tenants</span>
            </article>
            <article>
              <strong>{dashboard?.metrics.trialsConverting ?? "--"}</strong>
              <span>Trials converting</span>
            </article>
            <article>
              <strong>{dashboard?.metrics.monthlyRecurringRevenueLabel ?? "INR --"}</strong>
              <span>Monthly recurring revenue</span>
            </article>
          </div>
        </section>

        <section id="clients" className="panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Client roster</p>
              <h3>Onboard and manage client instances</h3>
            </div>
            <div className="toolbar-actions">
              <button className="ghost" onClick={() => void loadDashboard({ preserveSelection: true })} type="button">
                Refresh
              </button>
              <button onClick={() => setShowCreateForm((current) => !current)} type="button">
                {showCreateForm ? "Hide New Client Form" : "New Client Workspace"}
              </button>
            </div>
          </div>

          {showCreateForm ? (
            <form className="editor-card form-stack" onSubmit={handleCreateSubmit}>
              <div>
                <p className="eyebrow">Tenant onboarding</p>
                <h3>Create client workspace</h3>
              </div>
              <div className="form-grid two-column">
                <label>
                  Client name
                  <input
                    onChange={(event) => setCreateField("displayName", event.target.value)}
                    placeholder="Prime Global Studies"
                    required
                    value={createForm.displayName}
                  />
                </label>
                <label>
                  Client slug
                  <input
                    onChange={(event) => setCreateField("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                    placeholder="prime-global-studies"
                    required
                    value={createForm.slug}
                  />
                </label>
                <label>
                  Primary domain
                  <input
                    onChange={(event) => setCreateField("primaryDomain", event.target.value)}
                    placeholder="primeglobalstudies.lms.com"
                    required
                    value={createForm.primaryDomain}
                  />
                </label>
                <label>
                  Plan
                  <select onChange={(event) => setCreateField("plan", event.target.value as TenantPlan)} value={createForm.plan}>
                    <option value="trial">Trial</option>
                    <option value="scale">Scale</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </label>
                <label>
                  Support email
                  <input
                    onChange={(event) => setCreateField("supportEmail", event.target.value)}
                    placeholder="support@primeglobalstudies.com"
                    value={createForm.supportEmail}
                  />
                </label>
                <label>
                  Monthly recurring revenue
                  <input
                    min="0"
                    onChange={(event) => setCreateField("monthlyRecurringRevenue", event.target.value)}
                    placeholder="500000"
                    type="number"
                    value={createForm.monthlyRecurringRevenue}
                  />
                </label>
                <label>
                  Logo URL
                  <input
                    onChange={(event) => setCreateField("logoUrl", event.target.value)}
                    placeholder="https://cdn.example.com/logo.png"
                    value={createForm.logoUrl}
                  />
                </label>
                <label>
                  Brand color
                  <input onChange={(event) => setCreateField("brandColor", event.target.value)} type="color" value={createForm.brandColor} />
                </label>
              </div>
              <div>
                <span className="field-label">Enabled services</span>
                <div className="module-grid">
                  {moduleCatalog.map((module) => (
                    <label className="module-option" key={module.key}>
                      <input
                        checked={createForm.modules.includes(module.key)}
                        onChange={() => toggleCreateModule(module.key)}
                        type="checkbox"
                      />
                      <span>{module.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="toolbar-actions">
                <button className="ghost" onClick={() => setShowCreateForm(false)} type="button">
                  Cancel
                </button>
                <button disabled={isCreating} type="submit">
                  {isCreating ? "Creating..." : "Create Workspace"}
                </button>
              </div>
            </form>
          ) : null}

          <div className="tenant-list">
            {loading ? <p>Loading live client roster...</p> : null}
            {!loading && dashboard?.clients.length === 0 ? <p>No clients available yet. Create one to get started.</p> : null}
            {dashboard?.clients.map((tenant) => {
              const statusActionLabel = tenant.status === "suspended" ? "Activate" : "Suspend";
              const nextStatus: ClientStatus = tenant.status === "suspended" ? "active" : "suspended";
              const isBusy = busySlug === tenant.slug;

              return (
                <article className={`tenant-card ${selectedSlug === tenant.slug ? "selected" : ""}`} key={tenant.slug}>
                  <div className="card-head">
                    <div>
                      <h4>{tenant.displayName}</h4>
                      <span>{tenant.primaryDomain}</span>
                    </div>
                    <span className={`status ${tenant.status}`}>{humanizeStatus(tenant.status)}</span>
                  </div>
                  <p className="plan">{humanizePlan(tenant.plan)} plan</p>
                  <div className="service-row">
                    {tenant.modules.map((service) => (
                      <span className="pill" key={service}>
                        {humanizeModule(service)}
                      </span>
                    ))}
                  </div>
                  <dl className="tenant-meta">
                    <div>
                      <dt>Schema</dt>
                      <dd>{tenant.schemaName}</dd>
                    </div>
                    <div>
                      <dt>MRR</dt>
                      <dd>INR {tenant.monthlyRecurringRevenue.toLocaleString("en-IN")}</dd>
                    </div>
                    <div>
                      <dt>Support</dt>
                      <dd>{tenant.supportEmail ?? "Not set"}</dd>
                    </div>
                  </dl>
                  <div className="actions">
                    <button className="ghost" onClick={() => setSelectedSlug(tenant.slug)} type="button">
                      Configure Brand
                    </button>
                    <button
                      className="ghost"
                      disabled={isBusy || tenant.status === "revoked"}
                      onClick={() => void updateStatus(tenant.slug, nextStatus, `${tenant.displayName} is now ${humanizeStatus(nextStatus).toLowerCase()}.`)}
                      type="button"
                    >
                      {isBusy ? "Saving..." : statusActionLabel}
                    </button>
                    <button
                      className="danger"
                      disabled={isBusy || tenant.status === "revoked"}
                      onClick={() => void revokeClient(tenant.slug, tenant.displayName)}
                      type="button"
                    >
                      {tenant.status === "revoked" ? "Access Revoked" : "Revoke Access"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="services" className="panel split">
          <article className="subpanel">
            <p className="eyebrow">Service packaging</p>
            <h3>Sell modules per client</h3>
            <ul className="checklist">
              {moduleCatalog.map((module) => (
                <li key={module.key}>{module.label}</li>
              ))}
            </ul>
          </article>

          <article className="subpanel">
            <p className="eyebrow">Provisioning flow</p>
            <h3>Recommended onboarding sequence</h3>
            <ol>
              <li>Create tenant and generate schema.</li>
              <li>Assign plan, services, and storage quota.</li>
              <li>Upload logo, colors, hero copy, and support details.</li>
              <li>Map subdomain or verify custom domain.</li>
              <li>Suspend or revoke access centrally if billing or compliance requires it.</li>
            </ol>
          </article>
        </section>

        <section id="controls" className="panel split">
          <article className="editor-card">
            <p className="eyebrow">Brand editor</p>
            <h3>{selectedTenant ? `Configure ${selectedTenant.displayName}` : "Select a client to edit"}</h3>
            {selectedTenant ? (
              <form className="form-stack" onSubmit={handleSaveBrand}>
                <div className="form-grid two-column">
                  <label>
                    Client name
                    <input
                      onChange={(event) => setEditField("displayName", event.target.value)}
                      required
                      value={editForm.displayName}
                    />
                  </label>
                  <label>
                    Primary domain
                    <input
                      onChange={(event) => setEditField("primaryDomain", event.target.value)}
                      required
                      value={editForm.primaryDomain}
                    />
                  </label>
                  <label>
                    Plan
                    <select onChange={(event) => setEditField("plan", event.target.value as TenantPlan)} value={editForm.plan}>
                      <option value="trial">Trial</option>
                      <option value="scale">Scale</option>
                      <option value="enterprise">Enterprise</option>
                    </select>
                  </label>
                  <label>
                    Support email
                    <input onChange={(event) => setEditField("supportEmail", event.target.value)} value={editForm.supportEmail} />
                  </label>
                  <label>
                    Logo URL
                    <input onChange={(event) => setEditField("logoUrl", event.target.value)} value={editForm.logoUrl} />
                  </label>
                  <label>
                    Monthly recurring revenue
                    <input
                      min="0"
                      onChange={(event) => setEditField("monthlyRecurringRevenue", event.target.value)}
                      type="number"
                      value={editForm.monthlyRecurringRevenue}
                    />
                  </label>
                  <label>
                    Brand color
                    <input onChange={(event) => setEditField("brandColor", event.target.value)} type="color" value={editForm.brandColor} />
                  </label>
                  <label>
                    Tenant slug
                    <input disabled value={editForm.slug} />
                  </label>
                </div>
                <div>
                  <span className="field-label">Enabled services</span>
                  <div className="module-grid">
                    {moduleCatalog.map((module) => (
                      <label className="module-option" key={module.key}>
                        <input
                          checked={editForm.modules.includes(module.key)}
                          onChange={() => toggleEditModule(module.key)}
                          type="checkbox"
                        />
                        <span>{module.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="toolbar-actions">
                  <button className="ghost" onClick={() => selectedTenant && setEditForm(toTenantFormState(selectedTenant))} type="button">
                    Reset
                  </button>
                  <button disabled={isSaving} type="submit">
                    {isSaving ? "Saving..." : "Save Client Changes"}
                  </button>
                </div>
              </form>
            ) : (
              <p>Select “Configure Brand” on any tenant card to edit the white-label details for that client.</p>
            )}
          </article>
          <MobileBrandingEditor
            onError={setErrorMessage}
            onSaved={() => loadDashboard({ preserveSelection: true })}
            onSuccess={setSuccessMessage}
            tenant={selectedTenant
              ? {
                  slug: selectedTenant.slug,
                  displayName: selectedTenant.displayName,
                  logoUrl: selectedTenant.logoUrl,
                  brandColor: selectedTenant.brandColor,
                  supportEmail: selectedTenant.supportEmail,
                }
              : null}
          />
          <CourseGovernanceEditor
            onError={setErrorMessage}
            onSaved={() => loadDashboard({ preserveSelection: true })}
            onSuccess={setSuccessMessage}
            tenant={selectedTenant
              ? {
                  slug: selectedTenant.slug,
                  displayName: selectedTenant.displayName,
                  plan: selectedTenant.plan,
                }
              : null}
          />
          <article className="subpanel">
            <p className="eyebrow">Audit and support</p>
            <h3>Operate confidently at scale</h3>
            <p>
              The roster above is now connected to backend routes for create, brand update, suspend, and revoke.
              Current persistence is service-backed and survives page refreshes while the local tenant-management service remains available.
            </p>
            <ul className="checklist compact">
              <li>Use Suspend to pause learner access without deleting the client record.</li>
              <li>Use Revoke Access for platform-level lockout when billing or compliance requires it.</li>
              <li>Keep support email and domain updated so onboarding and incident response stay accurate.</li>
            </ul>
          </article>
        </section>
      </main>
    </div>
  );
}



