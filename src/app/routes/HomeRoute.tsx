import { Link } from "react-router";
import { PROFILE } from "../../content/profile";
import { PROJECTS } from "../../content/projects";
import { useDocumentTitle } from "../useDocumentTitle";

/**
 * The first screen must expose name, positioning, enter facility, view projects,
 * resume, GitHub and contact without waiting (docs/vision.md §5.4). A hiring
 * manager has 20–60 seconds.
 */
export default function HomeRoute() {
  useDocumentTitle(PROFILE.name);

  return (
    <div className="ck-stack ck-stack--wide">
      <section className="ck-section" aria-labelledby="intro-heading">
        <p className="ck-label">Engineering portfolio</p>
        <h1 id="intro-heading">{PROFILE.name}</h1>
        <p className="ck-lede">{PROFILE.positioning}</p>

        <div className="ck-actions">
          {/* One primary action (visual-language.md §7). */}
          <Link className="ck-button" to="/facility">
            Enter facility
          </Link>
          <Link className="ck-button ck-button--secondary" to="/projects">
            View projects
          </Link>
          <a className="ck-button ck-button--secondary" href={PROFILE.github}>
            GitHub
          </a>
          <a
            className="ck-button ck-button--secondary"
            href={`mailto:${PROFILE.email}`}
          >
            Contact
          </a>
          {/* Rendered only when a resume actually exists — no dead links. */}
          {PROFILE.resumeUrl && (
            <a className="ck-button ck-button--secondary" href={PROFILE.resumeUrl}>
              Resume
            </a>
          )}
        </div>

        <p className="ck-muted">
          The facility is an optional 3D experience. Every project is also a normal
          page, and nothing here requires it.
        </p>
      </section>

      <section className="ck-section" aria-labelledby="selected-heading">
        <h2 id="selected-heading">Selected work</h2>
        <ul className="ck-card-list">
          {PROJECTS.map((project) => (
            <li key={project.slug} className="ck-card">
              <p className="ck-label">{project.context ?? project.year}</p>
              <h3>
                <Link to={`/projects/${project.slug}`}>{project.title}</Link>
              </h3>
              <p>{project.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
