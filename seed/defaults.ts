import type { SiteData } from "@/lib/types";

// ─── Default site content — seeded from the original Ayesha portfolio ───

export const DEFAULT_ADMIN_THEME = {
  accent: "#7c5cff",
  accentDark: "#6244e0",
  preset: "Violet",
};

// Upgrade the original copy only when the saved text is still unchanged.
const originalAboutParagraphs = [
      "I'm a passionate **MERN Stack Developer** from Gujranwala, Pakistan. I've built production backends for multiple live platforms — an AI health platform (Luna), a custom QR button e-commerce app (CAB), and the Petronas Malaysia Bid Round (MBR 2026) platform.",
      "My work covers the full backend lifecycle: REST APIs, JWT authentication, Stripe payments, email systems, Cloudinary media handling, and AI integrations with **Terra** and **ElevenLabs**.",
];

const previousAboutParagraphs = [
      "I build web applications for e-commerce and digital health. Based in Gujranwala, Pakistan, I work with **React and Next.js** on the frontend and **Node.js, Express and MongoDB** on the backend.",
      "For **Luna**, I connected wearable health data through Terra and integrated ElevenLabs for voice conversations. For **Create A Button**, I built backend services for custom QR button designs and Stripe checkout.",
];

const extendedAboutParagraphs = [
      "I’m a full stack developer based in Gujranwala, Pakistan. I hold a **BS in Computer Science (BSCS)** from the University of the Punjab. I started in frontend development, building responsive interfaces, and moved into backend development to work on the APIs and databases behind them.",
      "I use **React and Next.js** for interfaces and **Node.js, Express and MongoDB** for backend services. My experience includes designing REST APIs, implementing authentication and integrating third-party services for payments, email and media storage.",
      "I’ve also built **AI chatbots and voice calling agents**. I connect them to application data through APIs so they can respond to users in both text and voice conversations.",
];

const conciseAboutParagraphs = [
      "I hold a **BS in Computer Science (BSCS)** from the University of the Punjab. I’ve built responsive interfaces with React and Next.js and developed REST APIs with Node.js, Express and MongoDB.",
      "I build **AI chatbots and voice calling agents** and integrate third-party APIs for payments, email and media storage.",
];

const availabilityAboutParagraphs = [
      "I’m a full stack developer with a **BS in Computer Science (BSCS)** from the University of the Punjab. I build responsive interfaces with React and Next.js, develop REST APIs with Node.js, Express and MongoDB, and integrate third-party services for payments and email.",
      "I’ve also built **AI chatbots and voice calling agents**. I’m **actively looking for a full stack or backend developer role** where I can work on web applications and AI integrations.",
];

const degreeAboutParagraphs = [
      "I earned my **BS in Computer Science (BSCS)** from the University of the Punjab. As a full stack developer, I build responsive interfaces with React and Next.js and develop REST APIs with Node.js, Express and MongoDB.",
      "I’ve developed **AI chatbots and voice calling agents** and integrated third-party APIs for payments, email and media storage. I’m **actively seeking a full stack or backend development role**.",
];

const webAboutParagraphs = [
      "I specialize in building web applications that connect intuitive interfaces with reliable backend services. I hold a **BS in Computer Science (BSCS)** from the University of the Punjab and work with React, Next.js, Node.js, Express and MongoDB.",
      "I’ve developed **AI chatbots and voice calling agents** and integrated third-party APIs for payments, email and media storage. I’m **actively seeking a full stack or backend development role**.",
];

export function refreshAbout(about: typeof DEFAULT_SITE.about) {
  const paragraphs = JSON.stringify(about?.paragraphs);
  const original = about?.heading === "My Journey" && paragraphs === JSON.stringify(originalAboutParagraphs);
  const previous = about?.heading === "Full Stack Developer" && [previousAboutParagraphs, extendedAboutParagraphs, conciseAboutParagraphs, availabilityAboutParagraphs, webAboutParagraphs, degreeAboutParagraphs].some(copy => paragraphs === JSON.stringify(copy));
  if (!original && !previous) return about;
  return { ...about, heading: DEFAULT_SITE.about.heading, paragraphs: [...DEFAULT_SITE.about.paragraphs] };
}

