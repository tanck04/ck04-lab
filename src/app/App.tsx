import { Outlet } from "react-router";
import { SiteHeader } from "../ui/shell/SiteHeader";
import { SiteFooter } from "../ui/shell/SiteFooter";

export default function App() {
  return (
    <div className="ck-layout">
      <a className="ck-skip-link" href="#main">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main" className="ck-main" tabIndex={-1}>
        <div className="ck-container">
          <Outlet />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
