import { PROFILE } from "../../content/profile";

export function SiteFooter() {
  return (
    <footer className="ck-footer">
      <div className="ck-container">
        <p>
          <a href={PROFILE.github}>GitHub</a> ·{" "}
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        </p>
      </div>
    </footer>
  );
}
