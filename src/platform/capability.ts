/**
 * Capability probing.
 *
 * The WebGL2 probe must run BEFORE the dynamic import of the 3D chunk, so an
 * unsupported device never downloads the three.js runtime at all.
 */

export type WebGLSupport = "unknown" | "supported" | "unsupported";

export function detectWebGL2(): WebGLSupport {
  if (typeof document === "undefined") return "unknown";
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    return gl ? "supported" : "unsupported";
  } catch {
    return "unsupported";
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
