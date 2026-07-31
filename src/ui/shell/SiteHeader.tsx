import { NavLink } from "react-router";
import { PROFILE } from "../../content/profile";

const NAV = [
  { to: "/", label: "Home", end: true },
  { to: "/projects", label: "Projects", end: false },
  { to: "/facility", label: "Facility", end: false },
];

export function SiteHeader() {
  return (
    <header className="ck-header">
      <div className="ck-container ck-header__inner">
        <NavLink to="/" className="ck-header__mark">
          {PROFILE.name}
        </NavLink>

        <nav className="ck-nav" aria-label="Primary">
          <ul>
            {NAV.map((item) => (
              <li key={item.to}>
                {/*
                  aria-current is set by NavLink automatically, and the active
                  state is also marked with an underline rule — state is never
                  communicated by colour alone (visual-language.md §3).
                */}
                <NavLink to={item.to} end={item.end}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
