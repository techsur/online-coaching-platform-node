import { useState } from "react";

type IconName =
  | "menu"
  | "search"
  | "bell"
  | "trophy"
  | "book"
  | "live"
  | "play"
  | "clipboard"
  | "quiz"
  | "free"
  | "notes"
  | "download"
  | "store"
  | "chat"
  | "link"
  | "youtube"
  | "home"
  | "purchases"
  | "settings"
  | "star"
  | "share"
  | "terms"
  | "logout"
  | "notice";

interface QuickAction {
  label: string;
  icon: IconName;
  tone: string;
  description: string;
}

interface DrawerItem {
  label: string;
  icon: IconName;
  badge?: string;
  emphasis?: "danger";
}

interface BatchCard {
  badge: string;
  title: string;
  subtitle: string;
  listPrice: string;
  salePrice: string;
  accentClass: string;
}

const tenant = {
  label: "PRIME",
  name: "Global Studies",
  activeGoal: "NEET/JEE",
  domain: "prime.lms.com",
};

const goals = ["NEET/JEE", "UPSC", "SSC", "Banking", "Railway"];

const featuredBatches: BatchCard[] = [
  {
    badge: "Popular",
    title: "NEET/JEE Patna",
    subtitle: "Offline Batch",
    listPrice: "INR 1,50,000",
    salePrice: "INR 25,000",
    accentClass: "slate",
  },
  {
    badge: "New Launch",
    title: "SSC Foundation 2026",
    subtitle: "Hybrid Batch",
    listPrice: "INR 8,999",
    salePrice: "INR 3,999",
    accentClass: "emerald",
  },
  {
    badge: "Top Rated",
    title: "Railway Test Pack",
    subtitle: "Test Series",
    listPrice: "INR 2,999",
    salePrice: "INR 999",
    accentClass: "amber",
  },
];

const quickActions: QuickAction[] = [
  { label: "All Courses", icon: "book", tone: "sky", description: "Recorded and hybrid catalogs" },
  { label: "Live Classes", icon: "live", tone: "violet", description: "Scheduled teaching sessions" },
  { label: "Recorded Classes", icon: "play", tone: "lime", description: "Watch premium recordings" },
  { label: "Test Series", icon: "clipboard", tone: "green", description: "Mocks and weekly exams" },
  { label: "Daily Quiz", icon: "quiz", tone: "indigo", description: "Short daily practice" },
  { label: "Free Classes", icon: "free", tone: "pink", description: "Lead magnet sessions" },
  { label: "Notes", icon: "notes", tone: "orange", description: "Secure PDFs and notes" },
  { label: "Downloads", icon: "download", tone: "rose", description: "Offline-ready assets" },
  { label: "Store", icon: "store", tone: "yellow", description: "Books and paid products" },
  { label: "Ask Doubts", icon: "chat", tone: "teal", description: "Chat and doubt desk" },
  { label: "Social Links", icon: "link", tone: "gold", description: "Instagram and Telegram" },
  { label: "PGS YouTube", icon: "youtube", tone: "scarlet", description: "Free video channel" },
];

const drawerItems: DrawerItem[] = [
  { label: "Home", icon: "home" },
  { label: "Purchases", icon: "purchases" },
  { label: "Settings", icon: "settings" },
  { label: "Chat", icon: "chat", badge: "2" },
  { label: "Rate", icon: "star" },
  { label: "Share/Refer", icon: "share" },
  { label: "Terms & Conditions", icon: "terms" },
  { label: "Logout", icon: "logout", emphasis: "danger" },
];

const bottomNav: Array<{ label: string; icon: IconName; active: boolean }> = [
  { label: "Home", icon: "home", active: true },
  { label: "My Tests", icon: "clipboard", active: false },
  { label: "My Courses", icon: "book", active: false },
  { label: "Notes", icon: "notes", active: false },
  { label: "Notice", icon: "notice", active: false },
];

const todayHighlights = [
  {
    title: "Live at 8:00 PM",
    body: "Biology revision with Dr. Mehta. Students get replay access automatically.",
  },
  {
    title: "Notes Uploaded",
    body: "12 chapter PDFs and class handouts are now available in the Downloads module.",
  },
  {
    title: "Support Queue",
    body: "Doubt resolution and chat badge counts are visible from the drawer for faster follow-up.",
  },
];

