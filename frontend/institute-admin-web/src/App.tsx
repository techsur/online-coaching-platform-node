import { type FormEvent, useEffect, useMemo, useState } from "react";

type CourseType = "recorded" | "live" | "hybrid" | "test_series";
type CourseVisibility = "public" | "batch" | "paid";

interface InstituteCourse {
  id: string;
  tenantSlug: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  educator: string;
  timetableText: string;
  courseType: CourseType;
  visibility: CourseVisibility;
  goal: string;
  priceLabel: string;
  priceInr: number;
  isFree: boolean;
  isEnrolled: boolean;
  landingUrl: string;
  badge?: string;
}

interface InstituteCourseGoal {
  goal: string;
  courseCount: number;
}

interface InstituteCourseGovernance {
  tenantSlug: string;
  subscriptionLabel: string;
  canManageCourses: boolean;
  restrictGoals: boolean;
  allowedGoals: string[];
  restrictCourseTypes: boolean;
  allowedCourseTypes: CourseType[];
  restrictVisibilities: boolean;
  allowedVisibilities: CourseVisibility[];
  maxCourses?: number | null;
  currentCourseCount: number;
  remainingCourseSlots?: number | null;
  updatedAt: string;
}

interface DashboardPayload {
  tenantSlug: string;
  tenantLabel: string;
  overview: {
    courseCount: number;
    goalCount: number;
    liveClassCount: number;
    materialCount: number;
  };
  goals: InstituteCourseGoal[];
  courses: InstituteCourse[];
  courseGovernance: InstituteCourseGovernance;
}

interface CourseFormState {
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  educator: string;
  timetableText: string;
  courseType: CourseType;
  visibility: CourseVisibility;
  goal: string;
  priceInr: string;
  isFree: boolean;
  isEnrolled: boolean;
  landingUrl: string;
  badge: string;
}

const emptyCourseForm: CourseFormState = {
  title: "",
  subtitle: "",
  summary: "",
  description: "",
  educator: "",
  timetableText: "",
  courseType: "recorded",
  visibility: "paid",
  goal: "",
  priceInr: "",
  isFree: false,
  isEnrolled: false,
  landingUrl: "",
  badge: "",
};

function formatCourseType(courseType: CourseType): string {
  return courseType.replace("_", " ");
}

function formatVisibility(visibility: CourseVisibility): string {
  return visibility.charAt(0).toUpperCase() + visibility.slice(1);
}

function getTenantSlug(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get("tenantSlug") || "demo";
}

