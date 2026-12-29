
// ─── Default CV content — seeded from Ayesha's uploaded CV (Aysh.CV.pdf) ───

export const DEFAULT_CV = {
  name: "AYESHA",
  role: "Full Stack Developer",
  photoUrl: "https://res.cloudinary.com/erspxhnu/image/upload/v1790231640/WhatsApp_Image_2026-09-18_at_11.47.35_PM.jpg",
  objective:
    "Computer Science graduate (BSCS) from the University of the Punjab with full stack development experience in e-commerce and digital health. Built responsive interfaces with React and Next.js, developed REST APIs with Node.js, Express and MongoDB, and integrated third-party services for payments, AI chatbots and voice calling agents.",
  contact: {
    email: "ms.ayshrajpoot@gmail.com",
    phone: "03024875760",
    location: "Hafizabad Road, Gujranwala",
    nationality: "Pakistani",
    religion: "Islam",
    gender: "Female",
    dob: "18-06-2004",
    maritalStatus: "Single",
  },
  education: [
    { institute: "Government Girls High School", degree: "Matric", year: "2017–2019", score: "959" },
    { institute: "Government Degree College, Gujranwala", degree: "ICS", year: "2019–2021", score: "932" },
    { institute: "University of the Punjab", degree: "BSCS", year: "2021–2025", score: "CGPA 3.24" },
  ],
  experience: [
    {
      company: "Growmify",
      period: "8 January 2025 – 12 September 2025",
      role: "Frontend Developer",
      description:
        "Gained hands-on frontend development experience — built project UIs using HTML, CSS, JavaScript, Bootstrap and Tailwind CSS.",
    },
    {
      company: "Growmify",
      period: "14 September 2025 – 31 December 2026",
      role: "Backend Developer",
      description:
        "Building MERN backends for multiple live projects including Luna (AI health platform), Petronas MBR-2026, CAB and UFund. Integrated Terra wearable API and ElevenLabs voice AI for chat & call features, implemented JWT authentication, authorization cookies, email notifications and Cloudinary media handling. Also worked on template-based email systems.",
    },
  ],
  projects: [
    {
      name: "Luna — AI Health Platform",
      description:
        "Developed MERN backend for an AI-based health platform with wearable, voice AI chatbot, call agent and notification integrations. Integrated Terra wearables and ElevenLabs voice AI into backend services.",
    },
    {
      name: "Zeolit — Dropshipping Platform",
      description:
        "Full-stack dropshipping e-commerce platform with Next.js, Node.js, Express and MongoDB — customer storefront, admin dashboard, authentication, product/category management, cart and Stripe checkout, Ingram Micro supplier integration, automated inventory/price synchronization, order & fulfilment management, commissions, email templates, search/filtering and dashboard analytics.",
    },
    {
      name: "Petronas — MBR-2K26",
      description:
        "Working on authentication, authorization, email integration and Cloudinary for files and images on the live PETRONAS Malaysia Bid Round platform.",
    },
    {
      name: "CAB — Create A Button",
      description:
        "Implemented Stripe payments with conditional flows (email alerts for high orders, Stripe visibility toggled by order value), added modules to the admin panel, integrated APIs and designed UI.",
    },
    {
      name: "UFund",
      description: "Working on email templates and RESTful APIs.",
    },
    {
      name: "Gesture Control",
      description:
        "AI-based gesture control — hand movements in the air to increase or decrease system volume using real-time computer vision.",
    },
    {
      name: "Swift Services (FYP)",
      description: "Final year project developed using Android Studio.",
    },
  ],
  skills: [
    "Node.js", "Express.js", "MongoDB", "MySQL / PostgreSQL", "NestJS",
    "ElevenLabs (Voice AI)", "AI Development (call / voice / chat)", "Terra Integration",
    "Git & Cloudinary", "Prompt Engineering", "Frontend (HTML, CSS, Bootstrap, Tailwind)",
    "OOP", "Java", "Data Structures", "Android Studio",
  ],
  achievements: [
    "Certificate of participation — Divisional Science Exhibition",
  ],
  languages: ["English", "Urdu", "Punjabi"],
  interests: ["Programming", "AI", "Surfing the Internet", "Book Reading", "Cricket"],
  activities: ["Enhancing my programming skills"],
};

export const LEGACY_OBJECTIVE = "Motivated MERN stack backend developer with hands-on experience in building AI-based health and multi-domain platforms like Luna, CAB, Petronas and UFund, seeking a role to contribute in scalable backend systems, API development, authentication, JWT cookies, integrations with third-party services like Terra and ElevenLabs, and cloud-based media handling using Cloudinary — while further enhancing skills in full-stack and AI-driven applications.";
