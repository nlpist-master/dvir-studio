import { useEffect, useState } from "react";
import site from "./data/site.json";
import data from "./data/apps.json";

const { categories, apps } = data;
const catById = Object.fromEntries(categories.map((c) => [c.id, c]));

// ניתוב פשוט לפי hash: #/  |  #/app/<slug>  |  #/about
function useRoute() {
  const read = () => window.location.hash.replace(/^#/, "") || "/";
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

function Cover({ app, big }) {
  const [failed, setFailed] = useState(false);
  const color = catById[app.category]?.color || "#444";
  if (app.image && !failed) {
    return (
      <img
        className={big ? "cover cover-big" : "cover"}
        src={app.image}
        alt={`צילום מסך של ${app.title}`}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div
      className={big ? "cover cover-big placeholder" : "cover placeholder"}
      style={{ background: `linear-gradient(135deg, ${color}, ${color}88)` }}
      aria-hidden="true"
    >
      <span>{app.emoji}</span>
    </div>
  );
}

function StatusBadge({ status }) {
  if (status !== "building") return null;
  return <span className="badge">🚧 בבנייה</span>;
}

function Card({ app }) {
  const cat = catById[app.category];
  return (
    <a className="card" href={`#/app/${app.slug}`}>
      <Cover app={app} />
      <div className="card-body">
        <div className="card-meta">
          <span className="chip-static">
            {cat?.emoji} {cat?.label}
          </span>
          <StatusBadge status={app.status} />
        </div>
        <h3>{app.title}</h3>
        <p>{app.description}</p>
      </div>
    </a>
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
          <a className="btn" href="#/about">
            למגייסים ולהיכרות
          </a>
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

function AppPage({ slug }) {
  const app = apps.find((a) => a.slug === slug);
  if (!app) {
    return (
      <section className="section narrow">
        <h2>האפליקציה לא נמצאה</h2>
        <a className="btn" href="#/">
          חזרה לדף הבית
        </a>
      </section>
    );
  }
  const cat = catById[app.category];
  return (
    <section className="section narrow">
      <a className="back" href="#/">
        → חזרה לכל האפליקציות
      </a>
      <Cover app={app} big />
      <div className="card-meta" style={{ marginTop: 18 }}>
        <span className="chip-static">
          {cat?.emoji} {cat?.label}
        </span>
        <StatusBadge status={app.status} />
      </div>
      <h1 className="app-title">{app.title}</h1>
      <p className="lead">{app.description}</p>
      <p>{app.details}</p>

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
    </section>
  );
}

function About() {
  return (
    <section className="section narrow">
      <a className="back" href="#/">
        → חזרה לכל האפליקציות
      </a>
      <h1 className="app-title">על היוצר</h1>
      {site.about.map((p, i) => (
        <p key={i} className={i === 0 ? "lead" : ""}>
          {p}
        </p>
      ))}
      <div className="hero-actions" style={{ justifyContent: "flex-start" }}>
        <a className="btn primary" href={site.links.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
        <a className="btn" href={site.links.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <a className="btn" href={site.links.portfolio} target="_blank" rel="noopener noreferrer">
          אתר השירות
        </a>
        <a className="btn" href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </div>
    </section>
  );
}

export default function App() {
  const route = useRoute();
  let page;
  if (route.startsWith("/app/")) page = <AppPage slug={route.slice(5)} />;
  else if (route === "/about") page = <About />;
  else page = <Home />;

  return (
    <>
      <header className="top">
        <a className="brand" href="#/">
          {site.brand}
        </a>
        <nav>
          <a href="#/">אפליקציות</a>
          <a href="#/about">אודות</a>
        </nav>
      </header>
      <main>{page}</main>
      <footer className="foot">
        <div>{site.credit}</div>
        <a href={`mailto:${site.email}`}>{site.email}</a>
      </footer>
    </>
  );
}
