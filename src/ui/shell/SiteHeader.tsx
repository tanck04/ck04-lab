import { NavLink } from "react-router";
import { PROFILE } from "../../content/profile";

export function SiteHeader() {
  return (
    <header className="ck-header">
      <div className="ck-container">
        <p>
          <strong>{PROFILE.name}</strong>
        </p>
        <nav className="ck-nav" aria-label="Primary">
          <ul>
            <li>
              <NavLink to="/">Home</NavLink>
            </li>
            <li>
              <NavLink to="/projects">Projects</NavLink>
            </li>
            <li>
              <NavLink to="/facility">Facility</NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
