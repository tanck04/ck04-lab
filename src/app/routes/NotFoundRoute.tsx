import { Link } from "react-router";
import { useDocumentTitle } from "../useDocumentTitle";

export default function NotFoundRoute() {
  useDocumentTitle("Page not found");

  return (
    <div className="ck-stack ck-stack--wide">
      <section className="ck-section" aria-labelledby="notfound-heading">
        <p className="ck-label">Error 404</p>
        <h1 id="notfound-heading">Page not found</h1>
        <p className="ck-lede">
          That page does not exist. It may have been renamed, or the link may be
          incomplete.
        </p>
        <div className="ck-actions">
          <Link className="ck-button" to="/projects">
            View projects
          </Link>
          <Link className="ck-button ck-button--secondary" to="/">
            Return home
          </Link>
        </div>
      </section>
    </div>
  );
}
