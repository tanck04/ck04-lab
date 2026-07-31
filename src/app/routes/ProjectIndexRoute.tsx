import { Link } from "react-router";
import { PROJECTS } from "../../content/projects";
import { useDocumentTitle } from "../useDocumentTitle";

export default function ProjectIndexRoute() {
  useDocumentTitle("Projects");

  return (
    <div className="ck-stack ck-stack--wide">
      <section className="ck-section" aria-labelledby="projects-heading">
        <p className="ck-label">Index</p>
        <h1 id="projects-heading">Projects</h1>
        <p className="ck-lede">
          Each case study states the question, the method, my specific contribution, and
          what did not work.
        </p>
      </section>

      <ul className="ck-card-list">
        {PROJECTS.map((project) => (
          <li key={project.slug} className="ck-card">
            <p className="ck-label">{project.context ?? project.year}</p>
            <h2>
              <Link to={`/projects/${project.slug}`}>{project.title}</Link>
            </h2>
            <p>{project.summary}</p>
            <ul className="ck-tags" aria-label="Topics">
              {project.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
