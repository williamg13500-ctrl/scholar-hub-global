import type { InteractiveLessonData } from "@/components/lesson/InteractiveLesson";

export const howAWebsiteWorks: InteractiveLessonData = {
  id: "how-a-website-works",
  title: "How a Website Works",
  level: "Complete beginner",
  intro:
    "A short sample lesson. Every website you visit relies on a few parts working together. By the end you will be able to name them and describe how they talk to each other.",
  objectives: [
    "Identify the browser, the server and the database.",
    "Explain the request–response cycle in plain language.",
    "Understand why applications use databases.",
    "Distinguish between HTML, CSS and JavaScript.",
  ],
  sections: [
    {
      id: "parts",
      heading: "1. The three main parts",
      paragraphs: [
        "Browser: the app you use to visit websites, such as Chrome, Safari, Firefox or Edge. It displays content, runs JavaScript, lets you interact with the page and communicates with servers.",
        "Server: a computer or software service that responds to requests. It may process a request — for example, checking what you asked for — and return data or a page.",
        "Database: a system that stores and organises information. A university application might store course information, assignments and student profiles. Access to that information must be restricted so only the right people can see it.",
      ],
      example: "Example: you type a university address into your browser. The browser asks that university's server for the homepage.",
    },
    {
      id: "cycle",
      heading: "2. The request–response cycle",
      paragraphs: [
        "1) You open a page or take an action. 2) The browser requests a resource or data when needed. 3) The server processes the request. 4) The server may query or update a database. 5) The server returns a response. 6) The browser displays the result.",
        "This is a simplified model. Real applications may also use caches, APIs, content delivery networks (CDNs) and authentication checks along the way.",
      ],
      example: "Example: pressing \"Search\" on a course page sends a request; the server finds matching courses and sends them back for the browser to show.",
    },
    {
      id: "databases",
      heading: "3. Why databases are used",
      paragraphs: [
        "Without a database, a server would have nowhere organised to keep information that changes — new courses, submitted assignments, updated profiles.",
        "A database lets the server find, add and update records quickly. It also makes it possible to enforce rules about who may read or change each record.",
      ],
      example: "Example: when a course's schedule changes, staff update one record and every visitor sees the new schedule.",
    },
    {
      id: "frontend",
      heading: "4. HTML, CSS and JavaScript",
      paragraphs: [
        "HTML defines structure and content — like the walls, rooms and doors of a house.",
        "CSS controls visual presentation — like the paint, furniture and design choices.",
        "JavaScript adds behaviour — like the light switches and controls that make things respond when you use them.",
      ],
      example: "Example: a course card's title is HTML, its colours and spacing are CSS, and the button that expands its description uses JavaScript.",
    },
  ],
  diagramSteps: [
    { label: "User opens page", active: ["browser"], flow: null, text: "You type an address or click a link. The browser gets ready to fetch the page." },
    { label: "Browser sends request", active: ["browser", "server"], flow: "b-s", text: "The browser sends a request across the internet to the server." },
    { label: "Server processes request", active: ["server"], flow: null, text: "The server works out what was asked for and what to send back." },
    { label: "Server may query database", active: ["server", "database"], flow: "s-d", text: "If information is needed — such as course details — the server asks the database for it." },
    { label: "Server returns response", active: ["server", "browser"], flow: "s-b", text: "The server sends a response (a page or data) back to the browser." },
    { label: "Browser displays result", active: ["browser"], flow: null, text: "The browser turns the response into the page you see and can interact with." },
  ],
  experiment: {
    question: "What happens when you open a website?",
    options: [
      {
        id: "static",
        label: "A. A static page",
        steps: [
          "The browser requests the page.",
          "The server returns the HTML and its resources (styles, images, scripts).",
          "The browser displays the page.",
        ],
      },
      {
        id: "data",
        label: "B. A page that needs server data",
        steps: [
          "The browser loads the page.",
          "The page requests course information.",
          "The server processes the request and may query the database.",
          "The response returns to the browser.",
          "The browser displays the course details.",
        ],
      },
    ],
    note: "This is a simplified model for learning. Nothing here connects to real services or runs code.",
  },
  quiz: [
    {
      id: "q1",
      prompt: "Which application do you use to open a website?",
      options: ["Browser", "Database", "Spreadsheet", "Text editor"],
      correct: 0,
      explanation: "The browser displays website content and lets you interact with it.",
    },
    {
      id: "q2",
      prompt: "What is the typical role of a server?",
      options: [
        "Displaying pixels on your screen",
        "Processing requests and returning responses",
        "Storing your browser bookmarks",
        "Styling the colours of a page",
      ],
      correct: 1,
      explanation: "Servers can run application logic and retrieve information before sending a response.",
    },
    {
      id: "q3",
      prompt: "Why does an application use a database?",
      options: [
        "To make pages load animations",
        "To replace the need for a server",
        "To organise and retrieve information such as course records",
        "To automatically make data public",
      ],
      correct: 2,
      explanation: "Databases organise and retrieve information. Access controls are still needed to protect it.",
    },
    {
      id: "q4",
      prompt: "Which technology defines a page's structure and content?",
      options: ["CSS", "HTML", "JavaScript", "SQL"],
      correct: 1,
      explanation: "HTML defines structure and content; CSS controls presentation and JavaScript adds behaviour.",
    },
  ],
  challenge: {
    prompt:
      "Final challenge: you click a course on a university website. Which parts happen in the browser, and which may require a server request?",
    answer:
      "In the browser: registering your click, showing a loading state, and drawing the course page once data arrives. May need the server: fetching the course's details (title, schedule, description), which the server may read from the database before responding.",
  },
  recap: [
    "The browser shows pages and talks to servers.",
    "Servers process requests and return responses.",
    "Databases store and organise information, with restricted access.",
    "HTML = structure, CSS = presentation, JavaScript = behaviour.",
  ],
  completionMessage:
    "Lesson complete! You can now explain the basic components of a website and how they communicate.",
  continueTo: { href: "/courses", label: "Continue learning — browse courses" },
};
