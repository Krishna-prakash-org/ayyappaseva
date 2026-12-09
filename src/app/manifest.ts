import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ayyappa Swamy Temple, Esukathageli | అయ్యప్ప స్వామి ఆలయం, ఇసుకతాగేలి",
    short_name: "Ayyappa Esukathageli",
    description:
      "Official devotional portal for Ayyappa Swamy Temple, Esukathageli, Venkatapuram, Andhra Pradesh.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF4E8",
    theme_color: "#4A0E17",
  };
}
