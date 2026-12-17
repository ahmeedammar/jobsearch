export default function manifest() {
  return { name: "Jobboard", short_name: "Jobs", start_url: "/dashboard", display: "standalone" as const,
    background_color: "#f5f7fc", theme_color: "#f5f7fc", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
