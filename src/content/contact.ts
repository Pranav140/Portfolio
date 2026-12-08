export interface ContactLink {
  label:   string;
  href:    string;
  display: string;
  icon:    string;
}

export const contactLinks: ContactLink[] = [
  {
    label:   "Email",
    href:    "mailto:gargpranav.work@gmail.com",
    display: "gargpranav.work@gmail.com",
    icon:    "✉",
  },
  {
    label:   "GitHub",
    href:    "https://github.com/Pranav140",
    display: "github.com/Pranav140",
    icon:    "⌥",
  },
  {
    label:   "LinkedIn",
    href:    "https://www.linkedin.com/in/pranav-garg-4729ab277/",
    display: "linkedin.com/in/pranav-garg-4729ab277",
    icon:    "◈",
  },
];

// kept for backward compat with terminal commandRegistry
export const contact = {
  email:    "gargpranav.work@gmail.com",
  github:   "https://github.com/Pranav140",
  linkedin: "https://www.linkedin.com/in/pranav-garg-4729ab277/",
};