export const DEFAULT_SITE: SiteData = {
  seo: {
    title: "Ayesha — MERN Stack Developer",
    description: "MERN Stack Developer portfolio — scalable APIs, AI-powered platforms & e-commerce systems.",
  },
  theme: {
    acc: "#4d9fff",
    accD: "#3682e8",
    bg: "#07111f",
    bg2: "#0d1b2d",
    card: "#11243a",
    card2: "#172f49",
    txt: "#eef4fb",
    mut: "#9fb2c8",
    fontHeading: "Sora",
    fontBody: "Inter",
    cursor: false,
    animations: true,
  },
  navbar: {
    logoText: "Ayesha",
    logoSuffix: ".dev",
    links: [
      { label: "Home", href: "#home" },
      { label: "Projects", href: "#projects" },
      { label: "Skills", href: "#skills" },
      { label: "About", href: "#about" },
      { label: "Contact", href: "#contact" },
    ],
    ctaLabel: "Hire Me",
    ctaHref: "#contact",
    showCta: true,
  },
  hero: {
    badge: "Available for Work",
    greeting: "Hi, I'm",
    name: "Ayesha",
    roles: [
      "MERN Stack Developer",
      "Node.js & NestJS Developer",
      "AI Integration Specialist",
      "REST API & Payment Systems Developer",
    ],
    description:
      "Motivated **MERN Stack Developer** building scalable APIs, AI-powered platforms & e-commerce systems.",
    buttons: [
      { label: "View Projects", href: "#projects", icon: "fa-solid fa-rocket", variant: "primary" },
      { label: "Download CV", href: "@cv", icon: "fa-solid fa-download", variant: "outline" },
    ],
    stats: [
      { value: "4+", label: "Live Platforms" },
      { value: "15+", label: "Technologies" },
      { value: "9", label: "Projects" },
    ],
    photoUrl: "https://res.cloudinary.com/erspxhnu/image/upload/v1790231640/WhatsApp_Image_2026-09-18_at_11.47.35_PM.jpg",
    photoTitle: "MERN Stack Developer",
    photoSubtitle: "Building scalable APIs & AI platforms",
    chips: [
      {
        icon: "fa-brands fa-node-js", label: "Node.js",
        alts: [
          { icon: "fa-solid fa-server", label: "Express.js" },
          { icon: "fa-solid fa-cube", label: "NestJS" },
          { icon: "fa-solid fa-key", label: "JWT Auth" },
        ],
      },
      {
        icon: "fa-solid fa-leaf", label: "MongoDB",
        alts: [
          { icon: "fa-solid fa-database", label: "MySQL" },
          { icon: "fa-solid fa-database", label: "PostgreSQL" },
          { icon: "fa-solid fa-cloud", label: "Cloudinary" },
        ],
      },
      {
        icon: "fa-solid fa-robot", label: "AI Voice Agents",
        alts: [
          { icon: "fa-solid fa-microphone-lines", label: "ElevenLabs" },
          { icon: "fa-solid fa-heart-pulse", label: "Terra API" },
          { icon: "fa-brands fa-stripe-s", label: "Stripe" },
        ],
      },
    ],
  },
  projectsHead: {
    label: "My Work",
    title: "My",
    titleHighlight: "Projects",
    description: "",
  },
  skillsHead: {
    label: "What I Work With",
    title: "Technical",
    titleHighlight: "Skills",
    description: "",
  },
  about: {
    label: "Who I Am",
    title: "About",
    titleHighlight: "Me",
    description: "",
    heading: "Full Stack Developer",
    headingIcon: "fa-solid fa-user-gear",
    paragraphs: [
      "I graduated from the University of the Punjab with a **Bachelor of Science in Computer Science**. I build web applications with React and Next.js and design REST APIs using Node.js, Express and MongoDB.",
      "I’ve developed **AI chatbots and voice calling agents** and integrated third-party APIs for payments, email and media storage. I’m **actively seeking a full stack or backend development role**.",
    ],
  },
  contact: {
    whatsappNumber: "03324681079",
    label: "Get In Touch",
    title: "Contact",
    titleHighlight: "Me",
    description: "",
    items: [
      { icon: "fa-solid fa-envelope", label: "Email", value: "ms.ayshrajpoot@gmail.com", href: "mailto:ms.ayshrajpoot@gmail.com" },
      { icon: "fa-brands fa-linkedin-in", label: "LinkedIn", value: "ayesha-arfan", href: "https://www.linkedin.com/in/ayesha-arfan-028764397" },
      { icon: "fa-solid fa-phone", label: "Phone", value: "0302 4875760", href: "tel:03024875760" },
      { icon: "fa-solid fa-location-dot", label: "Location", value: "Gujranwala, Pakistan", href: "" },
    ],
    ctaTitle: "Let's Build Something Amazing Together",
    ctaText: "Available for backend development roles and freelance projects. I'll respond within 24 hours.",
    buttons: [
      { label: "Say Hello", href: "mailto:ms.ayshrajpoot@gmail.com", icon: "fa-solid fa-paper-plane", variant: "primary" },
      { label: "Download CV", href: "@cv", icon: "fa-solid fa-download", variant: "outline" },
    ],
  },
  footer: {
    socials: [
      { icon: "fa-brands fa-linkedin-in", href: "https://www.linkedin.com/in/ayesha-arfan-028764397" },
      { icon: "fa-solid fa-envelope", href: "mailto:ms.ayshrajpoot@gmail.com" },
    ],
    text: "© {year} Ayesha — MERN Stack Developer. All rights reserved.",
  },
};

