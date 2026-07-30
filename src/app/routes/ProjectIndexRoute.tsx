import { Link } from "react-router";
import { PROJECTS } from "../../content/projects";

export default function ProjectIndexRoute() {
  return (
    <>
      <h1>Projects</h1>
      <ul className="ck-card-list">
        {PROJECTS.map((project) => (
          <li key={project.slug} className="ck-card">
            <h2>
              <Link to={`/projects/${project.slug}`}>{project.title}</Link>
            </h2>
            <p>{project.summary}</p>
            <p>
              <small>{project.year}</small>
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
