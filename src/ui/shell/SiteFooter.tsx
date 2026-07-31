import { PROFILE, PROFILE_LINKS } from "../../content/profile";

export function SiteFooter() {
  return (
    <footer className="ck-footer">
      <div className="ck-container ck-stack">
        <nav aria-label="Contact and profiles">
          <ul>
            {PROFILE_LINKS.map((link) => (
              <li key={link.url}>
                <a href={link.url}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="ck-muted">
          {PROFILE.name}. Project figures are reproduced from the linked sources.
        </p>
      </div>
    </footer>
  );
}
