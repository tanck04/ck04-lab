import { Link, useParams } from "react-router";
import { findProject } from "../../content/projects";
import { publishableMetrics } from "../../content/schema";
import NotFoundRoute from "./NotFoundRoute";

/**
 * Deliverable 9: the complete project evidence as semantic HTML.
 *
 * This is the accessible, no-WebGL-required path to the same information the
 * 3D exhibit presents. The contribution split and the caveats are rendered
 * with the same prominence as the metrics — never collapsed or footnoted.
 */
export default function CaseStudyRoute() {
  const { slug } = useParams();
  const project = slug ? findProject(slug) : undefined;

  if (!project) return <NotFoundRoute />;

  const metrics = publishableMetrics(project);

  return (
    <article>
      <h1>{project.title}</h1>
      <p>{project.summary}</p>

      <section aria-labelledby="contribution-heading">
        <h2 id="contribution-heading">My contribution</h2>
        <p>{project.contribution}</p>
        {project.collaborators && project.collaborators.length > 0 && (
          <>
            <h3>Collaborators</h3>
            <ul>
              {project.collaborators.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby="results-heading">
        <h2 id="results-heading">Results</h2>
        <table>
          <caption>Validation results. Every row resolves to a cited source.</caption>
          <thead>
            <tr>
              <th scope="col">Measure</th>
              <th scope="col">Value</th>
              <th scope="col">Unit</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric) => (
              <tr key={metric.label}>
                <th scope="row">{metric.label}</th>
                <td>{metric.value}</td>
                <td>{metric.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="caveats-heading">
        <h2 id="caveats-heading">Limitations and caveats</h2>
        <ul>
          {project.caveats.map((caveat) => (
            <li key={caveat}>{caveat}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="evidence-heading">
        <h2 id="evidence-heading">Evidence</h2>
        <ul>
          {project.evidence.map((evidence) => (
            <li key={evidence.id}>
              {evidence.url ? (
                <a href={evidence.url}>{evidence.source}</a>
              ) : (
                evidence.source
              )}
              {evidence.needsVerification &&
                " (unresolved — not published as a finding)"}
            </li>
          ))}
        </ul>
      </section>

      <p>
        <Link to="/projects">Back to projects</Link>
      </p>
    </article>
  );
}