const CLOUD = "https://res.cloudinary.com/erspxhnu/image/upload";

// ─── Seed projects (order matters — drives alternating layout) ───

const LUNA_MOBILE_TAGS = [
  { icon: "fa-brands fa-node-js", label: "Node.js" },
  { icon: "fa-solid fa-server", label: "Express.js" },
  { icon: "fa-solid fa-leaf", label: "MongoDB" },
  { icon: "fa-solid fa-plug", label: "REST API" },
  { icon: "fa-solid fa-database", label: "Redis" },
  { icon: "fa-solid fa-clock", label: "Cron Jobs" },
  { icon: "fa-brands fa-stripe-s", label: "Stripe" },
  { icon: "fa-solid fa-cloud", label: "Cloudinary" },
  { icon: "fa-solid fa-envelope", label: "Email" },
  { icon: "fa-solid fa-microphone-lines", label: "ElevenLabs" },
  { icon: "fa-solid fa-heart-pulse", label: "Terra API" },
  { icon: "fa-solid fa-robot", label: "AI Chatbot" },
  { icon: "fa-solid fa-headset", label: "AI Calling Agents" },
];

export function projectTags(title: string, tags: typeof LUNA_MOBILE_TAGS) {
  // The existing mobile app was saved as "Luna Moble Application" without tags.
  return !tags.length && /^Luna[\s—–-]+Mobi?le App(?:lication)?$/i.test(title.trim())
    ? LUNA_MOBILE_TAGS : tags;
}

