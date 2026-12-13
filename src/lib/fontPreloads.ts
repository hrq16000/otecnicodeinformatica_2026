// Keep both fonts discoverable in SSR to avoid late layout changes.
export const fontPreloads = [
  {
    rel: "preload",
    as: "font",
    type: "font/woff2",
    href: "/fonts/figtree-var.woff2",
    crossOrigin: "anonymous",
  },
  {
    rel: "preload",
    as: "font",
    type: "font/woff2",
    href: "/fonts/outfit-var.woff2",
    crossOrigin: "anonymous",
  },
] as const;
