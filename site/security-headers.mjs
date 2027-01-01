// The response headers the site is served with. One place: the local server (scripts/serve-docs.mjs), the browser
// test, and deploy/nginx.conf all use this. Scripts may come from this site and from one exact file on cdnjs: allowing the
// whole of cdnjs would allow every library on it. A test fails if nginx.conf drifts from it.

import { P5_SRC } from "../src/sketch.js";

export const CSP = [
  "default-src 'none'",
  `script-src 'self' ${P5_SRC}`,
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "frame-src 'self'",
  "form-action 'none'",
].join("; ");

export const HEADERS = {
  "Content-Security-Policy": CSP,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  // Other sites may not open this one and keep hold of its window, or pull its files into their pages.
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "accelerometer=(self), gyroscope=(self), camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Strict-Transport-Security": "max-age=31536000",
};

// Sketch frames are embedded by this site, and reach no network.
export const FRAME_CSP = CSP.replace("font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; frame-ancestors 'none'", "connect-src 'none'; frame-ancestors 'self'");
export const FRAME_HEADERS = {
  ...HEADERS,
  "Content-Security-Policy": FRAME_CSP,
  "X-Frame-Options": "SAMEORIGIN",
  // A sandboxed frame has no origin of its own, so its own script counts as coming from another site.
  "Cross-Origin-Resource-Policy": "cross-origin",
  "Permissions-Policy": HEADERS["Permissions-Policy"].replaceAll("(self)", "*"),
};
