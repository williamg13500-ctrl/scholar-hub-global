/**
 * SCHOLARS UNIVERSITY — expanded academic model.
 *
 * Hierarchy: University -> School (faculty) -> Department -> Program
 *            -> Specialization -> Course -> Module -> Lesson.
 *
 * `src/data/academy.ts` remains the source of truth for the 39 fully written
 * courses that already have module/lesson breakdowns and drive /catalog.
 * This file adds the wider institutional catalog: departments, degree-style
 * programs, specializations and course listings, plus interdisciplinary
 * programs that deliberately cross school boundaries.
 *
 * Extending: add a Department object (or push courses/programs onto one).
 * Every page reads from these arrays, so nothing else needs editing.
 */

import type { Level } from "./academy";

export type { Level };

export interface UniCourse {
  code: string;
  title: string;
  level: Level;
  credits: number;
  hours: number;
  summary: string;
  skills: string[];
  prerequisites: string[];
  /** Interdisciplinary program slugs this course also serves. */
  tags: string[];
  /** Slug of a fully written course in academy.ts, when one exists. */
  catalogSlug?: string;
}

export interface Specialization {
  name: string;
  summary: string;
  courses: string[];
}

export interface DeptProgram {
  slug: string;
  name: string;
  level: Level;
  duration: string;
  summary: string;
  outcomes: string[];
  courses: string[];
  specializations?: Specialization[];
}

export interface Department {
  slug: string;
  name: string;
  schoolSlug: string;
  tagline: string;
  description: string;
  themes: string[];
  programs: DeptProgram[];
  courses: UniCourse[];
}

export interface InterdisciplinaryProgram {
  slug: string;
  name: string;
  summary: string;
  level: Level;
  duration: string;
  departments: string[];
  outcomes: string[];
  courses: string[];
}

/** Schools added by the expansion (the original seven live in academy.ts). */
export interface ExtraSchool {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  focus: string[];
}

export const extraSchools: ExtraSchool[] = [
  {
    slug: "engineering-technology",
    name: "School of Engineering & Applied Technology",
    tagline: "Physical systems, power, motion and the built environment.",
    description:
      "Electrical, mechanical, energy, aerospace and smart-city engineering, taught with the same computational rigour as the software schools.",
    icon: "Cog",
    focus: ["Electronics", "Mechatronics", "Renewable energy", "Aerospace & smart cities"],
  },
  {
    slug: "sciences",
    name: "School of Mathematical & Physical Sciences",
    tagline: "The formal foundations under every technology discipline.",
    description:
      "Mathematics, physics and quantum computing for students who want to understand why the methods work, not only how to run them.",
    icon: "Sigma",
    focus: ["Pure & applied mathematics", "Classical & modern physics", "Quantum information"],
  },
  {
    slug: "life-health-sciences",
    name: "School of Life, Health & Environmental Sciences",
    tagline: "Computation applied to living systems and the planet.",
    description:
      "Biomedical technology, computational biology, agriculture and climate technology — where data and engineering meet biology and the environment.",
    icon: "Leaf",
    focus: ["Health technology", "Computational biology", "Agri-tech", "Climate systems"],
  },
  {
    slug: "humanities-society",
    name: "School of Humanities, Society & Learning",
    tagline: "The human side of technical work.",
    description:
      "Ethics, cognition, communication and the learning sciences: the disciplines that decide whether a technology is understood, trusted and used well.",
    icon: "BookOpen",
    focus: ["Ethics & society", "Cognitive science", "Technical communication", "Learning design"],
  },
];

// ── helpers to keep the catalog terse and easy to extend ────────────
const c = (
  code: string,
  title: string,
  level: Level,
  credits: number,
  hours: number,
  summary: string,
  skills: string[],
  prerequisites: string[] = [],
  tags: string[] = [],
  catalogSlug?: string,
): UniCourse => ({ code, title, level, credits, hours, summary, skills, prerequisites, tags, catalogSlug });

const p = (
  slug: string,
  name: string,
  level: Level,
  duration: string,
  summary: string,
  outcomes: string[],
  courses: string[],
  specializations?: Specialization[],
): DeptProgram => ({ slug, name, level, duration, summary, outcomes, courses, specializations });

