import { Link } from "react-router";
import { PROJECTS } from "../../content/projects";

/**
 * The non-WebGL path. This must convey the same technical evidence as the 3D
 * facility, and must never be a dead end — every project stays reachable.
 */
export function NoWebGLNotice() {
  return (
    <section aria-labelledby="no-webgl-heading">
      <h1 id="no-webgl-heading">The 3D facility is unavailable</h1>
      <p>
        This browser or device does not support WebGL2, so the interactive facility
        cannot run. Every project is available as an ordinary page with the same
        information.
      </p>
      <ul className="ck-card-list">
        {PROJECTS.map((project) => (
          <li key={project.slug}>
            <Link to={`/projects/${project.slug}`}>{project.title}</Link>
          </li>
        ))}
      </ul>
      <p>
        <Link to="/projects">View all projects</Link>
      </p>
    </section>
  );
}
