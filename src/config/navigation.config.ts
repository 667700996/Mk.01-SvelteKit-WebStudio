export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  title: string;
  links: NavLink[];
}

// The journal at /blog has no entries, so nothing here links to it. Once it has
// one, add it back: { label: "Journal", href: "/blog" }.

/** The destinations that matter. Everything else lives in the footer. */
export const primaryNav: NavLink[] = [
  { label: "Work", href: "/work", description: "The three Mk projects" },
  { label: "Labs", href: "/labs", description: "Live experiments" },
  { label: "About", href: "/about", description: "Profile and principles" },
  { label: "Contact", href: "/contact", description: "Write to Hwan" },
];

export const footerNav: NavGroup[] = [
  {
    title: "Index",
    links: [
      { label: "Home", href: "/" },
      { label: "Work", href: "/work" },
      { label: "Labs", href: "/labs" },
    ],
  },
  {
    title: "Site",
    links: [
      { label: "About", href: "/about" },
      { label: "Colophon", href: "/colophon" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "GitHub", href: "https://github.com/667700996" },
    ],
  },
];

/** Pages surfaced in the command palette alongside projects, labs and posts. */
export const paletteNav: NavLink[] = [
  { label: "Home", href: "/", description: "Digital matter, engineered." },
  ...primaryNav,
  { label: "Relay", href: "/labs/relay", description: "One word through six engines" },
  { label: "Pieces", href: "/labs/pieces", description: "Posters that hold only the cause" },
  { label: "Colophon", href: "/colophon", description: "How this site is built, measured live" },
  { label: "Privacy", href: "/privacy", description: "What this site keeps, and where" },
];