export const departments: Department[] = [
  // ── School of Artificial Intelligence ──────────────────────────────
  {
    slug: "ai-machine-learning",
    name: "Department of Artificial Intelligence & Machine Learning",
    schoolSlug: "artificial-intelligence",
    tagline: "Learning systems, from linear models to autonomous agents.",
    description:
      "Statistical learning, deep learning, language models and the evaluation practice that separates a demo from a dependable system.",
    themes: ["Machine learning", "Deep learning", "LLM engineering", "Evaluation & safety"],
    courses: [
      c("AIML-101", "Foundations of Machine Learning", "Foundation", 10, 45, "Supervised and unsupervised learning, model fitting, and honest evaluation.", ["scikit-learn", "Model evaluation", "Feature work"], [], [], "python-for-ai"),
      c("AIML-210", "Deep Learning Systems", "Intermediate", 12, 60, "Neural network architectures, training dynamics and transfer learning in practice.", ["PyTorch", "CNNs", "Training pipelines"], ["AIML-101"]),
      c("AIML-220", "Natural Language Processing", "Intermediate", 12, 55, "Text representation, transformers and modern language understanding tasks.", ["Tokenisation", "Transformers", "Fine-tuning"], ["AIML-210"], ["human-ai-interaction"]),
      c("AIML-310", "Large Language Model Engineering", "Advanced", 12, 60, "Retrieval augmentation, tool use, guardrails, evaluation and cost control.", ["RAG", "Tool calling", "Eval harnesses"], ["AIML-220"]),
      c("AIML-320", "Reinforcement Learning & Decision Systems", "Advanced", 12, 60, "Agents that learn from interaction, with policy evaluation and safety limits.", ["MDPs", "Policy gradients", "Simulation"], ["AIML-210"], ["autonomous-systems"]),
      c("AIML-330", "Responsible AI & Model Governance", "Professional", 8, 35, "Bias measurement, documentation, monitoring and internal AI policy.", ["Fairness metrics", "Model cards", "Monitoring"], ["AIML-101"], ["human-ai-interaction"]),
    ],
    programs: [
      p("bsc-machine-learning", "Machine Learning Engineering Pathway", "Advanced", "18 months part-time", "A complete route from statistical basics to deployed, monitored learning systems.", ["Train and evaluate models responsibly", "Deploy an inference service", "Monitor a live model"], ["AIML-101", "AIML-210", "AIML-310", "AIML-330"], [
        { name: "Language & Agents", summary: "Specialise in LLM systems and tool-using agents.", courses: ["AIML-220", "AIML-310"] },
        { name: "Decision Systems", summary: "Specialise in reinforcement learning and control.", courses: ["AIML-320"] },
      ]),
      p("applied-ai-professional", "Applied AI for Professionals", "Professional", "6 months part-time", "For working professionals adopting AI inside an existing organisation.", ["Run an evidence-based AI pilot", "Write internal AI policy"], ["AIML-101", "AIML-310", "AIML-330"]),
    ],
  },
  // ── School of Software Engineering ─────────────────────────────────
  {
    slug: "computer-science",
    name: "Department of Computer Science",
    schoolSlug: "software-engineering",
    tagline: "The theory that makes practice reliable.",
    description:
      "Algorithms, data structures, computation, operating systems and compilers — the durable core that outlives any framework.",
    themes: ["Algorithms", "Theory of computation", "Systems", "Languages"],
    courses: [
      c("CS-101", "Computer Science Foundations", "Foundation", 10, 45, "Problem decomposition, abstraction, complexity and computational thinking.", ["Algorithmic thinking", "Complexity", "Pseudocode"], []),
      c("CS-201", "Data Structures & Algorithms", "Intermediate", 12, 60, "Lists, trees, graphs, hashing and the algorithms that traverse them.", ["Graphs", "Sorting & searching", "Big-O analysis"], ["CS-101"]),
      c("CS-210", "Operating Systems & Concurrency", "Intermediate", 12, 55, "Processes, memory, scheduling, threads and safe concurrent programming.", ["Concurrency", "Memory model", "Systems debugging"], ["CS-201"]),
      c("CS-301", "Theory of Computation", "Advanced", 10, 45, "Automata, decidability and complexity classes with practical consequences.", ["Automata", "Reductions", "NP-completeness"], ["CS-201"]),
      c("CS-310", "Compilers & Language Design", "Advanced", 12, 55, "Parsing, semantic analysis and code generation by building a small language.", ["Parsing", "ASTs", "Code generation"], ["CS-210"]),
    ],
    programs: [
      p("cs-core", "Computer Science Core Pathway", "Advanced", "15 months part-time", "A rigorous computer science spine for engineers who want depth, not recipes.", ["Analyse algorithmic complexity", "Reason about concurrency", "Implement a compiler front end"], ["CS-101", "CS-201", "CS-210", "CS-301", "CS-310"]),
    ],
  },
  {
    slug: "software-engineering",
    name: "Department of Software Engineering",
    schoolSlug: "software-engineering",
    tagline: "Building software that other people can trust and maintain.",
    description:
      "Professional practice: testing, architecture, delivery pipelines, code review and the operational discipline of running systems.",
    themes: ["Testing", "Architecture", "DevOps", "Team practice"],
    courses: [
      c("SE-101", "Programming Foundations", "Foundation", 10, 45, "Clean, testable Python from first program to structured project.", ["Python", "Version control", "Debugging"], [], [], "programming-foundations"),
      c("SE-201", "Backend Engineering", "Intermediate", 12, 60, "APIs, relational data, authentication and background work.", ["REST APIs", "SQL", "Auth"], ["SE-101"]),
      c("SE-210", "Automated Testing & Quality", "Intermediate", 10, 45, "Unit, integration and end-to-end testing as a design tool.", ["Test design", "CI", "Coverage strategy"], ["SE-101"]),
      c("SE-301", "Software Architecture", "Advanced", 12, 55, "Boundaries, trade-offs, scaling patterns and documenting decisions.", ["System design", "ADRs", "Scalability"], ["SE-201"]),
      c("SE-310", "DevOps & Site Reliability", "Advanced", 12, 50, "Pipelines, observability, incident response and reliability targets.", ["CI/CD", "Observability", "SLOs"], ["SE-201"], ["cybersecurity-engineering"]),
    ],
    programs: [
      p("software-engineer-pathway", "Professional Software Engineer Pathway", "Advanced", "18 months part-time", "The full working-engineer route: write it, test it, ship it, operate it.", ["Ship a tested production service", "Defend an architecture decision", "Run a deployment pipeline"], ["SE-101", "SE-201", "SE-210", "SE-301", "SE-310"], [
        { name: "Platform & Reliability", summary: "Focus on delivery pipelines and operating systems in production.", courses: ["SE-310"] },
      ]),
    ],
  },
  // ── School of Web & Product Engineering ────────────────────────────
  {
    slug: "web-product-engineering",
    name: "Department of Web & Product Engineering",
    schoolSlug: "web-product",
    tagline: "Fast, accessible products on the open web.",
    description: "Front-end engineering, typed component architecture, performance and the product craft to scope a release.",
    themes: ["Front-end", "TypeScript", "Performance", "Product"],
    courses: [
      c("WEB-101", "Web Development Foundations", "Foundation", 10, 45, "Semantic HTML, modern CSS layout and JavaScript fundamentals.", ["HTML", "CSS", "JavaScript"], [], [], "web-foundations"),
      c("WEB-201", "Frontend Engineering with React", "Intermediate", 12, 60, "Component architecture, state, data fetching and typed code.", ["React", "TypeScript", "State management"], ["WEB-101"]),
      c("WEB-210", "Web Accessibility & Inclusive Design", "Intermediate", 8, 35, "WCAG in practice: semantics, keyboard paths, contrast and assistive testing.", ["WCAG", "ARIA", "Assistive testing"], ["WEB-101"], ["human-ai-interaction"]),
      c("WEB-301", "Web Performance Engineering", "Advanced", 10, 45, "Measuring and fixing real-user performance, from bundle to render.", ["Core Web Vitals", "Profiling", "Caching"], ["WEB-201"]),
      c("WEB-310", "Product Engineering & Delivery", "Professional", 10, 45, "Discovery, scoping, measurement and shipping in small safe increments.", ["Discovery", "Metrics", "Release strategy"], ["WEB-201"], ["technology-entrepreneurship"]),
    ],
    programs: [
      p("frontend-product-pathway", "Frontend & Product Engineering Pathway", "Advanced", "14 months part-time", "From first HTML page to a measured, accessible, fast product release.", ["Build an accessible React product", "Measure and improve performance", "Scope a release against outcomes"], ["WEB-101", "WEB-201", "WEB-210", "WEB-301", "WEB-310"]),
    ],
  },
  {
    slug: "design-hci",
    name: "Department of Design & Human-Computer Interaction",
    schoolSlug: "web-product",
    tagline: "Interfaces studied as evidence, not taste.",
    description: "Interaction design, design systems, research methods and usability evaluation for technical teams.",
    themes: ["Interaction design", "Design systems", "User research", "Usability"],
    courses: [
      c("HCI-101", "Foundations of Interaction Design", "Foundation", 8, 35, "Affordances, hierarchy, layout and the grammar of usable interfaces.", ["Wireframing", "Visual hierarchy", "Prototyping"], []),
      c("HCI-201", "User Research Methods", "Intermediate", 10, 45, "Interviews, task analysis, surveys and turning findings into decisions.", ["Interviewing", "Synthesis", "Task analysis"], ["HCI-101"]),
      c("HCI-210", "Design Systems Engineering", "Intermediate", 10, 45, "Tokens, components, documentation and governance at product scale.", ["Design tokens", "Component APIs", "Documentation"], ["HCI-101"]),
      c("HCI-301", "Usability Evaluation & Experimentation", "Advanced", 10, 45, "Usability testing, A/B experiments and statistically honest conclusions.", ["Usability testing", "Experiment design", "Analysis"], ["HCI-201"]),
      c("HCI-310", "Designing Human-AI Systems", "Advanced", 10, 45, "Interfaces for probabilistic systems: trust, control, explanation and repair.", ["Explainability UI", "Trust calibration", "Error recovery"], ["HCI-201"], ["human-ai-interaction"]),
    ],
    programs: [
      p("hci-pathway", "Human-Computer Interaction Pathway", "Advanced", "12 months part-time", "Design decisions justified by research and measured after release.", ["Run and synthesise user research", "Ship a documented design system", "Evaluate usability with evidence"], ["HCI-101", "HCI-201", "HCI-210", "HCI-301", "HCI-310"]),
    ],
  },
  {
    slug: "game-digital-media",
    name: "Department of Game Technology & Digital Media",
    schoolSlug: "web-product",
    tagline: "Real-time systems, graphics and interactive storytelling.",
    description: "Game engines, graphics programming, audio and interactive media production with real engineering constraints.",
    themes: ["Game engines", "Graphics", "Real-time systems", "Interactive media"],
    courses: [
      c("GAME-101", "Game Development Foundations", "Foundation", 10, 45, "Game loops, entities, input, physics basics and playable prototypes.", ["Game loop", "Prototyping", "Scene design"], []),
      c("GAME-201", "Real-Time Graphics Programming", "Intermediate", 12, 55, "Rendering pipelines, shaders, lighting and performance budgets.", ["Shaders", "Rendering", "Optimisation"], ["GAME-101"]),
      c("GAME-210", "Interactive Narrative & Media Production", "Intermediate", 8, 35, "Story systems, audio design and asset pipelines for interactive work.", ["Narrative systems", "Audio", "Asset pipelines"], ["GAME-101"]),
      c("GAME-301", "Multiplayer & Networked Play", "Advanced", 12, 50, "State synchronisation, latency compensation and server authority.", ["Netcode", "State sync", "Latency handling"], ["GAME-201"]),
      c("GAME-310", "Immersive & Extended Reality", "Advanced", 10, 45, "Spatial interaction, comfort constraints and performance in XR.", ["XR interaction", "Spatial UI", "Frame budgets"], ["GAME-201"]),
    ],
    programs: [
      p("game-technology-pathway", "Game Technology Pathway", "Advanced", "14 months part-time", "Build playable, performant, networked interactive software.", ["Ship a playable prototype", "Write and profile shaders", "Implement multiplayer state sync"], ["GAME-101", "GAME-201", "GAME-210", "GAME-301", "GAME-310"]),
    ],
  },
  // ── School of Mobile Technology ────────────────────────────────────
  {
    slug: "mobile-technology",
    name: "Department of Mobile Technology",
    schoolSlug: "mobile-technology",
    tagline: "Software people carry with them everywhere.",
    description: "Cross-platform mobile engineering, offline data, device capability and store-ready release practice.",
    themes: ["Mobile UI", "Offline data", "Device APIs", "Release engineering"],
    courses: [
      c("MOB-101", "Mobile Application Foundations", "Foundation", 10, 45, "Mobile UI patterns, navigation and the application lifecycle.", ["Mobile UI", "Navigation", "Lifecycle"], []),
      c("MOB-201", "Cross-Platform Engineering with React Native", "Intermediate", 12, 55, "One codebase, two platforms, native modules where it matters.", ["React Native", "Native modules", "Debugging"], ["MOB-101"]),
      c("MOB-210", "Offline-First Data & Sync", "Intermediate", 10, 45, "Local persistence, conflict resolution and reliable background sync.", ["Local storage", "Sync", "Conflict resolution"], ["MOB-201"]),
      c("MOB-301", "Mobile Security & Privacy", "Advanced", 10, 45, "Secure storage, permissions, transport security and privacy by default.", ["Secure storage", "Permissions", "Threat modelling"], ["MOB-201"], ["cybersecurity-engineering"]),
      c("MOB-310", "Release Engineering & Mobile Analytics", "Professional", 8, 35, "Store submission, staged rollout, crash reporting and product analytics.", ["Release pipelines", "Crash reporting", "Analytics"], ["MOB-201"]),
    ],
    programs: [
      p("mobile-engineer-pathway", "Mobile Engineering Pathway", "Advanced", "12 months part-time", "Design, build, secure and release a real mobile application.", ["Ship a cross-platform app", "Implement offline sync", "Run a staged release"], ["MOB-101", "MOB-201", "MOB-210", "MOB-301", "MOB-310"]),
    ],
  },
  // ── School of Robotics & IoT ───────────────────────────────────────
  {
    slug: "robotics-autonomous-systems",
    name: "Department of Robotics & Autonomous Systems",
    schoolSlug: "robotics-iot",
    tagline: "Machines that sense, decide and act.",
    description: "Embedded control, perception, motion planning and the safety practice autonomous machines demand.",
    themes: ["Embedded control", "Perception", "Motion planning", "Safety"],
    courses: [
      c("ROB-101", "Robotics Foundations", "Foundation", 10, 45, "Microcontrollers, sensors, actuators and closed-loop control.", ["Embedded C", "Sensors", "Control loops"], []),
      c("ROB-201", "Robot Perception & Computer Vision", "Intermediate", 12, 55, "Cameras, depth, calibration and vision pipelines for robots.", ["OpenCV", "Calibration", "Sensor fusion"], ["ROB-101"], ["autonomous-systems"]),
      c("ROB-210", "Motion Planning & Navigation", "Intermediate", 12, 55, "Kinematics, path planning, localisation and mapping.", ["Path planning", "SLAM", "Kinematics"], ["ROB-101"], ["autonomous-systems"]),
      c("ROB-301", "Autonomous Systems Engineering", "Advanced", 12, 60, "Integrating perception, planning and control into a dependable system.", ["ROS", "System integration", "Simulation"], ["ROB-210"], ["autonomous-systems", "agricultural-robotics"]),
      c("ROB-310", "Safety & Assurance for Autonomy", "Professional", 8, 35, "Hazard analysis, fail-safe design and evidence for autonomous behaviour.", ["Hazard analysis", "Fail-safes", "Assurance cases"], ["ROB-301"]),
    ],
    programs: [
      p("robotics-pathway", "Robotics & Autonomy Pathway", "Advanced", "16 months part-time", "From first control loop to an integrated, assured autonomous prototype.", ["Build a closed-loop robot", "Implement a navigation stack", "Argue a safety case"], ["ROB-101", "ROB-201", "ROB-210", "ROB-301", "ROB-310"], [
        { name: "Perception", summary: "Vision and sensor fusion emphasis.", courses: ["ROB-201"] },
        { name: "Navigation", summary: "Planning, localisation and mapping emphasis.", courses: ["ROB-210"] },
      ]),
    ],
  },
  // ── School of Data & Cybersecurity ─────────────────────────────────
  {
    slug: "data-science-statistics",
    name: "Department of Data Science & Statistics",
    schoolSlug: "data-cybersecurity",
    tagline: "Evidence, uncertainty and decisions.",
    description: "Statistical reasoning, analysis, data engineering and communicating findings that survive scrutiny.",
    themes: ["Statistics", "Analysis", "Data engineering", "Communication"],
    courses: [
      c("DATA-101", "Data Analysis Foundations", "Foundation", 10, 45, "From spreadsheets to SQL and Python, with clear visual reporting.", ["SQL", "pandas", "Visualisation"], [], [], "data-analysis-foundations"),
      c("DATA-110", "Statistical Inference", "Foundation", 10, 45, "Distributions, estimation, hypothesis tests and confidence intervals.", ["Inference", "Hypothesis testing", "Estimation"], []),
      c("DATA-201", "Data Engineering", "Intermediate", 12, 55, "Pipelines, warehousing, orchestration and data quality contracts.", ["ETL/ELT", "Warehousing", "Orchestration"], ["DATA-101"]),
      c("DATA-210", "Experimental Design & Causal Inference", "Advanced", 12, 50, "A/B tests, quasi-experiments and separating correlation from cause.", ["Experiment design", "Causal methods", "Power analysis"], ["DATA-110"], ["fintech"]),
      c("DATA-301", "Data Visualisation & Decision Reporting", "Advanced", 8, 35, "Charts that inform decisions, and reports executives actually use.", ["Visual grammar", "Dashboards", "Narrative"], ["DATA-101"]),
    ],
    programs: [
      p("data-science-pathway", "Data Science Pathway", "Advanced", "15 months part-time", "Statistical rigour joined to real engineering and clear communication.", ["Run a defensible experiment", "Build a reliable data pipeline", "Present findings to decision makers"], ["DATA-101", "DATA-110", "DATA-201", "DATA-210", "DATA-301"]),
    ],
  },
  {
    slug: "cybersecurity",
    name: "Department of Cybersecurity",
    schoolSlug: "data-cybersecurity",
    tagline: "Defend the systems everything else depends on.",
    description: "Threat modelling, secure engineering, cryptography in practice, cloud hardening and incident response.",
    themes: ["Threat modelling", "Secure coding", "Cryptography", "Incident response"],
    courses: [
      c("SEC-101", "Cybersecurity Essentials", "Foundation", 10, 45, "Threats, access control, secure defaults and the defender's mindset.", ["Threat models", "Access control", "Hardening"], []),
      c("SEC-201", "Secure Software Engineering", "Intermediate", 12, 50, "Injection, authentication, secrets, dependencies and secure review.", ["Secure coding", "AuthN/AuthZ", "Dependency risk"], ["SEC-101"], ["cybersecurity-engineering"]),
      c("SEC-210", "Applied Cryptography", "Intermediate", 10, 45, "Hashing, symmetric and public-key cryptography used correctly.", ["Key management", "TLS", "Signing"], ["SEC-101"]),
      c("SEC-301", "Cloud & Infrastructure Security", "Advanced", 12, 50, "Identity, network boundaries, least privilege and configuration drift.", ["IAM", "Network security", "Policy as code"], ["SEC-201"], ["cybersecurity-engineering"]),
      c("SEC-310", "Incident Response & Digital Forensics", "Advanced", 10, 45, "Detection, containment, evidence handling and post-incident learning.", ["Detection", "Forensics", "Postmortems"], ["SEC-301"]),
    ],
    programs: [
      p("cybersecurity-pathway", "Cybersecurity Pathway", "Advanced", "15 months part-time", "Defensive security practice grounded in real engineering.", ["Threat-model a live system", "Harden a cloud environment", "Run an incident response"], ["SEC-101", "SEC-201", "SEC-210", "SEC-301", "SEC-310"]),
    ],
  },
  {
    slug: "cloud-distributed-systems",
    name: "Department of Cloud & Distributed Systems",
    schoolSlug: "data-cybersecurity",
    tagline: "Systems that stay up when parts of them do not.",
    description: "Distributed system design, cloud platforms, containers and the economics of running infrastructure.",
    themes: ["Distributed systems", "Cloud platforms", "Containers", "Reliability"],
    courses: [
      c("CLD-101", "Cloud Computing Foundations", "Foundation", 10, 45, "Compute, storage, networking and cost models on modern cloud platforms.", ["Cloud services", "Networking basics", "Cost awareness"], []),
      c("CLD-201", "Containers & Orchestration", "Intermediate", 12, 50, "Images, registries, scheduling and declarative deployment.", ["Docker", "Kubernetes", "Declarative config"], ["CLD-101"]),
      c("CLD-210", "Distributed Systems Principles", "Advanced", 12, 55, "Consistency, consensus, partitions and the failure modes behind them.", ["Consensus", "Replication", "CAP trade-offs"], ["CLD-201"]),
      c("CLD-301", "Event-Driven & Streaming Architecture", "Advanced", 12, 50, "Queues, streams, idempotency and exactly-once illusions.", ["Kafka-style streams", "Idempotency", "Backpressure"], ["CLD-210"]),
      c("CLD-310", "Platform Engineering & FinOps", "Professional", 8, 35, "Internal platforms, golden paths and controlling cloud spend.", ["Platform design", "IaC", "Cost control"], ["CLD-201"]),
    ],
    programs: [
      p("cloud-pathway", "Cloud & Distributed Systems Pathway", "Advanced", "14 months part-time", "Design, deploy and operate systems that tolerate failure.", ["Deploy an orchestrated service", "Reason about consistency", "Control infrastructure cost"], ["CLD-101", "CLD-201", "CLD-210", "CLD-301", "CLD-310"]),
    ],
  },
  // ── School of Engineering & Applied Technology ─────────────────────
  {
    slug: "electrical-electronics",
    name: "Department of Electrical & Electronics Engineering",
    schoolSlug: "engineering-technology",
    tagline: "Circuits, signals and embedded hardware.",
    description: "Analogue and digital electronics, signal processing and embedded hardware design for connected products.",
    themes: ["Circuits", "Digital logic", "Signal processing", "Embedded hardware"],
    courses: [
      c("EEE-101", "Circuit Theory & Analysis", "Foundation", 10, 45, "Current, voltage, network analysis and practical measurement.", ["Circuit analysis", "Measurement", "Simulation"], []),
      c("EEE-201", "Digital Electronics & Logic Design", "Intermediate", 12, 50, "Logic gates, sequential design and hardware description languages.", ["Digital logic", "HDL", "Timing"], ["EEE-101"]),
      c("EEE-210", "Signals & Systems", "Intermediate", 12, 50, "Time and frequency domains, filtering and sampling in real systems.", ["Fourier analysis", "Filtering", "Sampling"], ["EEE-101"]),
      c("EEE-301", "Embedded Hardware Design", "Advanced", 12, 55, "Schematics, PCB layout, power budgets and bring-up.", ["PCB design", "Power budgeting", "Hardware debug"], ["EEE-201"]),
      c("EEE-310", "Power Electronics", "Advanced", 10, 45, "Converters, motor drives and efficiency in power conversion.", ["Converters", "Motor drives", "Thermal design"], ["EEE-210"], ["climate-technology"]),
    ],
    programs: [
      p("electronics-pathway", "Electronics Engineering Pathway", "Advanced", "16 months part-time", "From circuit theory to a working, powered, embedded board.", ["Analyse and simulate circuits", "Design a PCB", "Bring up embedded hardware"], ["EEE-101", "EEE-201", "EEE-210", "EEE-301", "EEE-310"]),
    ],
  },
  {
    slug: "mechanical-mechatronics",
    name: "Department of Mechanical & Mechatronics Engineering",
    schoolSlug: "engineering-technology",
    tagline: "Motion, structure and machines that combine both with code.",
    description: "Mechanics, materials, CAD, manufacturing and mechatronic integration of sensors, actuators and control.",
    themes: ["Mechanics", "CAD", "Manufacturing", "Mechatronics"],
    courses: [
      c("MEC-101", "Engineering Mechanics", "Foundation", 10, 45, "Statics, dynamics and free-body analysis of real structures.", ["Statics", "Dynamics", "Free-body diagrams"], []),
      c("MEC-201", "Materials & Manufacturing", "Intermediate", 10, 45, "Material selection, tolerances and design for manufacture.", ["Material selection", "Tolerancing", "DFM"], ["MEC-101"]),
      c("MEC-210", "Computer-Aided Design & Simulation", "Intermediate", 10, 45, "Parametric CAD and finite element checks before anything is cut.", ["Parametric CAD", "FEA basics", "Assemblies"], ["MEC-101"]),
      c("MEC-301", "Mechatronic System Design", "Advanced", 12, 55, "Integrating actuators, sensors and control into a physical product.", ["Actuation", "Control integration", "Prototyping"], ["MEC-210"], ["autonomous-systems"]),
      c("MEC-310", "Thermodynamics & Fluid Systems", "Advanced", 10, 45, "Energy transfer, flow and thermal management in machines.", ["Thermodynamics", "Fluid mechanics", "Thermal design"], ["MEC-101"], ["climate-technology"]),
    ],
    programs: [
      p("mechatronics-pathway", "Mechatronics Pathway", "Advanced", "16 months part-time", "Mechanical rigour joined to sensing, actuation and control.", ["Model a mechanical system", "Produce manufacturable CAD", "Integrate a mechatronic prototype"], ["MEC-101", "MEC-201", "MEC-210", "MEC-301", "MEC-310"]),
    ],
  },
  {
    slug: "energy-renewables",
    name: "Department of Energy & Renewable Technology",
    schoolSlug: "engineering-technology",
    tagline: "Generating, storing and managing clean power.",
    description: "Solar, wind, storage, grids and the systems modelling behind an energy transition that has to actually work.",
    themes: ["Solar & wind", "Storage", "Grids", "Energy modelling"],
    courses: [
      c("ENR-101", "Energy Systems Foundations", "Foundation", 10, 45, "Energy sources, conversion, efficiency and demand profiles.", ["Energy accounting", "Efficiency", "Demand analysis"], [], ["climate-technology"]),
      c("ENR-201", "Solar & Wind Engineering", "Intermediate", 12, 50, "Resource assessment, system sizing and installation economics.", ["System sizing", "Resource assessment", "Yield modelling"], ["ENR-101"], ["climate-technology"]),
      c("ENR-210", "Energy Storage & Battery Systems", "Intermediate", 10, 45, "Battery chemistry, management systems and storage sizing.", ["Battery management", "Sizing", "Safety"], ["ENR-101"]),
      c("ENR-301", "Smart Grids & Demand Management", "Advanced", 12, 50, "Distributed generation, metering, control and grid stability.", ["Grid control", "Metering", "Load management"], ["ENR-201"], ["smart-cities"]),
      c("ENR-310", "Energy Data & Optimisation", "Advanced", 10, 45, "Forecasting, optimisation and analytics for energy operations.", ["Forecasting", "Optimisation", "Analytics"], ["ENR-201"], ["climate-technology"]),
    ],
    programs: [
      p("renewable-energy-pathway", "Renewable Energy Technology Pathway", "Advanced", "14 months part-time", "Design and analyse clean energy systems with real numbers.", ["Size a renewable system", "Model storage requirements", "Optimise energy operations"], ["ENR-101", "ENR-201", "ENR-210", "ENR-301", "ENR-310"]),
    ],
  },
  {
    slug: "space-aerospace",
    name: "Department of Space & Aerospace Technology",
    schoolSlug: "engineering-technology",
    tagline: "Flight, orbit and the software that keeps both safe.",
    description: "Aerodynamics, spacecraft systems, orbital mechanics, avionics and satellite data applications.",
    themes: ["Aerodynamics", "Orbital mechanics", "Avionics", "Satellite data"],
    courses: [
      c("AER-101", "Introduction to Aerospace Systems", "Foundation", 10, 45, "Flight principles, vehicle subsystems and mission thinking.", ["Flight principles", "Subsystems", "Mission analysis"], []),
      c("AER-201", "Orbital Mechanics", "Intermediate", 12, 50, "Orbits, transfers, perturbations and mission design mathematics.", ["Orbit propagation", "Transfers", "Mission design"], ["AER-101"]),
      c("AER-210", "Avionics & Flight Software", "Intermediate", 12, 50, "Real-time control, redundancy and software assurance for flight.", ["Real-time systems", "Redundancy", "Assurance"], ["AER-101"], ["autonomous-systems"]),
      c("AER-301", "Small Satellite Engineering", "Advanced", 12, 55, "CubeSat subsystems, power, communications and ground segment.", ["CubeSat design", "Link budgets", "Ground stations"], ["AER-201"]),
      c("AER-310", "Earth Observation & Geospatial Analysis", "Advanced", 10, 45, "Satellite imagery, remote sensing and geospatial analytics.", ["Remote sensing", "GIS", "Imagery analysis"], ["AER-101"], ["climate-technology", "smart-cities"]),
    ],
    programs: [
      p("aerospace-pathway", "Aerospace & Space Technology Pathway", "Advanced", "16 months part-time", "Mission-level thinking with the mathematics and software to support it.", ["Design a small satellite mission", "Propagate and analyse orbits", "Process earth observation data"], ["AER-101", "AER-201", "AER-210", "AER-301", "AER-310"]),
    ],
  },
  {
    slug: "architecture-smart-cities",
    name: "Department of Architecture & Smart Cities",
    schoolSlug: "engineering-technology",
    tagline: "Buildings and cities as instrumented systems.",
    description: "Digital architecture, urban data, building performance and the civic technology that connects them.",
    themes: ["Digital architecture", "Urban data", "Building performance", "Civic technology"],
    courses: [
      c("ARC-101", "Foundations of Digital Architecture", "Foundation", 10, 45, "Space, structure, and computational tools for design.", ["Computational design", "Modelling", "Spatial reasoning"], [], ["smart-cities"]),
      c("ARC-201", "Building Information Modelling", "Intermediate", 10, 45, "Coordinated digital models across disciplines and lifecycle.", ["BIM", "Coordination", "Model standards"], ["ARC-101"]),
      c("ARC-210", "Sustainable Building Performance", "Intermediate", 10, 45, "Energy, daylight, comfort and measured building performance.", ["Energy modelling", "Daylight analysis", "Retrofit"], ["ARC-101"], ["climate-technology"]),
      c("ARC-301", "Urban Data & Smart Infrastructure", "Advanced", 12, 50, "Sensor networks, mobility data and instrumented public infrastructure.", ["Urban sensing", "Mobility data", "IoT networks"], ["ARC-201"], ["smart-cities"]),
      c("ARC-310", "Civic Technology & Digital Twins", "Advanced", 10, 45, "Simulating a city, and governing the data that makes it possible.", ["Digital twins", "Simulation", "Data governance"], ["ARC-301"], ["smart-cities"]),
    ],
    programs: [
      p("smart-cities-pathway", "Smart Cities Technology Pathway", "Advanced", "14 months part-time", "Instrument, model and improve the built environment.", ["Produce a coordinated BIM model", "Analyse urban sensor data", "Build a district digital twin"], ["ARC-101", "ARC-201", "ARC-210", "ARC-301", "ARC-310"]),
    ],
  },
  // ── School of Mathematical & Physical Sciences ─────────────────────
  {
    slug: "mathematics",
    name: "Department of Mathematics",
    schoolSlug: "sciences",
    tagline: "The language every technical discipline borrows.",
    description: "Algebra, calculus, linear algebra, discrete mathematics and optimisation taught for application and for proof.",
    themes: ["Algebra & calculus", "Linear algebra", "Discrete mathematics", "Optimisation"],
    courses: [
      c("MTH-101", "College Algebra", "Foundation", 10, 45, "Functions, equations, graphs and algebraic fluency.", ["Functions", "Equations", "Graphing"], [], [], "college-algebra"),
      c("MTH-110", "Calculus I", "Foundation", 12, 55, "Limits, derivatives and applications of rates of change.", ["Limits", "Differentiation", "Applications"], ["MTH-101"]),
      c("MTH-201", "Linear Algebra", "Intermediate", 12, 50, "Vectors, matrices, eigenvalues and the mathematics behind machine learning.", ["Matrices", "Eigenvalues", "Vector spaces"], ["MTH-110"]),
      c("MTH-210", "Discrete Mathematics", "Intermediate", 10, 45, "Logic, sets, combinatorics, graphs and proof technique.", ["Proof", "Combinatorics", "Graph theory"], ["MTH-101"]),
      c("MTH-301", "Optimisation & Numerical Methods", "Advanced", 12, 50, "Gradient methods, constrained optimisation and numerical stability.", ["Optimisation", "Numerical methods", "Convergence"], ["MTH-201"]),
    ],
    programs: [
      p("mathematics-pathway", "Applied Mathematics Pathway", "Advanced", "15 months part-time", "The mathematical spine behind AI, engineering and quantitative work.", ["Work fluently with linear algebra", "Write rigorous proofs", "Apply optimisation to real problems"], ["MTH-101", "MTH-110", "MTH-201", "MTH-210", "MTH-301"]),
    ],
  },
  {
    slug: "physics",
    name: "Department of Physics",
    schoolSlug: "sciences",
    tagline: "Models of the physical world, tested against it.",
    description: "Classical mechanics, electromagnetism, modern physics and computational physics for engineers and scientists.",
    themes: ["Mechanics", "Electromagnetism", "Modern physics", "Computational physics"],
    courses: [
      c("PHY-101", "Classical Mechanics", "Foundation", 10, 45, "Motion, forces, energy and conservation laws with worked problems.", ["Newtonian mechanics", "Energy methods", "Problem solving"], ["MTH-110"]),
      c("PHY-201", "Electromagnetism", "Intermediate", 12, 50, "Fields, circuits, waves and Maxwell's equations in application.", ["Fields", "Maxwell equations", "Wave behaviour"], ["PHY-101"]),
      c("PHY-210", "Thermal & Statistical Physics", "Intermediate", 10, 45, "Heat, entropy and statistical descriptions of many-particle systems.", ["Thermodynamics", "Entropy", "Statistical models"], ["PHY-101"]),
      c("PHY-301", "Modern Physics", "Advanced", 12, 50, "Relativity and quantum mechanics as working tools.", ["Relativity", "Quantum basics", "Spectra"], ["PHY-201"]),
      c("PHY-310", "Computational Physics", "Advanced", 10, 45, "Simulating physical systems numerically and validating the results.", ["Simulation", "Numerical integration", "Validation"], ["PHY-210"]),
    ],
    programs: [
      p("physics-pathway", "Physics Pathway", "Advanced", "15 months part-time", "Physical reasoning supported by computation.", ["Model mechanical and field problems", "Simulate a physical system", "Validate models against data"], ["PHY-101", "PHY-201", "PHY-210", "PHY-301", "PHY-310"]),
    ],
  },
  {
    slug: "quantum-computing",
    name: "Department of Quantum Computing",
    schoolSlug: "sciences",
    tagline: "Computation on quantum hardware, without the hype.",
    description: "Quantum information, algorithms, error correction and an honest account of what current hardware can and cannot do.",
    themes: ["Quantum information", "Algorithms", "Error correction", "Hardware reality"],
    courses: [
      c("QC-101", "Introduction to Quantum Computing", "Foundation", 10, 45, "Qubits, superposition, entanglement and circuit notation.", ["Qubits", "Quantum circuits", "Measurement"], ["MTH-201"]),
      c("QC-201", "Quantum Algorithms", "Intermediate", 12, 50, "Grover, Shor, variational methods and their real complexity claims.", ["Algorithm analysis", "Qiskit-style tooling", "Complexity"], ["QC-101"]),
      c("QC-210", "Quantum Information Theory", "Advanced", 12, 50, "Entropy, channels, no-cloning and the limits of quantum information.", ["Quantum entropy", "Channels", "Proof technique"], ["QC-101"]),
      c("QC-301", "Quantum Error Correction", "Advanced", 12, 50, "Noise models, stabiliser codes and the road to fault tolerance.", ["Stabiliser codes", "Noise modelling", "Fault tolerance"], ["QC-210"]),
      c("QC-310", "Quantum Computing in Practice", "Professional", 8, 35, "Running on real devices, benchmarking and assessing vendor claims.", ["Hardware benchmarking", "Cloud QPUs", "Critical appraisal"], ["QC-201"]),
    ],
    programs: [
      p("quantum-pathway", "Quantum Computing Pathway", "Advanced", "14 months part-time", "Quantum computing taught with mathematics and measured results.", ["Analyse quantum algorithms", "Model noise and correction", "Benchmark real hardware"], ["QC-101", "QC-201", "QC-210", "QC-301", "QC-310"]),
    ],
  },
  // ── School of Life, Health & Environmental Sciences ────────────────
  {
    slug: "biomedical-health-technology",
    name: "Department of Biomedical & Health Technology",
    schoolSlug: "life-health-sciences",
    tagline: "Technology inside clinical reality.",
    description: "Medical devices, health data standards, clinical software safety and health system informatics.",
    themes: ["Medical devices", "Health data", "Clinical safety", "Informatics"],
    courses: [
      c("BMT-101", "Foundations of Health Technology", "Foundation", 10, 45, "Clinical workflow, health data and where technology genuinely helps.", ["Clinical workflow", "Health literacy", "Requirements"], [], ["ai-for-healthcare"]),
      c("BMT-201", "Biomedical Signals & Imaging", "Intermediate", 12, 50, "ECG, EEG and imaging data: acquisition, artefacts and processing.", ["Signal processing", "Imaging", "Artefact handling"], ["BMT-101"], ["ai-for-healthcare"]),
      c("BMT-210", "Health Data Standards & Interoperability", "Intermediate", 10, 45, "FHIR, coding systems, privacy and integrating clinical systems.", ["FHIR", "Interoperability", "Privacy"], ["BMT-101"]),
      c("BMT-301", "Clinical Software Safety & Regulation", "Advanced", 10, 45, "Risk classification, validation and evidence for clinical software.", ["Risk management", "Validation", "Regulatory literacy"], ["BMT-210"], ["ai-for-healthcare"]),
      c("BMT-310", "Machine Learning for Clinical Decision Support", "Advanced", 12, 55, "Clinical prediction models, validation, bias and deployment limits.", ["Clinical ML", "External validation", "Bias assessment"], ["BMT-201"], ["ai-for-healthcare"]),
    ],
    programs: [
      p("health-technology-pathway", "Health Technology Pathway", "Advanced", "15 months part-time", "Build health technology that is safe, interoperable and evidence-led.", ["Integrate clinical data standards", "Validate a clinical model", "Document a safety case"], ["BMT-101", "BMT-201", "BMT-210", "BMT-301", "BMT-310"]),
    ],
  },
  {
    slug: "biology-computational-biology",
    name: "Department of Biology & Computational Biology",
    schoolSlug: "life-health-sciences",
    tagline: "Biology at the scale computation makes possible.",
    description: "Cell and molecular biology, genomics, bioinformatics pipelines and systems modelling of living processes.",
    themes: ["Molecular biology", "Genomics", "Bioinformatics", "Systems modelling"],
    courses: [
      c("BIO-101", "Introduction to Biology", "Foundation", 10, 45, "Cells, molecules, energy and inheritance as a foundation for biotech.", ["Cell biology", "Genetics", "Scientific method"], [], [], "introduction-to-biology"),
      c("BIO-201", "Genetics & Genomics", "Intermediate", 12, 50, "Genome structure, variation, sequencing and interpretation.", ["Genomics", "Variant analysis", "Sequencing"], ["BIO-101"], ["computational-biology"]),
      c("BIO-210", "Bioinformatics Programming", "Intermediate", 12, 55, "Sequence analysis, pipelines and reproducible computational biology.", ["Biopython", "Pipelines", "Reproducibility"], ["BIO-101"], ["computational-biology"]),
      c("BIO-301", "Structural & Systems Biology", "Advanced", 12, 50, "Protein structure, networks and modelling biological systems.", ["Structure prediction", "Network models", "Simulation"], ["BIO-210"], ["computational-biology"]),
      c("BIO-310", "Machine Learning in the Life Sciences", "Advanced", 12, 55, "Applying learning methods to biological data without fooling yourself.", ["Applied ML", "Cross-validation", "Data leakage control"], ["BIO-210"], ["computational-biology", "ai-for-healthcare"]),
    ],
    programs: [
      p("computational-biology-pathway", "Computational Biology Pathway", "Advanced", "15 months part-time", "Biological understanding joined to real computational skill.", ["Build a reproducible bioinformatics pipeline", "Analyse genomic variation", "Model a biological system"], ["BIO-101", "BIO-201", "BIO-210", "BIO-301", "BIO-310"]),
    ],
  },
  {
    slug: "agriculture-food-technology",
    name: "Department of Agriculture & Food Technology",
    schoolSlug: "life-health-sciences",
    tagline: "Feeding people with data, sensors and machines.",
    description: "Precision agriculture, soil and crop science, agricultural robotics and food systems technology.",
    themes: ["Precision agriculture", "Crop science", "Agri-robotics", "Food systems"],
    courses: [
      c("AGR-101", "Foundations of Agricultural Science", "Foundation", 10, 45, "Soil, crops, water and the biology behind yield.", ["Soil science", "Crop cycles", "Water management"], []),
      c("AGR-201", "Precision Agriculture & Remote Sensing", "Intermediate", 12, 50, "Sensors, drones, imagery and variable-rate decision making.", ["Remote sensing", "Field mapping", "Decision support"], ["AGR-101"], ["agricultural-robotics"]),
      c("AGR-210", "Agricultural Data Systems", "Intermediate", 10, 45, "Farm data pipelines, yield analytics and forecasting.", ["Data pipelines", "Yield analytics", "Forecasting"], ["AGR-101"], ["agricultural-robotics"]),
      c("AGR-301", "Agricultural Robotics & Automation", "Advanced", 12, 55, "Field robots, machine vision for crops and automated operations.", ["Field robotics", "Crop vision", "Automation"], ["AGR-201"], ["agricultural-robotics", "autonomous-systems"]),
      c("AGR-310", "Food Technology & Supply Chains", "Advanced", 10, 45, "Processing, safety, traceability and resilient food supply chains.", ["Food safety", "Traceability", "Supply chain"], ["AGR-101"]),
    ],
    programs: [
      p("agritech-pathway", "Agricultural Technology Pathway", "Advanced", "14 months part-time", "Apply sensing, data and robotics to real agricultural problems.", ["Build a precision agriculture workflow", "Analyse field data", "Prototype an agricultural robot"], ["AGR-101", "AGR-201", "AGR-210", "AGR-301", "AGR-310"]),
    ],
  },
  {
    slug: "environmental-climate-technology",
    name: "Department of Environmental & Climate Technology",
    schoolSlug: "life-health-sciences",
    tagline: "Measure the planet, then change the numbers.",
    description: "Climate science fundamentals, environmental monitoring, carbon accounting and mitigation technology.",
    themes: ["Climate science", "Monitoring", "Carbon accounting", "Mitigation"],
    courses: [
      c("ENV-101", "Climate & Environmental Science", "Foundation", 10, 45, "Earth systems, the carbon cycle and how climate models work.", ["Earth systems", "Carbon cycle", "Model literacy"], [], ["climate-technology"]),
      c("ENV-201", "Environmental Sensing & Monitoring", "Intermediate", 12, 50, "Air, water and soil sensor networks with calibrated data.", ["Sensor networks", "Calibration", "Field data"], ["ENV-101"], ["climate-technology", "smart-cities"]),
      c("ENV-210", "Carbon Accounting & Reporting", "Intermediate", 10, 45, "Emissions scopes, measurement, reduction plans and disclosure.", ["Emissions accounting", "Reporting", "Reduction planning"], ["ENV-101"], ["climate-technology"]),
      c("ENV-301", "Climate Data Science", "Advanced", 12, 55, "Working with climate datasets, downscaling and risk analysis.", ["Climate datasets", "Geospatial analysis", "Risk modelling"], ["ENV-201"], ["climate-technology"]),
      c("ENV-310", "Climate Mitigation & Adaptation Technology", "Advanced", 10, 45, "Assessing mitigation options against cost, scale and evidence.", ["Technology assessment", "Scenario analysis", "Adaptation planning"], ["ENV-210"], ["climate-technology"]),
    ],
    programs: [
      p("climate-technology-pathway", "Climate Technology Pathway", "Advanced", "14 months part-time", "Quantify environmental impact and evaluate what actually reduces it.", ["Deploy environmental monitoring", "Produce a carbon inventory", "Analyse climate risk"], ["ENV-101", "ENV-201", "ENV-210", "ENV-301", "ENV-310"]),
    ],
  },
  // ── School of Digital Business & Innovation ────────────────────────
  {
    slug: "business-entrepreneurship",
    name: "Department of Business & Entrepreneurship",
    schoolSlug: "digital-business",
    tagline: "Turning technical capability into a working business.",
    description: "Business fundamentals, venture building, operations and go-to-market for technology companies.",
    themes: ["Business fundamentals", "Venture building", "Operations", "Go-to-market"],
    courses: [
      c("BUS-101", "Introduction to Business", "Foundation", 10, 45, "How organisations create, deliver and capture value.", ["Business models", "Operations", "Value chains"], [], [], "introduction-to-business"),
      c("BUS-201", "Digital Operations & Automation", "Intermediate", 10, 45, "Process mapping, tool selection and automating operational work.", ["Process mapping", "Automation", "Tooling"], ["BUS-101"]),
      c("BUS-210", "Venture Building & Validation", "Intermediate", 12, 50, "Problem discovery, customer evidence and viable early products.", ["Customer discovery", "Validation", "MVP scoping"], ["BUS-101"], ["technology-entrepreneurship"]),
      c("BUS-301", "Go-to-Market Strategy", "Advanced", 10, 45, "Positioning, pricing, channels and measured growth.", ["Positioning", "Pricing", "Growth metrics"], ["BUS-210"], ["technology-entrepreneurship"]),
      c("BUS-310", "Technology Leadership & Scaling", "Professional", 10, 45, "Team structure, hiring, delegation and scaling operations.", ["Org design", "Hiring", "Delegation"], ["BUS-201"], ["technology-entrepreneurship"]),
    ],
    programs: [
      p("entrepreneurship-pathway", "Technology Entrepreneurship Pathway", "Professional", "12 months part-time", "Validate, launch and scale a technology venture with evidence.", ["Validate a venture with customer evidence", "Build a go-to-market plan", "Design an operating model"], ["BUS-101", "BUS-201", "BUS-210", "BUS-301", "BUS-310"]),
    ],
  },
  {
    slug: "economics-finance",
    name: "Department of Economics & Finance",
    schoolSlug: "digital-business",
    tagline: "The quantitative logic of markets and firms.",
    description: "Micro and macroeconomics, corporate finance, quantitative methods and financial technology.",
    themes: ["Economics", "Corporate finance", "Quantitative methods", "FinTech"],
    courses: [
      c("ECN-101", "Principles of Economics", "Foundation", 10, 45, "Incentives, markets, prices and macroeconomic aggregates.", ["Micro principles", "Macro indicators", "Market analysis"], []),
      c("ECN-201", "Corporate Finance", "Intermediate", 12, 50, "Valuation, capital structure, cash flow and investment appraisal.", ["Valuation", "DCF", "Capital budgeting"], ["ECN-101"], ["fintech"]),
      c("ECN-210", "Econometrics & Quantitative Methods", "Intermediate", 12, 50, "Regression, time series and empirical work with economic data.", ["Regression", "Time series", "Empirical analysis"], ["DATA-110"], ["fintech"]),
      c("ECN-301", "Financial Technology & Payments", "Advanced", 12, 50, "Payment rails, digital assets, lending platforms and compliance.", ["Payments", "Risk & compliance", "Platform design"], ["ECN-201"], ["fintech"]),
      c("ECN-310", "Quantitative Risk & Algorithmic Trading", "Advanced", 12, 55, "Risk measures, backtesting and honest evaluation of strategies.", ["Risk metrics", "Backtesting", "Portfolio analysis"], ["ECN-210"], ["fintech"]),
    ],
    programs: [
      p("fintech-pathway", "Finance & FinTech Pathway", "Advanced", "14 months part-time", "Financial reasoning with the quantitative and engineering skill to apply it.", ["Value a business", "Run defensible econometric analysis", "Design a payments workflow"], ["ECN-101", "ECN-201", "ECN-210", "ECN-301", "ECN-310"]),
    ],
  },
  {
    slug: "product-management-innovation",
    name: "Department of Product Management & Innovation",
    schoolSlug: "digital-business",
    tagline: "Deciding what to build, and proving it was right.",
    description: "Product strategy, discovery, roadmapping, analytics and innovation management for technology organisations.",
    themes: ["Product strategy", "Discovery", "Analytics", "Innovation"],
    courses: [
      c("PRD-101", "Product Management Foundations", "Foundation", 10, 45, "Roles, discovery, prioritisation and writing usable requirements.", ["Prioritisation", "Requirements", "Stakeholders"], []),
      c("PRD-201", "Product Analytics & Experimentation", "Intermediate", 10, 45, "Instrumentation, funnels, cohorts and experiment-driven decisions.", ["Instrumentation", "Cohort analysis", "Experiments"], ["PRD-101"], ["technology-entrepreneurship"]),
      c("PRD-210", "Roadmapping & Delivery Management", "Intermediate", 10, 45, "Outcome roadmaps, dependency management and realistic commitments.", ["Roadmapping", "Forecasting", "Stakeholder management"], ["PRD-101"]),
      c("PRD-301", "Product Strategy", "Advanced", 12, 50, "Market position, differentiation, portfolio and strategic trade-offs.", ["Strategy", "Competitive analysis", "Portfolio"], ["PRD-210"]),
      c("PRD-310", "Innovation Management", "Professional", 8, 35, "Running structured innovation programmes and killing bad bets early.", ["Innovation portfolio", "Stage gates", "Evidence review"], ["PRD-301"], ["technology-entrepreneurship"]),
    ],
    programs: [
      p("product-leadership-pathway", "Product Leadership Pathway", "Professional", "12 months part-time", "Decide, defend and measure product direction.", ["Write a defensible product strategy", "Run product experiments", "Manage an outcome roadmap"], ["PRD-101", "PRD-201", "PRD-210", "PRD-301", "PRD-310"]),
    ],
  },
  // ── School of Humanities, Society & Learning ───────────────────────
  {
    slug: "psychology-cognitive-science",
    name: "Department of Psychology & Cognitive Science",
    schoolSlug: "humanities-society",
    tagline: "How minds perceive, learn and decide.",
    description: "Cognition, perception, memory, decision making and research methods applied to technology use.",
    themes: ["Cognition", "Perception", "Decision making", "Research methods"],
    courses: [
      c("PSY-101", "Introduction to Psychology", "Foundation", 10, 45, "Perception, memory, learning and behaviour as studied evidence.", ["Cognitive basics", "Study design literacy", "Behaviour"], []),
      c("PSY-201", "Cognitive Science", "Intermediate", 10, 45, "Attention, mental models and information processing.", ["Attention", "Mental models", "Cognitive load"], ["PSY-101"], ["human-ai-interaction"]),
      c("PSY-210", "Research Methods & Statistics for Behaviour", "Intermediate", 10, 45, "Designing studies and analysing behavioural data honestly.", ["Study design", "Statistics", "Ethics"], ["PSY-101"]),
      c("PSY-301", "Human Factors & Cognitive Engineering", "Advanced", 10, 45, "Error, workload and designing for people under real conditions.", ["Human factors", "Error analysis", "Workload"], ["PSY-201"], ["human-ai-interaction"]),
      c("PSY-310", "Psychology of Human-AI Interaction", "Advanced", 10, 45, "Trust, automation bias, reliance and delegation to machines.", ["Trust calibration", "Automation bias", "Evaluation"], ["PSY-201"], ["human-ai-interaction"]),
    ],
    programs: [
      p("cognitive-science-pathway", "Cognitive Science Pathway", "Advanced", "12 months part-time", "Understand people well enough to design and evaluate for them.", ["Design a behavioural study", "Analyse cognitive load", "Evaluate human-AI reliance"], ["PSY-101", "PSY-201", "PSY-210", "PSY-301", "PSY-310"]),
    ],
  },
  {
    slug: "philosophy-ethics-society",
    name: "Department of Philosophy, Ethics & Society",
    schoolSlug: "humanities-society",
    tagline: "Reasoned argument about what technology should do.",
    description: "Logic, applied ethics, technology policy and the social consequences of engineering decisions.",
    themes: ["Logic", "Applied ethics", "Policy", "Society"],
    courses: [
      c("PHI-101", "Logic & Critical Reasoning", "Foundation", 8, 35, "Argument structure, fallacies and disciplined reasoning.", ["Formal logic", "Argument analysis", "Critical writing"], []),
      c("PHI-201", "Ethics of Technology", "Intermediate", 10, 45, "Privacy, autonomy, harm and responsibility in technical work.", ["Ethical frameworks", "Case analysis", "Responsibility"], ["PHI-101"], ["human-ai-interaction"]),
      c("PHI-210", "Technology Policy & Regulation", "Intermediate", 10, 45, "How rules are made, and how they shape what engineers may build.", ["Policy literacy", "Regulatory analysis", "Compliance thinking"], ["PHI-201"]),
      c("PHI-301", "AI Ethics & Governance", "Advanced", 10, 45, "Fairness, accountability, transparency and governance in practice.", ["AI governance", "Impact assessment", "Auditing"], ["PHI-201"], ["human-ai-interaction", "ai-for-healthcare"]),
      c("PHI-310", "Technology, Development & Global Society", "Advanced", 8, 35, "Technology in unequal contexts, with African and global South cases.", ["Development context", "Equity analysis", "Case study method"], ["PHI-201"]),
    ],
    programs: [
      p("ethics-society-pathway", "Technology Ethics & Society Pathway", "Advanced", "10 months part-time", "Argue clearly about technology and turn that into governance.", ["Analyse an ethical case", "Write an impact assessment", "Draft a governance policy"], ["PHI-101", "PHI-201", "PHI-210", "PHI-301", "PHI-310"]),
    ],
  },
  {
    slug: "communication-writing",
    name: "Department of Communication & Writing",
    schoolSlug: "humanities-society",
    tagline: "Technical work that other people can understand.",
    description: "Technical writing, documentation, presentation and public communication of complex work.",
    themes: ["Technical writing", "Documentation", "Presentation", "Public communication"],
    courses: [
      c("COM-101", "Academic & Technical Writing", "Foundation", 8, 35, "Structure, clarity, citation and revising your own drafts.", ["Structure", "Clarity", "Citation"], []),
      c("COM-201", "Documentation Engineering", "Intermediate", 10, 45, "Reference, tutorial and explanation docs treated as a product.", ["Docs-as-code", "Information architecture", "Editing"], ["COM-101"]),
      c("COM-210", "Presenting Technical Work", "Intermediate", 8, 35, "Talks, demos and defending decisions in front of an audience.", ["Presentation", "Demo craft", "Q&A handling"], ["COM-101"]),
      c("COM-301", "Research Communication & Publication", "Advanced", 10, 45, "Writing a paper, a case study or a technical report for publication.", ["Research writing", "Peer review", "Reporting"], ["COM-201"]),
      c("COM-310", "Science & Technology Communication", "Advanced", 8, 35, "Explaining technical work to non-specialists without distorting it.", ["Public writing", "Analogy craft", "Accuracy"], ["COM-201"]),
    ],
    programs: [
      p("communication-pathway", "Technical Communication Pathway", "Advanced", "10 months part-time", "Write, document and present technical work to a professional standard.", ["Produce a documentation set", "Deliver a technical talk", "Write a publishable report"], ["COM-101", "COM-201", "COM-210", "COM-301", "COM-310"]),
    ],
  },
  {
    slug: "education-learning-sciences",
    name: "Department of Education & Learning Sciences",
    schoolSlug: "humanities-society",
    tagline: "How people actually learn difficult things.",
    description: "Learning science, curriculum design, assessment and educational technology built on evidence.",
    themes: ["Learning science", "Curriculum design", "Assessment", "EdTech"],
    courses: [
      c("EDU-101", "Foundations of Learning Science", "Foundation", 10, 45, "Memory, retrieval practice, spacing and what evidence supports.", ["Retrieval practice", "Spacing", "Cognitive load"], []),
      c("EDU-201", "Curriculum & Instructional Design", "Intermediate", 10, 45, "Outcomes, sequencing and designing a course backwards from mastery.", ["Backward design", "Sequencing", "Outcome writing"], ["EDU-101"]),
      c("EDU-210", "Assessment & Mastery Measurement", "Intermediate", 10, 45, "Writing valid assessments and measuring mastery rather than recall.", ["Assessment design", "Rubrics", "Validity"], ["EDU-201"]),
      c("EDU-301", "Educational Technology Engineering", "Advanced", 12, 50, "Building learning platforms, analytics and adaptive experiences.", ["Learning analytics", "Adaptive systems", "Platform design"], ["EDU-201"]),
      c("EDU-310", "Inclusive & Accessible Learning Design", "Advanced", 8, 35, "Multiple routes to one standard: accessibility, language and support.", ["Universal design", "Accessibility", "Differentiation"], ["EDU-201"], ["human-ai-interaction"]),
    ],
    programs: [
      p("learning-sciences-pathway", "Learning Sciences Pathway", "Advanced", "12 months part-time", "Design instruction and assessment that produce demonstrable mastery.", ["Design a course backwards from outcomes", "Write valid assessments", "Build inclusive learning routes"], ["EDU-101", "EDU-201", "EDU-210", "EDU-301", "EDU-310"]),
    ],
  },
];

