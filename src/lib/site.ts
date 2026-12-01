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

export const navLinks = [
  { name: "Home", sectionId: "home" },
  { name: "About", sectionId: "about" },
  { name: "Projects", sectionId: "projects" },
  { name: "Contact", sectionId: "contact" },
];
