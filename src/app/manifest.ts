import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bairro Inteligente", short_name: "Bairro", start_url: "/participar", display: "standalone",
    background_color: "#0b2545", theme_color: "#0b2545",
    icons: [{ src: "/apple-icon", sizes: "180x180", type: "image/png" }],
  };
}