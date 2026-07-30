import { Link } from "react-router";

export default function NotFoundRoute() {
  return (
    <>
      <h1>Page not found</h1>
      <p>That page does not exist.</p>
      <p>
        <Link to="/projects">View projects</Link> or <Link to="/">return home</Link>.
      </p>
    </>
  );
}