function Icon({ name }: { name: IconName }) {
  switch (name) {
    case "menu":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      );
    case "search":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6" />
          <path d="m16 16 4 4" />
        </svg>
      );
    case "bell":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 10a5 5 0 1 1 10 0v4l2 2H5l2-2z" />
          <path d="M10 18a2 2 0 0 0 4 0" />
        </svg>
      );
    case "trophy":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 4h8v3a4 4 0 0 1-8 0z" />
          <path d="M9 15h6M12 11v4M8 19h8" />
          <path d="M8 5H5a3 3 0 0 0 3 3M16 5h3a3 3 0 0 1-3 3" />
        </svg>
      );
    case "book":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 6a2 2 0 0 1 2-2h10v14H7a2 2 0 0 0-2 2z" />
          <path d="M7 4v16M17 6h2v14h-2" />
        </svg>
      );
    case "live":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="6" width="12" height="10" rx="2" />
          <path d="m16 9 4-2v8l-4-2" />
          <circle cx="10" cy="11" r="2.4" />
        </svg>
      );
    case "play":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="5" width="16" height="14" rx="3" />
          <path d="m10 9 5 3-5 3z" />
        </svg>
      );
    case "clipboard":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="6" y="5" width="12" height="15" rx="2" />
          <path d="M9 5.5h6M9 10h6M9 14h6" />
          <path d="M10 3h4v3h-4z" />
        </svg>
      );
    case "quiz":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5" y="4" width="14" height="16" rx="2" />
          <path d="M10 9a2 2 0 1 1 3.5 1.3c-.8.8-1.5 1.2-1.5 2.2" />
          <circle cx="12" cy="16" r=".5" fill="currentColor" stroke="none" />
        </svg>
      );
    case "free":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 7h14v10H5z" />
          <path d="m10 10 5 3-5 3z" />
          <path d="M7 5h10" />
        </svg>
      );
    case "notes":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 4h8l3 3v13H7z" />
          <path d="M15 4v4h4M9 12h6M9 16h6" />
        </svg>
      );
    case "download":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v9" />
          <path d="m8 11 4 4 4-4" />
          <path d="M5 19h14" />
        </svg>
      );
    case "store":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 9h14l-1 10H6z" />
          <path d="M7 9V6h10v3" />
          <path d="M9 13h6" />
        </svg>
      );
    case "chat":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 6h14v10H9l-4 3z" />
          <path d="M9 10h6M9 13h4" />
        </svg>
      );
    case "link":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 12a3 3 0 0 1 3-3h3" />
          <path d="M15 12a3 3 0 0 1-3 3H9" />
          <path d="M8 15H6a3 3 0 0 1 0-6h2" />
          <path d="M16 9h2a3 3 0 1 1 0 6h-2" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="6" width="16" height="12" rx="3" />
          <path d="m11 10 4 2-4 2z" />
        </svg>
      );
    case "home":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 11 7-6 7 6" />
          <path d="M7 10v9h10v-9" />
        </svg>
      );
    case "purchases":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="9" cy="18" r="1.5" />
          <circle cx="17" cy="18" r="1.5" />
          <path d="M4 6h2l2 8h9l2-6H8" />
        </svg>
      );
    case "settings":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4" />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 4 2.3 4.6 5.1.7-3.7 3.6.9 5.1-4.6-2.4-4.6 2.4.9-5.1-3.7-3.6 5.1-.7z" />
        </svg>
      );
    case "share":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="18" cy="6" r="2" />
          <circle cx="6" cy="12" r="2" />
          <circle cx="18" cy="18" r="2" />
          <path d="M8 12 16 7M8 12l8 5" />
        </svg>
      );
    case "terms":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 4h8l3 3v13H7z" />
          <path d="M15 4v4h4M9 12h6M9 16h4" />
        </svg>
      );
    case "logout":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M10 5H6v14h4" />
          <path d="M14 8l4 4-4 4" />
          <path d="M9 12h9" />
        </svg>
      );
    case "notice":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5h14v14H5z" />
          <path d="M8 9h8M8 12h8M8 15h5" />
        </svg>
      );
    default:
      return null;
  }
}

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(tenant.activeGoal);

  return (
    <div className="app-shell">
      <div className="device">
        <button
          type="button"
          className={`drawer-scrim ${drawerOpen ? "visible" : ""}`}
          aria-label="Close menu"
          onClick={() => setDrawerOpen(false)}
        />

        <aside className={`drawer ${drawerOpen ? "open" : ""}`}>
          <div className="drawer-hero">
            <div className="avatar">SK</div>
            <h2>Student Account</h2>
            <p>sk@gmail.com</p>
          </div>

          <nav className="drawer-links">
            {drawerItems.map((item) => (
              <button
                type="button"
                className={`drawer-link ${item.emphasis === "danger" ? "danger" : ""}`}
                key={item.label}
              >
                <span className="mini-icon">
                  <Icon name={item.icon} />
                </span>
                <span>{item.label}</span>
                {item.badge ? <span className="badge-count">{item.badge}</span> : null}
              </button>
            ))}
          </nav>
        </aside>

        <div className={`screen ${drawerOpen ? "screen-shifted" : ""}`}>
          <header className="app-bar">
            <button type="button" className="icon-button" aria-label="Open menu" onClick={() => setDrawerOpen(true)}>
              <Icon name="menu" />
            </button>

            <div className="brand-block">
              <strong>{tenant.label}</strong>
              <span>{tenant.name}</span>
            </div>

            <div className="toolbar-actions">
              <button type="button" className="icon-button" aria-label="Search">
                <Icon name="search" />
              </button>
              <button type="button" className="icon-button" aria-label="Notifications">
                <Icon name="bell" />
              </button>
            </div>
          </header>

          <main className="content">
            <section className="goal-card">
              <p className="section-label">Select Goal</p>
              <label className="goal-select">
                <span className="goal-icon">
                  <Icon name="trophy" />
                </span>
                <select value={selectedGoal} onChange={(event) => setSelectedGoal(event.target.value)}>
                  {goals.map((goal) => (
                    <option key={goal} value={goal}>
                      {goal}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            <section className="carousel-section">
              <div className="carousel-track">
                {featuredBatches.map((batch) => (
                  <article className={`hero-card ${batch.accentClass}`} key={batch.title}>
                    <span className="hero-badge">{batch.badge}</span>
                    <h3>{batch.title}</h3>
                    <p>{batch.subtitle}</p>
                    <div className="price-row">
                      <span className="old-price">{batch.listPrice}</span>
                      <strong>{batch.salePrice}</strong>
                    </div>
                    <button type="button" className="enroll-button">
                      Enroll Now
                    </button>
                  </article>
                ))}
              </div>
              <div className="carousel-dots">
                <span className="active" />
                <span />
                <span />
              </div>
            </section>

            <section className="quick-section">
              <div className="section-head">
                <div>
                  <p className="section-label">Quick Access</p>
                  <h2>Student shortcuts</h2>
                </div>
                <span className="section-hint">Tenant-configurable modules</span>
              </div>

              <div className="quick-grid">
                {quickActions.map((action) => (
                  <button type="button" className="quick-tile" key={action.label}>
                    <span className={`tile-icon ${action.tone}`}>
                      <Icon name={action.icon} />
                    </span>
                    <strong>{action.label}</strong>
                    <small>{action.description}</small>
                  </button>
                ))}
              </div>
            </section>

            <section className="insights-section">
              <div className="section-head">
                <div>
                  <p className="section-label">Today</p>
                  <h2>Learner engagement essentials</h2>
                </div>
                <span className="section-hint">{selectedGoal} mode active</span>
              </div>

              <div className="highlight-list">
                {todayHighlights.map((item) => (
                  <article className="highlight-card" key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="tenant-note">
              <p>
                This mobile-first layout now matches your screenshots more closely: app drawer, promotional course
                carousel, quick-access tiles, and bottom navigation, while still keeping the white-label SaaS model
                for client branding, custom domains, and per-tenant service bundles.
              </p>
              <span>{tenant.domain}</span>
            </section>
          </main>

          <nav className="bottom-nav">
            {bottomNav.map((item) => (
              <button type="button" className={`bottom-item ${item.active ? "active" : ""}`} key={item.label}>
                <span className="bottom-icon">
                  <Icon name={item.icon} />
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

