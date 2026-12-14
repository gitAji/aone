import PitchClient from "./PitchClient";

// Internal-only showcase: not linked in nav, not in sitemap.js, and marked
// noindex/nofollow here as a second layer so it never surfaces in search.
export const metadata = {
  title: "Project Showcase | Aone",
  description: "Internal project showcase for client pitches.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function Page() {
  return <PitchClient />;
}
