export interface Program {
  name: string;
  level: "Foundation" | "Intermediate" | "Advanced" | "Professional";
  duration: string;
  delivery: string;
  description: string;
  skills: string[];
}

export interface School {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  programs: Program[];
}

export const POSITIONING =
  "SCHOLARS UNIVERSITY is a global technology education institution and software studio dedicated to developing practical skills in artificial intelligence, software engineering, web and app development, robotics, data, and digital innovation.";

export const FOUNDER = "Engineer Adediwura Adewale";
export const CONTACT_PHONE = "+1 332 777 3936";
export const CONTACT_PHONE_RAW = "+13327773936";
export const WHATSAPP_URL = "https://wa.me/13327773936";
export const CONTACT_EMAIL = "kscholar796@gmail.com";

export const schools: School[] = [
  {
    slug: "artificial-intelligence",
    name: "School of Artificial Intelligence",
    tagline: "Machine learning, applied AI and intelligent agents.",
    description:
      "Learn how modern AI systems are designed, trained, evaluated and deployed responsibly into real products.",
    programs: [
      {
        name: "AI Foundations",
        level: "Foundation",
        duration: "6–10 weeks",
        delivery: "Online, self-paced with mentorship",
        description:
          "Core concepts behind machine learning, data preparation, model evaluation and practical AI tooling.",
        skills: ["Python for AI", "Data preparation", "Model evaluation", "Prompt engineering"],
      },
      {
        name: "Applied Machine Learning",
        level: "Intermediate",
        duration: "10–16 weeks",
        delivery: "Online, project-based cohorts",
        description:
          "Build supervised and unsupervised models end to end, from dataset to deployed inference endpoint.",
        skills: ["scikit-learn", "Feature engineering", "Model deployment", "Experiment tracking"],
      },
      {
        name: "AI Agents & LLM Engineering",
        level: "Advanced",
        duration: "12–18 weeks",
        delivery: "Online, studio-linked projects",
        description:
          "Design retrieval-augmented and tool-using agents, with evaluation, guardrails and cost control.",
        skills: ["LLM APIs", "RAG pipelines", "Tool calling", "Evaluation & safety"],
      },
    ],
  },
  {
    slug: "software-engineering",
    name: "School of Software Engineering",
    tagline: "Engineering rigour, from first program to production systems.",
    description:
      "Programming fundamentals, computer science thinking, testing, architecture and professional workflow.",
    programs: [
      {
        name: "Programming Foundations",
        level: "Foundation",
        duration: "8–12 weeks",
        delivery: "Online, self-paced with mentorship",
        description: "Problem solving with Python, data structures and clean, testable code.",
        skills: ["Python", "Data structures", "Debugging", "Version control"],
      },
      {
        name: "Backend Engineering",
        level: "Intermediate",
        duration: "12–16 weeks",
        delivery: "Online, project-based cohorts",
        description: "APIs, databases, authentication, caching and deployment pipelines.",
        skills: ["REST APIs", "SQL", "Auth & security", "CI/CD"],
      },
      {
        name: "Software Architecture & Quality",
        level: "Advanced",
        duration: "10–14 weeks",
        delivery: "Online, mentor-reviewed",
        description: "System design, testing strategy, performance and maintainable architecture.",
        skills: ["System design", "Automated testing", "Performance", "Code review"],
      },
    ],
  },
  {
    slug: "web-product",
    name: "School of Web & Product",
    tagline: "Modern web interfaces and product thinking.",
    description:
      "Design and build fast, accessible web products with contemporary frameworks and product discipline.",
    programs: [
      {
        name: "Web Development Foundations",
        level: "Foundation",
        duration: "6–10 weeks",
        delivery: "Online, self-paced with mentorship",
        description: "HTML, CSS, JavaScript and responsive layout fundamentals.",
        skills: ["HTML & CSS", "JavaScript", "Responsive design", "Accessibility"],
      },
      {
        name: "Frontend Engineering with React",
        level: "Intermediate",
        duration: "10–14 weeks",
        delivery: "Online, project-based cohorts",
        description: "Component architecture, state management, typed code and performance.",
        skills: ["React", "TypeScript", "State management", "Testing"],
      },
      {
        name: "Product & UX for Engineers",
        level: "Professional",
        duration: "6–8 weeks",
        delivery: "Online, workshop format",
        description: "Turn requirements into scoped, usable products with measurable outcomes.",
        skills: ["Discovery", "Wireframing", "Design systems", "Metrics"],
      },
    ],
  },
  {
    slug: "mobile-app-development",
    name: "School of Mobile & App Development",
    tagline: "Ship applications people carry with them.",
    description:
      "Cross-platform and native-minded mobile development, from interface to store-ready release.",
    programs: [
      {
        name: "Mobile App Foundations",
        level: "Foundation",
        duration: "6–10 weeks",
        delivery: "Online, self-paced with mentorship",
        description: "Mobile UI patterns, navigation and app lifecycle basics.",
        skills: ["Mobile UI", "Navigation", "State", "Device APIs"],
      },
      {
        name: "Cross-Platform App Engineering",
        level: "Intermediate",
        duration: "10–16 weeks",
        delivery: "Online, project-based cohorts",
        description: "Build and release a complete app with offline support and backend integration.",
        skills: ["React Native", "Offline data", "Push notifications", "Release workflow"],
      },
    ],
  },
  {
    slug: "robotics",
    name: "School of Robotics & Intelligent Systems",
    tagline: "Where software meets the physical world.",
    description:
      "Embedded programming, sensors, control logic and prototyping intelligent machines.",
    programs: [
      {
        name: "Robotics Foundations",
        level: "Foundation",
        duration: "8–12 weeks",
        delivery: "Online with hardware project guidance",
        description: "Microcontrollers, sensors, actuators and simple control loops.",
        skills: ["Embedded C/Python", "Sensors", "Actuators", "Circuit basics"],
      },
      {
        name: "Intelligent Systems & Automation",
        level: "Advanced",
        duration: "12–16 weeks",
        delivery: "Online, prototype-based",
        description: "Combine perception, control and AI models in robotic prototypes.",
        skills: ["Computer vision", "Control systems", "Simulation", "Prototyping"],
      },
    ],
  },
  {
    slug: "data-cybersecurity",
    name: "School of Data & Cybersecurity",
    tagline: "Turn data into decisions — and defend the systems that hold it.",
    description:
      "Analytics, data engineering and defensive security practice for modern organisations.",
    programs: [
      {
        name: "Data Analysis Foundations",
        level: "Foundation",
        duration: "6–10 weeks",
        delivery: "Online, self-paced with mentorship",
        description: "Spreadsheets to SQL and Python analysis, with clear visual reporting.",
        skills: ["SQL", "Pandas", "Visualisation", "Reporting"],
      },
      {
        name: "Data Engineering",
        level: "Intermediate",
        duration: "10–14 weeks",
        delivery: "Online, project-based cohorts",
        description: "Pipelines, warehousing and reliable transformations at scale.",
        skills: ["ETL/ELT", "Warehousing", "Orchestration", "Data quality"],
      },
      {
        name: "Cybersecurity Essentials",
        level: "Intermediate",
        duration: "8–12 weeks",
        delivery: "Online, lab-based",
        description: "Threat models, secure coding, access control and incident response basics.",
        skills: ["Secure coding", "Access control", "Threat modelling", "Incident response"],
      },
    ],
  },
  {
    slug: "digital-business",
    name: "School of Digital Business & Innovation",
    tagline: "Technology fluency for founders, managers and teams.",
    description:
      "Apply digital tools, automation and AI to real business operations and growth.",
    programs: [
      {
        name: "Digital Business Foundations",
        level: "Foundation",
        duration: "4–8 weeks",
        delivery: "Online, self-paced",
        description: "Digital operations, tooling and how software creates business value.",
        skills: ["Digital operations", "Tooling", "Process mapping", "Analytics basics"],
      },
      {
        name: "AI & Automation for Business",
        level: "Professional",
        duration: "6–10 weeks",
        delivery: "Online, workshop format",
        description: "Automate workflows and apply AI responsibly across business functions.",
        skills: ["Workflow automation", "AI adoption", "Data governance", "ROI analysis"],
      },
    ],
  },
];