function dedupeStrings(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

async function requestJson<T>(path: string, tenantSlug: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "x-tenant-slug": tenantSlug,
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

function toFormState(course: InstituteCourse): CourseFormState {
  return {
    title: course.title,
    subtitle: course.subtitle,
    summary: course.summary,
    description: course.description,
    educator: course.educator,
    timetableText: course.timetableText,
    courseType: course.courseType,
    visibility: course.visibility,
    goal: course.goal,
    priceInr: String(course.priceInr),
    isFree: course.isFree,
    isEnrolled: course.isEnrolled,
    landingUrl: course.landingUrl,
    badge: course.badge ?? "",
  };
}

function isCourseInsidePolicy(course: InstituteCourse, governance: InstituteCourseGovernance | null): boolean {
  if (!governance) {
    return true;
  }

  if (governance.restrictGoals && !governance.allowedGoals.includes(course.goal)) {
    return false;
  }

  if (governance.restrictCourseTypes && !governance.allowedCourseTypes.includes(course.courseType)) {
    return false;
  }

  if (governance.restrictVisibilities && !governance.allowedVisibilities.includes(course.visibility)) {
    return false;
  }

  return true;
}

export default function App() {
  const tenantSlug = useMemo(() => getTenantSlug(), []);
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [formState, setFormState] = useState<CourseFormState>(emptyCourseForm);
  const [isSaving, setIsSaving] = useState(false);
  const [busyCourseId, setBusyCourseId] = useState<string | null>(null);

  const selectedCourse = dashboard?.courses.find((course) => course.id === selectedCourseId) ?? null;
  const courseGovernance = dashboard?.courseGovernance ?? null;

  const goalOptions = useMemo(() => {
    const currentGoal = selectedCourse?.goal ? [selectedCourse.goal] : [];
    const discoveredGoals = (dashboard?.goals ?? []).map((item) => item.goal);

    if (courseGovernance?.restrictGoals) {
      return dedupeStrings([...courseGovernance.allowedGoals, ...currentGoal]);
    }

    return dedupeStrings([...discoveredGoals, ...currentGoal]);
  }, [courseGovernance, dashboard?.goals, selectedCourse]);

  const courseTypeOptions = useMemo(() => {
    const currentType = selectedCourse?.courseType ? [selectedCourse.courseType] : [];

    if (courseGovernance?.restrictCourseTypes) {
      return dedupeStrings([...courseGovernance.allowedCourseTypes, ...currentType]) as CourseType[];
    }

    return ["recorded", "live", "hybrid", "test_series"] as CourseType[];
  }, [courseGovernance, selectedCourse]);

  const visibilityOptions = useMemo(() => {
    const currentVisibility = selectedCourse?.visibility ? [selectedCourse.visibility] : [];

    if (courseGovernance?.restrictVisibilities) {
      return dedupeStrings([...courseGovernance.allowedVisibilities, ...currentVisibility]) as CourseVisibility[];
    }

    return ["public", "batch", "paid"] as CourseVisibility[];
  }, [courseGovernance, selectedCourse]);

  const selectedCourseOutsidePolicy = useMemo(
    () => Boolean(selectedCourse && courseGovernance && !isCourseInsidePolicy(selectedCourse, courseGovernance)),
    [courseGovernance, selectedCourse],
  );

  const courseLimitReached = Boolean(
    courseGovernance
      && courseGovernance.maxCourses !== null
      && courseGovernance.maxCourses !== undefined
      && courseGovernance.currentCourseCount >= courseGovernance.maxCourses,
  );

  const createBlockedReason = useMemo(() => {
    if (!courseGovernance) {
      return null;
    }

    if (!courseGovernance.canManageCourses) {
      return `Course CRUD is disabled by super admin for the ${courseGovernance.subscriptionLabel}.`;
    }

    if (courseLimitReached) {
      return `Course limit reached for the ${courseGovernance.subscriptionLabel}.`;
    }

    if (courseGovernance.restrictGoals && goalOptions.length === 0) {
      return "No goals are enabled in the current subscription. Ask super admin to allow at least one goal.";
    }

    if (courseGovernance.restrictCourseTypes && courseTypeOptions.length === 0) {
      return "No course types are enabled in the current subscription.";
    }

    if (courseGovernance.restrictVisibilities && visibilityOptions.length === 0) {
      return "No visibility modes are enabled in the current subscription.";
    }

    return null;
  }, [courseGovernance, courseLimitReached, courseTypeOptions.length, goalOptions.length, visibilityOptions.length]);

  const saveBlockedReason = selectedCourse
    ? (!courseGovernance?.canManageCourses
      ? `Course CRUD is disabled by super admin for the ${courseGovernance?.subscriptionLabel ?? "current subscription"}.`
      : (selectedCourseOutsidePolicy
        ? "This course is outside the current subscription policy. Ask super admin to expand the policy before editing it."
        : null))
    : createBlockedReason;

  async function loadDashboard(options?: { preserveSelection?: boolean }) {
    setLoading(true);
    setErrorMessage(null);

    try {
      const payload = await requestJson<DashboardPayload>(`/dashboard?tenantSlug=${encodeURIComponent(tenantSlug)}`, tenantSlug);
      setDashboard(payload);

      if (!options?.preserveSelection) {
        setSelectedCourseId(payload.courses[0]?.id ?? null);
      } else if (selectedCourseId && !payload.courses.some((course) => course.id === selectedCourseId)) {
        setSelectedCourseId(payload.courses[0]?.id ?? null);
      }
    }
    catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load institute dashboard.");
    }
    finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, [tenantSlug]);

  useEffect(() => {
    if (selectedCourse) {
      setFormState(toFormState(selectedCourse));
      return;
    }

    setFormState({
      ...emptyCourseForm,
      courseType: courseTypeOptions[0] ?? "recorded",
      visibility: visibilityOptions[0] ?? "paid",
      goal: goalOptions[0] ?? "",
    });
  }, [courseTypeOptions, goalOptions, selectedCourse, visibilityOptions]);

  function setField<K extends keyof CourseFormState>(field: K, value: CourseFormState[K]) {
    setFormState((current) => ({ ...current, [field]: value }));
  }

  function resetForNewCourse() {
    setSelectedCourseId(null);
    setFormState({
      ...emptyCourseForm,
      courseType: courseTypeOptions[0] ?? "recorded",
      visibility: visibilityOptions[0] ?? "paid",
      goal: goalOptions[0] ?? "",
    });
    setSuccessMessage(null);
    setErrorMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (saveBlockedReason) {
        throw new Error(saveBlockedReason);
      }

      const payload = {
        title: formState.title.trim(),
        subtitle: formState.subtitle.trim(),
        summary: formState.summary.trim(),
        description: formState.description.trim(),
        educator: formState.educator.trim(),
        timetableText: formState.timetableText.trim(),
        courseType: formState.courseType,
        visibility: formState.visibility,
        goal: formState.goal.trim(),
        priceInr: formState.priceInr.trim() ? Number(formState.priceInr.trim()) : 0,
        isFree: formState.isFree,
        isEnrolled: formState.isEnrolled,
        landingUrl: formState.landingUrl.trim(),
        badge: formState.badge.trim(),
      };

      if (!payload.title || !payload.goal) {
        throw new Error("Course title and goal are required.");
      }

      if (selectedCourseId) {
        await requestJson<{ course: InstituteCourse }>(`/courses/${encodeURIComponent(selectedCourseId)}`, tenantSlug, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setSuccessMessage("Course updated successfully.");
      }
      else {
        await requestJson<{ course: InstituteCourse }>("/courses", tenantSlug, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccessMessage("Course created successfully.");
      }

      await loadDashboard({ preserveSelection: true });
    }
    catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save course.");
    }
    finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(course: InstituteCourse) {
    if (!courseGovernance?.canManageCourses) {
      setErrorMessage(`Course CRUD is disabled by super admin for the ${courseGovernance?.subscriptionLabel ?? "current subscription"}.`);
      return;
    }

    const confirmed = window.confirm(`Delete ${course.title}? This will remove the course for tenant ${tenantSlug}.`);
    if (!confirmed) {
      return;
    }

    setBusyCourseId(course.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await requestJson<{ message: string }>(`/courses/${encodeURIComponent(course.id)}`, tenantSlug, {
        method: "DELETE",
      });
      setSuccessMessage("Course deleted successfully.");
      if (selectedCourseId === course.id) {
        setSelectedCourseId(null);
      }
      await loadDashboard({ preserveSelection: true });
    }
    catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to delete course.");
    }
    finally {
      setBusyCourseId(null);
    }
  }

  return (
    <div className="shell">
      <header className="header">
        <div>
          <p className="eyebrow">Tenant workspace</p>
          <h1>Institute Admin Panel</h1>
          <p className="subtle-copy">
            Client admin manages tenant-owned course details, while super admin decides which goals, course types,
            and quotas are visible through the subscription policy.
          </p>
        </div>
        <div className="brand-box">
          <strong>{dashboard?.tenantLabel ?? tenantSlug}</strong>
          <span>Tenant slug: {tenantSlug}</span>
          <span>Subscription: {courseGovernance?.subscriptionLabel ?? "Loading..."}</span>
        </div>
      </header>

      <main className="layout">
        <section className="hero">
          <div>
            <p className="eyebrow">Tenant-owned catalog</p>
            <h2>Manage only the goals and course options approved by the SaaS subscription.</h2>
            <p>
              Super admin now decides which course categories are exposed to each client admin. Tenant admins still own
              descriptions, faculty names, timetable details, and course-level operations inside those limits.
            </p>
          </div>
          <div className="hero-side">
            <span className="pill">Subscription: {courseGovernance?.subscriptionLabel ?? "Loading..."}</span>
            <span className="pill">Courses from DB: {dashboard?.overview.courseCount ?? 0}</span>
            <span className="pill">
              Quota: {courseGovernance?.maxCourses ?? "Unlimited"}{courseGovernance?.maxCourses ? ` (${courseGovernance.currentCourseCount} used)` : ""}
            </span>
          </div>
        </section>

        {errorMessage ? <div className="message error">{errorMessage}</div> : null}
        {successMessage ? <div className="message success">{successMessage}</div> : null}

        <section className="grid stats-grid">
          <article className="panel stat-card">
            <strong>{dashboard?.overview.courseCount ?? "--"}</strong>
            <span>Courses</span>
          </article>
          <article className="panel stat-card">
            <strong>{dashboard?.overview.goalCount ?? "--"}</strong>
            <span>Goals</span>
          </article>
          <article className="panel stat-card">
            <strong>{dashboard?.overview.liveClassCount ?? "--"}</strong>
            <span>Live classes</span>
          </article>
          <article className="panel stat-card">
            <strong>{dashboard?.overview.materialCount ?? "--"}</strong>
            <span>Materials</span>
          </article>
        </section>

        <section className="grid two-col">
          <article className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Subscription policy</p>
                <h3>What this client admin is allowed to manage</h3>
              </div>
              <button className="ghost" onClick={() => void loadDashboard({ preserveSelection: true })} type="button">
                Refresh
              </button>
            </div>
            <div className="chips">
              <span className="pill">{courseGovernance?.canManageCourses ? "Course CRUD enabled" : "Course CRUD locked"}</span>
              <span className="pill">
                {courseGovernance?.maxCourses
                  ? `${courseGovernance.currentCourseCount}/${courseGovernance.maxCourses} courses used`
                  : "No course limit"}
              </span>
              <span className="pill">
                Goals: {courseGovernance?.restrictGoals ? (courseGovernance.allowedGoals.join(", ") || "None enabled") : "Open"}
              </span>
              <span className="pill">
                Types: {courseGovernance?.restrictCourseTypes
                  ? (courseGovernance.allowedCourseTypes.map(formatCourseType).join(", ") || "None enabled")
                  : "Open"}
              </span>
            </div>
            <p className="subtle-copy">
              Last updated from the platform layer:{" "}
              {courseGovernance?.updatedAt ? new Date(courseGovernance.updatedAt).toLocaleString("en-IN") : "Loading..."}
            </p>
          </article>

          <article className="panel">
            <p className="eyebrow">Ownership split</p>
            <h3>Platform vs tenant responsibility</h3>
            <ul>
              <li>Super admin controls which goals, course types, visibilities, and quotas this tenant can use.</li>
              <li>Client admin manages course copy, faculty details, timetable text, and learner-facing metadata.</li>
              <li>Mobile and learner channels continue to consume the same tenant course service instead of hardcoded lists.</li>
            </ul>
          </article>
        </section>

        <section className="grid two-col">
          <article className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Course editor</p>
                <h3>{selectedCourse ? "Update course" : "Create new course"}</h3>
              </div>
              <button className="ghost" onClick={resetForNewCourse} type="button">
                New Course
              </button>
            </div>

            {saveBlockedReason ? <div className="message warning">{saveBlockedReason}</div> : null}

            <form className="form-stack" onSubmit={handleSubmit}>
              <div className="form-grid two-column">
                <label>
                  Course title
                  <input
                    onChange={(event) => setField("title", event.target.value)}
                    placeholder="NEET/JEE Foundation Batch"
                    required
                    value={formState.title}
                  />
                </label>
                <label>
                  Goal
                  {courseGovernance?.restrictGoals ? (
                    <select onChange={(event) => setField("goal", event.target.value)} value={formState.goal}>
                      <option value="" disabled>Select approved goal</option>
                      {goalOptions.map((goal) => (
                        <option key={goal} value={goal}>{goal}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      list="goal-options"
                      onChange={(event) => setField("goal", event.target.value)}
                      placeholder="NEET/JEE"
                      required
                      value={formState.goal}
                    />
                  )}
                </label>
                <label>
                  Faculty / teacher
                  <input
                    onChange={(event) => setField("educator", event.target.value)}
                    placeholder="Prime Faculty Team"
                    value={formState.educator}
                  />
                </label>
                <label>
                  Timetable
                  <input
                    onChange={(event) => setField("timetableText", event.target.value)}
                    placeholder="Mon, Wed, Fri · 6:00 PM to 8:00 PM"
                    value={formState.timetableText}
                  />
                </label>
                <label>
                  Course type
                  <select
                    onChange={(event) => setField("courseType", event.target.value as CourseType)}
                    value={formState.courseType}
                  >
                    {courseTypeOptions.map((courseType) => (
                      <option key={courseType} value={courseType}>{formatCourseType(courseType)}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Visibility
                  <select
                    onChange={(event) => setField("visibility", event.target.value as CourseVisibility)}
                    value={formState.visibility}
                  >
                    {visibilityOptions.map((visibility) => (
                      <option key={visibility} value={visibility}>{formatVisibility(visibility)}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Price (INR)
                  <input
                    min="0"
                    onChange={(event) => setField("priceInr", event.target.value)}
                    placeholder="25000"
                    type="number"
                    value={formState.priceInr}
                  />
                </label>
                <label>
                  Badge
                  <input
                    onChange={(event) => setField("badge", event.target.value)}
                    placeholder="Popular"
                    value={formState.badge}
                  />
                </label>
                <label className="full-width">
                  Subtitle
                  <input
                    onChange={(event) => setField("subtitle", event.target.value)}
                    placeholder="Recorded + live hybrid program"
                    value={formState.subtitle}
                  />
                </label>
                <label className="full-width">
                  Summary
                  <textarea
                    onChange={(event) => setField("summary", event.target.value)}
                    placeholder="Short card summary for learner channels."
                    rows={3}
                    value={formState.summary}
                  />
                </label>
                <label className="full-width">
                  Description
                  <textarea
                    onChange={(event) => setField("description", event.target.value)}
                    placeholder="Detailed course description for admin and learner use."
                    rows={4}
                    value={formState.description}
                  />
                </label>
                <label className="full-width">
                  Landing URL
                  <input
                    onChange={(event) => setField("landingUrl", event.target.value)}
                    placeholder="https://client.lms.com/courses/neet-foundation"
                    value={formState.landingUrl}
                  />
                </label>
              </div>

              <div className="toggle-row">
                <label className="checkbox">
                  <input
                    checked={formState.isFree}
                    onChange={(event) => setField("isFree", event.target.checked)}
                    type="checkbox"
                  />
                  Free course
                </label>
                <label className="checkbox">
                  <input
                    checked={formState.isEnrolled}
                    onChange={(event) => setField("isEnrolled", event.target.checked)}
                    type="checkbox"
                  />
                  Mark as enrolled in demo data
                </label>
              </div>

              <div className="toolbar-actions">
                <button disabled={isSaving || Boolean(saveBlockedReason)} type="submit">
                  {isSaving ? "Saving..." : (selectedCourse ? "Update Course" : "Create Course")}
                </button>
                {selectedCourse ? (
                  <button
                    className="danger"
                    disabled={busyCourseId === selectedCourse.id || !courseGovernance?.canManageCourses}
                    onClick={() => void handleDelete(selectedCourse)}
                    type="button"
                  >
                    {busyCourseId === selectedCourse.id ? "Deleting..." : "Delete Course"}
                  </button>
                ) : null}
              </div>
            </form>

            <datalist id="goal-options">
              {goalOptions.map((goal) => (
                <option key={goal} value={goal} />
              ))}
            </datalist>
          </article>

          <article className="panel">
            <p className="eyebrow">Course roster</p>
            <h3>Tenant-managed course catalog</h3>
            {loading ? <p className="subtle-copy">Loading courses...</p> : null}
            <div className="table">
              {(dashboard?.courses ?? []).map((course) => {
                const outsidePolicy = !isCourseInsidePolicy(course, courseGovernance);

                return (
                  <button
                    className={`table-card${selectedCourseId === course.id ? " active" : ""}${outsidePolicy ? " policy-blocked" : ""}`}
                    key={course.id}
                    onClick={() => setSelectedCourseId(course.id)}
                    type="button"
                  >
                    <div>
                      <strong>{course.title}</strong>
                      <span>{course.goal} · {formatCourseType(course.courseType)} · {course.visibility}</span>
                      <span>{course.educator || "Faculty Team"}{course.timetableText ? ` · ${course.timetableText}` : ""}</span>
                      {outsidePolicy ? <span className="warning-copy">Outside current subscription policy</span> : null}
                    </div>
                    <span>{course.priceLabel}</span>
                  </button>
                );
              })}
              {!loading && !(dashboard?.courses.length) ? (
                <p className="subtle-copy">No courses are configured yet for this tenant.</p>
              ) : null}
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