export const DEFAULT_PROJECTS = [
  {
    divider: "Petronas — Malaysia Bid Round (MBR 2026)",
    badge: "Featured Project",
    badgeIcon: "fa-solid fa-fire",
    icon: "fa-solid fa-fire",
    title: "Petronas — Malaysia Bid Round (MBR 2026)",
    subtitle: "",
    description:
      "**PETRONAS MBR 2026** bidding platform with interactive maps and live APIs.",
    links: [
      { label: "Visit Live Website", href: "https://malaysiabidround.com/", icon: "fa-solid fa-arrow-up-right-from-square" },
    ],
    tags: [
      { icon: "fa-brands fa-node-js", label: "Node.js" },
      { icon: "fa-solid fa-server", label: "Express" },
      { icon: "fa-solid fa-leaf", label: "MongoDB" },
      { icon: "fa-solid fa-plug", label: "REST API" },
    ],
    images: [
      { url: `${CLOUD}/v1790231491/Screenshot_132.png`, caption: "Home — Interactive 3D Island Map" },
      { url: `${CLOUD}/v1790231494/Screenshot_137.png`, caption: "Opportunities — Exploration Blocks Map" },
      { url: `${CLOUD}/v1790231495/Screenshot_136.png`, caption: "PETRONAS myPROdata — AI Features" },
      { url: `${CLOUD}/v1790231499/Screenshot_134.png`, caption: "Media Gallery — Video Playlists" },
      { url: `${CLOUD}/v1790231502/Screenshot_135.png`, caption: "Contact — Exploration & DRO Teams" },
      { url: `${CLOUD}/v1790231491/Screenshot_133.png`, caption: "MBR 2026 — Sections Overview" },
    ],
  },
  {
    divider: "Create A Button — Official Website",
    badge: "Official Website",
    badgeIcon: "fa-solid fa-globe",
    icon: "fa-solid fa-globe",
    title: "CAB — Marketing Website",
    subtitle: "",
    description:
      "Marketing site for custom buttons and trade show giveaways.",
    links: [
      { label: "Visit Official Website", href: "https://createabutton.com/", icon: "fa-solid fa-globe" },
    ],
    tags: [
      { icon: "fa-solid fa-globe", label: "Responsive UI" },
      { icon: "fa-solid fa-bullhorn", label: "Marketing" },
      { icon: "fa-solid fa-cart-shopping", label: "E-Commerce" },
    ],
    images: [
      { url: `${CLOUD}/v1790231367/Screenshot_140.png`, caption: "Official Website — Home Page" },
      { url: `${CLOUD}/v1790231367/Screenshot_141.png`, caption: "Official Website — Design & Order Showcase" },
      { url: `${CLOUD}/v1790231368/Screenshot_142.png`, caption: "Official Website — Product Features" },
      { url: `${CLOUD}/v1790231368/Screenshot_143.png`, caption: "Official Website — How It Works" },
    ],
  },
  {
    divider: "Create A Button — User Panel · Design Studio",
    badge: "User Panel · Design Studio",
    badgeIcon: "fa-solid fa-palette",
    icon: "fa-solid fa-palette",
    title: "CAB — Interactive Design Studio",
    subtitle: "",
    description:
      "Design custom QR buttons with live preview and checkout.",
    links: [
      { label: "Live Design Studio", href: "https://app.createabutton.com/", icon: "fa-solid fa-palette" },
    ],
    tags: [
      { icon: "fa-brands fa-node-js", label: "Node.js" },
      { icon: "fa-solid fa-cloud", label: "Cloudinary" },
      { icon: "fa-brands fa-stripe-s", label: "Stripe" },
      { icon: "fa-solid fa-qrcode", label: "QR Engine" },
    ],
    images: [
      { url: `${CLOUD}/v1790230715/Screenshot_129.png`, caption: "User Panel — QR Button Design Studio" },
      { url: `${CLOUD}/v1790230714/Screenshot_130.png`, caption: "User Panel — Templates & Elements" },
      { url: `${CLOUD}/v1790230714/Screenshot_131.png`, caption: "User Panel — Live Design Editor" },
      { url: `${CLOUD}/v1790231036/Screenshot_139.png`, caption: "User Panel — Preview & Order Flow" },
    ],
  },
  {
    divider: "Create A Button — Admin Dashboard",
    badge: "Admin Panel",
    badgeIcon: "fa-solid fa-gauge-high",
    icon: "fa-solid fa-gauge-high",
    title: "CAB — Admin Dashboard",
    subtitle: "",
    description:
      "Admin dashboard for orders, leads, templates and analytics.",
    links: [
      { label: "Live Admin Panel", href: "https://admin.createabutton.com/en/dashboard", icon: "fa-solid fa-gauge-high" },
    ],
    tags: [
      { icon: "fa-brands fa-node-js", label: "Node.js" },
      { icon: "fa-solid fa-leaf", label: "MongoDB" },
      { icon: "fa-solid fa-key", label: "JWT Auth" },
      { icon: "fa-solid fa-chart-line", label: "Analytics" },
    ],
    images: [
      { url: `${CLOUD}/v1790230713/Screenshot_126.png`, caption: "Admin Panel — Dashboard Analytics" },
      { url: `${CLOUD}/v1790230713/Screenshot_127.png`, caption: "Admin Panel — Leads & Orders" },
      { url: `${CLOUD}/v1790230713/Screenshot_128.png`, caption: "Admin Panel — Templates & Categories" },
    ],
  },
  {
    divider: "Luna — Admin Panel",
    badge: "Admin Panel",
    badgeIcon: "fa-solid fa-gauge-high",
    icon: "fa-solid fa-gauge-high",
    title: "Luna — Admin Dashboard",
    subtitle: "",
    description:
      "Dashboard for health data, devices and voice AI sessions.",
    links: [],
    tags: [
      { icon: "fa-brands fa-node-js", label: "Node.js" },
      { icon: "fa-solid fa-leaf", label: "MongoDB" },
      { icon: "fa-solid fa-key", label: "JWT Auth" },
      { icon: "fa-solid fa-chart-line", label: "Analytics" },
    ],
    images: [],
  },
  {
    divider: "Luna — Mobile Application",
    badge: "Mobile Application",
    badgeIcon: "fa-solid fa-mobile-screen-button",
    icon: "fa-solid fa-mobile-screen-button",
    title: "Luna — Mobile Application",
    subtitle: "",
    description:
      "Health tracking app with wearable data and voice AI chat.",
    links: [],
    tags: LUNA_MOBILE_TAGS,
    images: [],
  },
  {
    divider: "Zeolit — User Panel · Storefront",
    badge: "User Panel · Storefront",
    badgeIcon: "fa-solid fa-store",
    icon: "fa-solid fa-store",
    title: "Zeolit — User Panel · Storefront",
    subtitle: "",
    description:
      "Storefront with catalog, cart, Stripe checkout and orders.",
    links: [],
    tags: [
      { icon: "fa-brands fa-react", label: "Next.js" },
      { icon: "fa-brands fa-stripe-s", label: "Stripe" },
      { icon: "fa-solid fa-truck-fast", label: "Ingram Micro" },
    ],
    images: [],
  },
  {
    divider: "Zeolit — Admin Dashboard",
    badge: "Admin Panel",
    badgeIcon: "fa-solid fa-gauge-high",
    icon: "fa-solid fa-gauge-high",
    title: "Zeolit — Admin Dashboard",
    subtitle: "",
    description:
      "Admin panel for orders, inventory sync and analytics.",
    links: [],
    tags: [
      { icon: "fa-brands fa-node-js", label: "Node.js" },
      { icon: "fa-solid fa-truck-fast", label: "Ingram Micro" },
      { icon: "fa-brands fa-stripe-s", label: "Stripe" },
      { icon: "fa-solid fa-chart-line", label: "Analytics" },
    ],
    images: [],
  },
  {
    divider: "Gesture Control — AI Computer Vision",
    badge: "AI / Computer Vision",
    badgeIcon: "fa-solid fa-hand",
    icon: "fa-solid fa-hand",
    title: "Gesture Control",
    subtitle: "",
    description:
      "Real-time hand tracking to control volume with gestures.",
    links: [],
    tags: [
      { icon: "fa-brands fa-python", label: "Python" },
      { icon: "fa-solid fa-eye", label: "OpenCV" },
      { icon: "fa-solid fa-robot", label: "AI" },
    ],
    images: [
      { url: `${CLOUD}/v1791269404/gesture_2_volume_up.png`, caption: "Volume Up — Air Gesture Detection" },
      { url: `${CLOUD}/v1791269408/gesture_1_overview_1.png`, caption: "Gesture Control — Project Overview" },
      { url: `${CLOUD}/v1791269408/gesture_1_overview_1.png`, caption: "Real-Time Hand Tracking" },
    ],
  },
];

