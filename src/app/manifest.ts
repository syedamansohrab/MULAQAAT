import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mulaqaat — Fewer matches. Real meetings.",
    short_name: "Mulaqaat",
    description: "Trust-first dating for young Indian professionals.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf7f2",
    theme_color: "#b85c38",
  };
}
