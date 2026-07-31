import { Link } from "react-router";
import { PROJECTS } from "../../content/projects";

interface NoWebGLNoticeProps {
  /** True when the environment could not be probed at all (e.g. no document). */
  unknown?: boolean;
}

/**
 * The non-WebGL path. It must carry the same technical evidence as the 3D
 * facility and must never be a dead end — every project stays one click away.
 */
export function NoWebGLNotice({ unknown = false }: NoWebGLNoticeProps) {
  return (
    <div className="ck-stack ck-stack--wide">
      <section className="ck-section" aria-labelledby="no-webgl-heading">
        <p className="ck-label">Status — unavailable</p>
        <h1 id="no-webgl-heading">The facility cannot run here</h1>
        <p className="ck-lede">
          {unknown
            ? "This environment does not expose a graphics context, so the interactive facility cannot start."
            : "This browser or device does not support WebGL2, so the interactive facility cannot start."}{" "}
          Nothing is lost: every project is written up as a normal page with the same
          evidence.
        </p>
        <div className="ck-actions">
          <Link className="ck-button" to="/projects">
            View projects
          </Link>
        </div>
      </section>

      <section className="ck-section" aria-labelledby="no-webgl-projects">
        <h2 id="no-webgl-projects">Case studies</h2>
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
