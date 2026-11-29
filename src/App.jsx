import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation, useParams } from "react-router-dom";
import site from "./data/site.json";
import { categories, apps } from "./data/apps.js";
const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
// בלוגו: המילה הראשונה בולטת, השאר בצבע ההדגשה ("Dvir" + "Studio")
const [brandFirst, ...brandRestWords] = site.brand.split(" ");
const brandRest = brandRestWords.join(" ");

// כתובות נקיות: /  |  /<slug>  |  /about
// במעבר בין עמודים גוללים לראש העמוד (אלא אם יש עוגן, כמו #apps)
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

const catColor = (app) => catById[app.category]?.color || "#444";
const gradient = (app) => `linear-gradient(135deg, ${catColor(app)}, ${catColor(app)}88)`;

// תמונה ראשית בעמוד האפליקציה: צילום מסך אם יש, אחרת רקע צבעוני עם האייקון (או האימוג'י) במרכז
function Cover({ app }) {
  const [failed, setFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  if (app.image && !failed) {
    return (
      <img
        className="cover cover-big"
        src={app.image}
        alt={`צילום מסך של ${app.title}`}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div className="cover cover-big placeholder" style={{ background: gradient(app) }} aria-hidden="true">
      {app.icon && !iconFailed ? (
        <img className="cover-icon" src={app.icon} alt="" onError={() => setIconFailed(true)} />
      ) : (
        <span>{app.emoji}</span>
      )}
    </div>
  );
}

// תמונה ממוזערת מרובעת בכרטיס: אייקון, אחרת צילום מסך, אחרת אימוג'י על רקע צבעוני
function Thumb({ app }) {
  const [failed, setFailed] = useState(false);
  const src = app.icon || app.image;
  if (src && !failed) {
    return <img className="thumb" src={src} alt="" loading="lazy" onError={() => setFailed(true)} />;
  }
  return (
    <div className="thumb placeholder" style={{ background: gradient(app) }} aria-hidden="true">
      <span>{app.emoji}</span>
    </div>
  );
}

const PRICING = {
  free: { icon: "🔓", label: "גישה חופשית" },
  paid: { icon: "💎", label: "בתשלום" },
};

function PricingBadge({ pricing }) {
  const p = PRICING[pricing];
  if (!p) return null;
  return (
    <span className={`price price-${pricing}`}>
      <span aria-hidden="true">{p.icon}</span> {p.label}
    </span>
  );
}

function StatusBadge({ status }) {
  if (status !== "building") return null;
  return <span className="badge">🚧 בבנייה</span>;
}

function Card({ app }) {
  const cat = catById[app.category];
  return (
    <Link className="card" to={`/${app.slug}`}>
      <Thumb app={app} />
      <div className="card-body">
        <h3>{app.title}</h3>
        <p>{app.description}</p>
        <div className="card-meta">
          <span className="chip-static">
            {cat?.emoji} {cat?.label}
          </span>
          <PricingBadge pricing={app.pricing} />
          <StatusBadge status={app.status} />
        </div>
      </div>
    </Link>
  );
}

function Home() {
  const [filter, setFilter] = useState("all");
  const shown = filter === "all" ? apps : apps.filter((a) => a.category === filter);
  return (
    <>
      <section className="hero">
        <h1>{site.tagline}</h1>
        <p>{site.subtitle}</p>
        <div className="hero-actions">
          <a className="btn primary" href="#apps">
            לצפייה באפליקציות
          </a>
          <Link className="btn" to="/about">
            למגייסים ולהיכרות
          </Link>
        </div>
      </section>

      <section id="apps" className="section">
        <div className="chips" role="tablist" aria-label="סינון לפי קטגוריה">
          <button
            className={filter === "all" ? "chip active" : "chip"}
            onClick={() => setFilter("all")}
          >
            הכול ({apps.length})
          </button>
          {categories.map((c) => {
            const n = apps.filter((a) => a.category === c.id).length;
            if (!n) return null;
            return (
              <button
                key={c.id}
                className={filter === c.id ? "chip active" : "chip"}
                onClick={() => setFilter(c.id)}
              >
                {c.emoji} {c.label} ({n})
              </button>
            );
          })}
        </div>
        <div className="grid">
          {shown.map((a) => (
            <Card key={a.slug} app={a} />
          ))}
        </div>
      </section>
    </>
  );
}

function AppPage() {
  const { slug } = useParams();
  const app = apps.find((a) => a.slug === slug);
  if (!app) {
    return (
      <section className="section narrow">
        <h2>האפליקציה לא נמצאה</h2>
        <Link className="btn" to="/">
          חזרה לדף הבית
        </Link>
      </section>
    );
  }
  const cat = catById[app.category];
  // "עוד מ-": קודם אפליקציות מאותה קטגוריה, אחר כך השאר, לפי הסדר באתר
  const others = apps.filter((a) => a.slug !== app.slug);
  const more = [
    ...others.filter((a) => a.category === app.category),
    ...others.filter((a) => a.category !== app.category),
  ].slice(0, 3);
  return (
    <section className="section narrow">
      <Link className="btn all-apps" to="/">
        → לכל האפליקציות
      </Link>
      <Cover app={app} />
      <div className="card-meta" style={{ marginTop: 18 }}>
        <span className="chip-static">
          {cat?.emoji} {cat?.label}
        </span>
        <PricingBadge pricing={app.pricing} />
        <StatusBadge status={app.status} />
      </div>
      <h1 className="app-title">{app.title}</h1>
      <p className="lead">{app.description}</p>
      <div className="details" dangerouslySetInnerHTML={{ __html: app.detailsHtml }} />

      <div className="hero-actions" style={{ justifyContent: "flex-start" }}>
        <a className="btn primary" href={app.url} target="_blank" rel="noopener noreferrer">
          {app.status === "building" ? "לנסות (גרסת פיתוח) ↗" : "הפעל ↗"}
        </a>
        {app.github && (
          <a className="btn" href={app.github} target="_blank" rel="noopener noreferrer">
            קוד ב-GitHub
          </a>
        )}
      </div>

      {app.tech.length > 0 && (
        <details className="tech">
          <summary>איך זה נבנה (למי שמתעניין בצד הטכני)</summary>
          <div className="tags">
            {app.tech.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        </details>
      )}

      {more.length > 0 && (
        <aside className="more" aria-labelledby="more-title">
          <h2 id="more-title">עוד מ-{site.brand}</h2>
          <div className="grid more-grid">
            {more.map((a) => (
              <Card key={a.slug} app={a} />
            ))}
          </div>
        </aside>
      )}

      <div className="all-apps-bottom">
        <Link className="btn all-apps" to="/">
          → לכל האפליקציות
        </Link>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="section narrow">
      <Link className="back" to="/">
        → חזרה לכל האפליקציות
      </Link>
      <h1 className="app-title">על היוצר</h1>
      {site.about.map((p, i) => (
        <p key={i} className={i === 0 ? "lead" : ""}>
          {p}
        </p>
      ))}
      <div className="hero-actions" style={{ justifyContent: "flex-start" }}>
        <a className="btn primary" href={`mailto:${site.email}`}>
          צור קשר
        </a>
        <a className="btn" href={site.links.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
        <a className="btn" href={site.links.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <a className="btn" href={site.links.portfolio} target="_blank" rel="noopener noreferrer">
          תמיכת מחשבים
        </a>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <header className="top">
        <Link className="brand" to="/" dir="ltr" aria-label={`${site.brand} – דף הבית`}>
          <span className="brand-mark" aria-hidden="true">
            {site.brand[0]}
          </span>
          <span>
            {brandFirst} <span className="brand-accent">{brandRest}</span>
          </span>
        </Link>
        <nav>
          <Link to="/">אפליקציות</Link>
          <Link to="/about">אודות</Link>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/:slug" element={<AppPage />} />
          <Route path="*" element={<AppPage />} />
        </Routes>
      </main>
      <footer className="foot">
        <div>{site.credit}</div>
        <a href={`mailto:${site.email}`}>{site.email}</a>
      </footer>
    </>
  );
}