export const interdisciplinaryPrograms: InterdisciplinaryProgram[] = [
  {
    slug: "ai-for-healthcare",
    name: "AI for Healthcare",
    summary: "Clinical machine learning built to survive validation, regulation and real clinical workflow.",
    level: "Advanced",
    duration: "12 months part-time",
    departments: ["ai-machine-learning", "biomedical-health-technology", "philosophy-ethics-society"],
    outcomes: ["Validate a clinical prediction model", "Integrate health data standards", "Document safety and governance"],
    courses: ["AIML-101", "BMT-101", "BMT-310", "BMT-301", "PHI-301"],
  },
  {
    slug: "computational-biology",
    name: "Computational Biology",
    summary: "Genomics and systems biology approached as a computational discipline.",
    level: "Advanced",
    duration: "12 months part-time",
    departments: ["biology-computational-biology", "data-science-statistics", "ai-machine-learning"],
    outcomes: ["Build reproducible bioinformatics pipelines", "Analyse genomic variation", "Apply machine learning to biological data"],
    courses: ["BIO-101", "BIO-210", "BIO-301", "BIO-310", "DATA-110"],
  },
  {
    slug: "agricultural-robotics",
    name: "Agricultural Robotics",
    summary: "Autonomous machines and sensing applied to farming systems.",
    level: "Advanced",
    duration: "12 months part-time",
    departments: ["agriculture-food-technology", "robotics-autonomous-systems", "ai-machine-learning"],
    outcomes: ["Prototype a field robot", "Build crop vision pipelines", "Analyse agricultural sensor data"],
    courses: ["AGR-101", "AGR-201", "AGR-301", "ROB-201", "ROB-301"],
  },
  {
    slug: "climate-technology",
    name: "Climate Technology",
    summary: "Measure environmental impact and engineer credible reductions.",
    level: "Advanced",
    duration: "12 months part-time",
    departments: ["environmental-climate-technology", "energy-renewables", "data-science-statistics"],
    outcomes: ["Produce a carbon inventory", "Size a renewable system", "Model climate risk"],
    courses: ["ENV-101", "ENV-210", "ENV-301", "ENR-201", "ENR-310"],
  },
  {
    slug: "human-ai-interaction",
    name: "Human-AI Interaction",
    summary: "Designing, explaining and evaluating systems people must decide whether to trust.",
    level: "Advanced",
    duration: "10 months part-time",
    departments: ["design-hci", "psychology-cognitive-science", "ai-machine-learning"],
    outcomes: ["Design interfaces for probabilistic systems", "Measure trust and reliance", "Evaluate explanations"],
    courses: ["HCI-201", "HCI-310", "PSY-310", "AIML-220", "PHI-301"],
  },
  {
    slug: "technology-entrepreneurship",
    name: "Technology Entrepreneurship",
    summary: "Build the product and the business around it, with evidence at each step.",
    level: "Professional",
    duration: "10 months part-time",
    departments: ["business-entrepreneurship", "product-management-innovation", "web-product-engineering"],
    outcomes: ["Validate a venture", "Ship a first product", "Plan a measured go-to-market"],
    courses: ["BUS-210", "BUS-301", "PRD-201", "PRD-310", "WEB-310"],
  },
  {
    slug: "autonomous-systems",
    name: "Autonomous Systems",
    summary: "Perception, planning, control and assurance for machines that operate unattended.",
    level: "Advanced",
    duration: "14 months part-time",
    departments: ["robotics-autonomous-systems", "ai-machine-learning", "mechanical-mechatronics"],
    outcomes: ["Integrate a full autonomy stack", "Evaluate autonomous behaviour", "Argue a safety case"],
    courses: ["ROB-201", "ROB-210", "ROB-301", "AIML-320", "MEC-301"],
  },
  {
    slug: "fintech",
    name: "FinTech",
    summary: "Financial systems engineering: payments, risk and quantitative analysis.",
    level: "Advanced",
    duration: "12 months part-time",
    departments: ["economics-finance", "software-engineering", "data-science-statistics"],
    outcomes: ["Design a payments workflow", "Model financial risk", "Run defensible quantitative analysis"],
    courses: ["ECN-201", "ECN-301", "ECN-310", "DATA-210", "SE-201"],
  },
  {
    slug: "cybersecurity-engineering",
    name: "Cybersecurity Engineering",
    summary: "Security built into software and infrastructure rather than bolted on afterwards.",
    level: "Advanced",
    duration: "12 months part-time",
    departments: ["cybersecurity", "software-engineering", "cloud-distributed-systems"],
    outcomes: ["Secure a software delivery pipeline", "Harden cloud infrastructure", "Respond to an incident"],
    courses: ["SEC-201", "SEC-301", "SEC-310", "SE-310", "MOB-301"],
  },
  {
    slug: "smart-cities",
    name: "Smart Cities",
    summary: "Instrumented urban systems, from sensors and energy to digital twins and governance.",
    level: "Advanced",
    duration: "12 months part-time",
    departments: ["architecture-smart-cities", "environmental-climate-technology", "energy-renewables"],
    outcomes: ["Analyse urban sensor data", "Model district energy", "Build and govern a digital twin"],
    courses: ["ARC-201", "ARC-301", "ARC-310", "ENV-201", "ENR-301"],
  },
];