// ─── Seed skill categories ───

export const DEFAULT_SKILLS = [
  {
    "icon": "fa-solid fa-code",
    "title": "Frontend",
    "tags": [
      {
        "icon": "fa-brands fa-html5",
        "label": "HTML"
      },
      {
        "icon": "fa-brands fa-css3-alt",
        "label": "CSS"
      },
      {
        "icon": "fa-brands fa-js",
        "label": "JavaScript"
      },
      {
        "icon": "fa-brands fa-bootstrap",
        "label": "Bootstrap"
      },
      {
        "icon": "fa-solid fa-wind",
        "label": "Tailwind"
      },
      {
        "icon": "fa-brands fa-java",
        "label": "Java"
      }
    ]
  },
  {
    "icon": "fa-solid fa-server",
    "title": "Backend",
    "tags": [
      {
        "icon": "fa-brands fa-node-js",
        "label": "Node.js"
      },
      {
        "icon": "fa-solid fa-server",
        "label": "Express.js"
      },
      {
        "icon": "fa-solid fa-cube",
        "label": "NestJS"
      },
      {
        "icon": "fa-solid fa-plug",
        "label": "REST APIs"
      },
      {
        "icon": "fa-solid fa-key",
        "label": "JWT & Cookies"
      },
      {
        "icon": "fa-solid fa-envelope-open-text",
        "label": "Email Systems"
      },
      {
        "icon": "fa-solid fa-upload",
        "label": "File Uploads"
      },
      {
        "icon": "fa-solid fa-rotate",
        "label": "Inventory Sync"
      }
    ]
  },
  {
    "icon": "fa-solid fa-database",
    "title": "Databases",
    "tags": [
      {
        "icon": "fa-solid fa-leaf",
        "label": "MongoDB"
      },
      {
        "icon": "fa-solid fa-database",
        "label": "MySQL"
      },
      {
        "icon": "fa-solid fa-database",
        "label": "PostgreSQL"
      },
      {
        "icon": "fa-solid fa-database",
        "label": "Prisma"
      },
      {
        "icon": "fa-solid fa-fire",
        "label": "Firebase"
      }
    ]
  },
  {
    "icon": "fa-solid fa-robot",
    "title": "AI & Integrations",
    "tags": [
      {
        "icon": "fa-solid fa-microphone-lines",
        "label": "ElevenLabs"
      },
      {
        "icon": "fa-solid fa-heart-pulse",
        "label": "Terra API"
      },
      {
        "icon": "fa-solid fa-plug",
        "label": "Ingram Micro"
      },
      {
        "icon": "fa-solid fa-cloud",
        "label": "Cloudinary"
      }
    ]
  },
  {
    "icon": "fa-solid fa-credit-card",
    "title": "Payments & Shipping",
    "tags": [
      {
        "icon": "fa-brands fa-stripe-s",
        "label": "Stripe"
      },
      {
        "icon": "fa-solid fa-truck-fast",
        "label": "USPS API"
      }
    ]
  },
  {
    "title": "Version Control",
    "icon": "fa-brands fa-git-alt",
    "tags": [
      {
        "icon": "fa-brands fa-git-alt",
        "label": "Git"
      },
      {
        "icon": "fa-brands fa-github",
        "label": "GitHub"
      }
    ]
  }
];
