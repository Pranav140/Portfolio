import { about } from "@/content/about";
import { contact } from "@/content/contact";

/**
 * JSON-LD Person schema for Pranav Garg.
 * Injected in layout.tsx via <script type="application/ld+json">.
 */
export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: about.name,
    jobTitle: about.title,
    description: about.intro[0],
    email: `mailto:${contact.email}`,
    url: contact.github,
    sameAs: [
      contact.github,
      contact.linkedin,
    ],
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Indian Institute of Information Technology, Una",
    },
    knowsAbout: [
      "React", "Node.js", "TypeScript", "Express",
      "PostgreSQL", "MongoDB", "Redis", "Prisma",
      "System Design", "REST APIs",
    ],
  };
}
