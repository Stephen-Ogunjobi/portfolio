export type Project = {
  title: string;
  subtitle: string;
  /** One string per paragraph. */
  description: string[];
  /** Browser-window capture, shown on featured cards only. */
  image?: string;
  /** Small icon for grid cards; falls back to a monogram. */
  logo?: string;
  technologies: string[];
  liveUrl: string;
  /** Extra live links shown after "Live Demo" (e.g. an admin dashboard). */
  extraLinks?: { label: string; url: string }[];
  githubUrl?: string;
  featured?: boolean;
  /** Let the window run off the card's edge less, so more of the capture shows. */
  shortBleed?: boolean;
};

export const projects: Project[] = [
  {
    title: "Avant One",
    subtitle:
      "Multi-Tenant B2B SaaS: Background Checks & Risk, HR, Hiring, CRM, Support and Training",
    description: [
      "One secure platform where organizations manage their people, customers and risk, with each company's data kept fully isolated. Used by 340+ organizations, including tier-1 banks, with AI-powered triage handling 430k+ support cases across 15 channels.",
    ],
    image: "/projects/avantone.webp",
    technologies: [
      "TypeScript",
      "PostgreSQL",
      "Row-Level Security",
      "Serverless Functions",
      "Gemini AI",
      "Paystack",
      "Flutterwave",
      "Zoho Sign",
      "Playwright",
    ],
    liveUrl: "https://avantone.io",
    featured: true,
    shortBleed: true,
  },
  {
    title: "Playridot",
    subtitle: "Africa's Talent Discovery Platform",
    description: [
      "Marketplace connecting African athletes with scouts worldwide. Athletes upload video highlights, verified scouts discover talent by sport and region and chat directly, and AI turns match footage into scouting reports.",
    ],
    image: "/projects/playridot.webp",
    technologies: [
      "React",
      "TypeScript",
      "Supabase",
      "Edge Functions",
      "Vercel",
      "Bunny Stream",
      "Capacitor",
      "Multimodal AI",
    ],
    liveUrl: "https://playridot.com",
    featured: true,
  },
  {
    title: "OnadaPrep",
    subtitle: "Real-Time EdTech & Tutoring Infrastructure Platform",
    description: [
      "SaaS platform that supports real-time 1-on-1 and group tutoring sessions, redis backed distributed webscoket notifications, recurring subscription billing, and RBAC across students, tutors, contributors and administrators.",
    ],
    image: "/projects/onadaprep.webp",
    technologies: [
      "NestJs",
      "PostgresSQL",
      "Redis",
      "BullMQ",
      "Socket.IO",
      "Next.js",
      "AWS",
      "LiveKit",
      "Docker",
      "OpenAI API",
      "Paystack",
    ],
    liveUrl: "https://onadaprep.com",
    featured: true,
  },
  {
    title: "Resume-Rankr",
    subtitle: "AI-Powered Job Search Platform with Real-Time Interview Intelligence",
    description: [
      "Resume analysis, interactive resume builder, HeyGen avatar mock interviews, and a Chrome extension that transcribes live interviews  all in one SaaS platform.",
    ],
    image: "/projects/resumerankr.webp",
    technologies: [
      "Next.js",
      "TypeScript",
      "Supabase",
      "OpenAI API",
      "WebSockets",
      "Stripe",
      "Web Speech API",
      "Upstash Redis",
      "Framer Motion",
    ],
    liveUrl: "https://resume-rankr.com/",
    featured: true,
  },
  {
    title: "ExamPrep",
    subtitle: "Exam and Study Management System",
    description: [
      "EdTech SaaS with 15,000+ questions across multiple subjects, AI-powered explanations that adapt to each student's mistake pattern, and a CBT simulation platform with real-time timing. Currently serving 2,000+ active students.",
    ],
    logo: "/projects/logos/examprep.png",
    technologies: ["React", "Next", "Typescript", "Supabase", "Tailwind CSS", "AI-Chatbot"],
    liveUrl: "https://aiprep.ng/",
  },
  {
    title: "Matchlance",
    subtitle: "Matching freelancers with clients",
    description: [
      "A two sided marketplace connecting freelancers with clients through smart job matching, proposals, and real-time messaging. Built with secure authentication, MongoDB with optimized indexing for fast job searches, Redis caching to reduce database load, and WebSocket-powered instant messaging",
    ],
    logo: "/projects/logos/matchlance.svg",
    technologies: ["NodeJs", "Express", "MongoDb", "Redis", "WebSocket", "React"],
    liveUrl: "https://matchlance-frontend-d1rx.vercel.app",
    githubUrl: "https://github.com/Stephen-Ogunjobi/matchlance-backend.git",
  },
  {
    title: "Spree",
    subtitle: "Income tracker and manager",
    description: [
      "Fintech mobile app enabling virtual account creation, real-time transaction tracking, and secure payment workflows. Built React Native screens for transaction monitoring and income management, with REST and GraphQL APIs handling virtual accounts and payment operations using ACID-compliant transactions and idempotency safeguards. The accompanying landing page, built with Vue.js and Nuxt.js, drives app downloads through SEO-optimized performance.",
    ],
    technologies: [
      "Node",
      "Express",
      "Postgres",
      "React Native",
      "Expo",
      "Vue.js",
      "Tailwind CSS",
      "Nuxt.js",
      "Vue-icons",
    ],
    liveUrl: "https://paywave.tech",
  },
  {
    // Store + admin dashboard merged into one card
    title: "GlowCart",
    subtitle: "E-commerce Skin care store",
    description: [
      "E-commerce web app for browsing and purchasing skin care products",
      "A comprehensive E-commerce admin dashboard, that allows store administrator to manage products, handle orders, manage users and content, view analytics and inventory.",
    ],
    logo: "/projects/logos/glowcart.png",
    technologies: [
      "Next.js",
      "TypeScript",
      "React",
      "Zustand",
      "React-hook-form",
      "Tailwind CSS",
      "Zod",
      "Supabase",
      "React-markdown",
      "Slugify",
    ],
    liveUrl: "https://glowcart-pi.vercel.app/",
    extraLinks: [
      { label: "Admin Dashboard", url: "https://glowcart-admin-x89n.vercel.app/admin/home" },
    ],
    githubUrl: "https://github.com/Stephen-Ogunjobi/GlowCart",
  },
  {
    title: "Plated",
    subtitle: "Recipe and Meals Finder",
    description: [
      "Users can filter meals by region or browse by category, search by name or ingredients and view  detailed cooking instructions with recipe list",
    ],
    technologies: [
      "React",
      "JavaScript",
      "React-Router",
      "React-Toolkit",
      "Thunks",
      "Tailwind CSS",
    ],
    liveUrl: "https://plated-two.vercel.app/",
    githubUrl: "https://github.com/Stephen-Ogunjobi/Plated",
  },
  {
    title: "TripMate",
    subtitle: "Travel Planner",
    description: [
      "A web app that allows users to plan their trips and get recommendations for activities, restaurants, and hotels",
    ],
    technologies: [
      "React",
      "JavaScript",
      "React-query",
      "React-router",
      "React-hook-form",
      "React-toastify",
      "Tailwind CSS",
    ],
    liveUrl: "https://tripmate-e24v.vercel.app/",
    githubUrl: "https://github.com/Stephen-Ogunjobi/TripMate",
  },
];