// ── selectors ───────────────────────────────────────────────────────
export const getDepartment = (slug: string) => departments.find((d) => d.slug === slug);
export const departmentsBySchool = (schoolSlug: string) =>
  departments.filter((d) => d.schoolSlug === schoolSlug);
export const allUniCourses: UniCourse[] = departments.flatMap((d) => d.courses);
export const getUniCourse = (code: string) => allUniCourses.find((x) => x.code === code);
export const departmentOfCourse = (code: string) =>
  departments.find((d) => d.courses.some((x) => x.code === code));
export const allDeptPrograms = departments.flatMap((d) =>
  d.programs.map((prog) => ({ ...prog, departmentSlug: d.slug, schoolSlug: d.schoolSlug })),
);
export const getInterdisciplinary = (slug: string) =>
  interdisciplinaryPrograms.find((x) => x.slug === slug);
export const interdisciplinaryForDepartment = (deptSlug: string) =>
  interdisciplinaryPrograms.filter((x) => x.departments.includes(deptSlug));
export const courseCountBySchool = (schoolSlug: string) =>
  departmentsBySchool(schoolSlug).reduce((n, d) => n + d.courses.length, 0);
export const programCountBySchool = (schoolSlug: string) =>
  departmentsBySchool(schoolSlug).reduce((n, d) => n + d.programs.length, 0);

export const universityStats = {
  schools: 11,
  departments: departments.length,
  programs: allDeptPrograms.length + interdisciplinaryPrograms.length,
  courses: allUniCourses.length,
};

export const MASTERY_STATEMENT =
  "LEARN → BUILD → PROVE → RESEARCH → INNOVATE. At Scholars University you advance by demonstrating mastery, building real work, proving it under review, researching what is not yet known and turning it into something useful — not by collecting a paper credential.";
