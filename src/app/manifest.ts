import type { MetadataRoute } from "next";

// Lets readers add Marrgin to their phone's home screen and open it like an app.
// There is deliberately no service worker: nothing is kept on the phone, so new pieces and
// site updates show straight away.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Marrgin",
    short_name: "Marrgin",
    description: "An independent publication observing Ghana through writing, reporting, fieldwork, and evidence.",
    lang: "en",
    // The feed rather than the front page, because it has the menu: an app window has no address bar
    start_url: "/home",
    scope: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#FFFFFF",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
