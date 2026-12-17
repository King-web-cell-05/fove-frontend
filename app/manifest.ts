import type { MetadataRoute } from "next";

type Manifest = MetadataRoute.Manifest & {
  /** Asks the device to open this website's links in the installed app */
  handle_links: "preferred";
};

// What phones and computers read when someone installs FOVE
export default function manifest(): Manifest {
  return {
    id: "/",
    name: "FOVE Road Sense",
    short_name: "FOVE",
    description:
      "Live road hazards, weather and trip planning for Nigeria. Report hazards with a photo and location.",
    lang: "en",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#f7f9f6",
    theme_color: "#f7f9f6",
    categories: ["navigation", "travel", "utilities"],
    handle_links: "preferred",
    // A link opens in the app window that is already open, not in a second one
    launch_handler: { client_mode: "navigate-existing" },
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Open the map", short_name: "Map", url: "/map" },
      { name: "Report a hazard", short_name: "Report", url: "/reports/new" },
    ],
  };
}
