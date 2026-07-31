import { useEffect } from "react";

const SUFFIX = "Tan Chuen Keat";

/**
 * Syncs the document title with the active route.
 *
 * This is a genuine external-system synchronisation, which is what effects are
 * for — screen readers announce the document title on navigation, and a SPA
 * that never updates it leaves every page announced identically.
 */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title === SUFFIX ? title : `${title} — ${SUFFIX}`;
  }, [title]);
}
