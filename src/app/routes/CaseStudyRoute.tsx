import { Link, useParams } from "react-router";
import { findProject } from "../../content/projects";
import { publishableMetrics, unresolvedEvidence } from "../../content/schema";
import { useDocumentTitle } from "../useDocumentTitle";
import NotFoundRoute from "./NotFoundRoute";

/**
 * The complete project evidence as semantic HTML — the accessible path that
 * never depends on WebGL (docs/vision.md §7 Layer 3).
 *
 * Contribution, failure analysis and limitations are rendered with the same
 * prominence as the results. Nothing is collapsed, footnoted or softened:
 * §5.5 requires individual work, measured results and failed experiments to be
 * separated explicitly.
 */
export default function CaseStudyRoute() {
  const { slug } = useParams();
  const project = slug ? findProject(slug) : undefined;

  // Hooks must run unconditionally, so the title is computed before the guard.
  useDocumentTitle(project ? project.title : "Page not found");

  if (!project) return <NotFoundRoute />;

  const metrics = publishableMetrics(project);
  const unresolved = unresolvedEvidence(project);

  return (
    <article className="ck-stack ck-stack--wide">
      <header className="ck-section">
        <p className="ck-label">{project.context ?? project.year}</p>
        <h1>{project.title}</h1>
        <p className="ck-lede">{project.summary}</p>
        <ul className="ck-tags" aria-label="Topics">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <div className="ck-actions">
          {project.links.map((link) => (
            <a
              key={link.url}
              className="ck-button ck-button--secondary"
              href={link.url}
            >
              {link.label}
            </a>
          ))}
        </div>
      </header>

      <section className="ck-section" aria-labelledby="question-heading">
        <h2 id="question-heading">Research question</h2>
        <p>{project.researchQuestion}</p>
      </section>

      <section className="ck-section" aria-labelledby="approach-heading">
        <h2 id="approach-heading">Technical approach</h2>
        <ol className="ck-prose-list">
          {project.approach.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="ck-section" aria-labelledby="contribution-heading">
        <h2 id="contribution-heading">My contribution</h2>
        <p>{project.contribution}</p>
        {project.collaborators && project.collaborators.length > 0 && (
          <div className="ck-note">
            <h3>Collaborators</h3>
            <ul className="ck-prose-list">
              {project.collaborators.map((person) => (
                <li key={person}>{person}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="ck-section" aria-labelledby="results-heading">
        <h2 id="results-heading">Results</h2>
        <div className="ck-table-scroll">
          <table className="ck-table">
            <caption>
              Pascal VOC 2012 validation set, 1449 images. Best epoch of 8, selected by
              validation mIoU.
            </caption>
            <thead>
              <tr>
                <th scope="col">Experiment</th>
                <th scope="col">mIoU</th>
                <th scope="col">Pixel accuracy</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((metric) => (
                <tr
                  key={metric.label}
                  data-highlight={metric.highlight ? "true" : undefined}
                >
                  <th scope="row">
                    {metric.label}
                    {/* Qualifier is text, so meaning never rests on the row
                        tint alone (visual-language.md §3). */}
                    {metric.note && <span className="ck-badge">{metric.note}</span>}
                  </th>
                  <td className="ck-num">{metric.value}</td>
                  <td className="ck-num">{metric.secondaryValue ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ck-section" aria-labelledby="failure-heading">
        <h2 id="failure-heading">Failure analysis</h2>
        <p>
          Two of the three stages I owned made the results worse. Both regressions are
          reported here rather than omitted.
        </p>
        <ul className="ck-prose-list">
          {project.failureAnalysis.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="ck-section" aria-labelledby="limitations-heading">
        <h2 id="limitations-heading">Limitations</h2>
        <div className="ck-note ck-note--caution">
          <ul className="ck-prose-list">
            {project.caveats.map((caveat) => (
              <li key={caveat}>{caveat}</li>
            ))}
          </ul>
        </div>
      </section>

      {unresolved.length > 0 && (
        <section className="ck-section" aria-labelledby="unresolved-heading">
          <h2 id="unresolved-heading">Unresolved</h2>
          <p>
            The source treats the following as an open question, not a finding. It is
            reproduced here for completeness and is deliberately excluded from the
            results table above.
          </p>
          <ul className="ck-prose-list">
            {unresolved.map((item) => (
              <li key={item.id}>
                {item.url ? <a href={item.url}>{item.source}</a> : item.source}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="ck-section" aria-labelledby="sources-heading">
        <h2 id="sources-heading">Sources</h2>
        <ul className="ck-prose-list">
          {project.links.map((link) => (
            <li key={link.url}>
              <a href={link.url}>{link.label}</a>
            </li>
          ))}
        </ul>
        <p>
          <Link to="/projects">Back to projects</Link>
        </p>
      </section>
    </article>
  );
}
