import { FaGithub, FaEnvelope, FaTiktok } from "react-icons/fa";

export const socials = {
  github: {
    name: "GitHub",
    analyticsMethod: "github" as const,
    icon: FaGithub,
    url: "https://github.com/stephen-ogunjobi",
  },
  email: {
    name: "Email",
    analyticsMethod: "email" as const,
    icon: FaEnvelope,
    url: "mailto:stephenogunjobi400@gmail.com",
  },
  tiktok: {
    name: "TikTok",
    analyticsMethod: "tiktok" as const,
    icon: FaTiktok,
    url: "https://tiktok.com/@stephen_successful",
  },
};

/** Section links scroll within the homepage; `to` without a hash is a separate page. */
export type NavLink = { name: string; to: string; sectionId?: string };

export const navLinks: NavLink[] = [
  { name: "Home", to: "/#home", sectionId: "home" },
  { name: "About", to: "/#about", sectionId: "about" },
  { name: "Projects", to: "/#projects", sectionId: "projects" },
  { name: "Services", to: "/services" },
  { name: "Articles", to: "/articles" },
  { name: "Contact", to: "/#contact", sectionId: "contact" },
];
