import { Link } from "react-router";
import { PROFILE } from "../../content/profile";

export default function HomeRoute() {
  return (
    <>
      <h1>{PROFILE.name}</h1>
      <p>{PROFILE.positioning}</p>

      <nav aria-label="Primary actions">
        <ul className="ck-card-list">
          <li>
            <Link to="/facility">Enter facility</Link> — explore the projects in 3D.
          </li>
          <li>
            <Link to="/projects">View projects</Link> — the same work as ordinary pages.
          </li>
        </ul>
      </nav>
    </>
  );
}
