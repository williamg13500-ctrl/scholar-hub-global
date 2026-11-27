/**
 * Reference faculty directory.
 *
 * IMPORTANT: Everyone listed here is a publicly recognised scholar included as a
 * REFERENCE / DISTINGUISHED SCHOLAR entry. Inclusion does NOT imply employment,
 * endorsement, partnership or any appointment at SCHOLARS UNIVERSITY. Only records with
 * relationshipStatus === "Scholars University Faculty" represent an actual appointment,
 * and none exist yet. All details come from the linked official public profile.
 */

export type RelationshipStatus =
  | "Reference Faculty"
  | "Distinguished Scholar"
  | "Guest Lecturer Candidate"
  | "Scholars University Faculty";

export interface FacultyProfile {
  id: string;
  slug: string;
  name: string;
  title: string;
  affiliation: string;
  region: "Africa" | "North America" | "Europe" | "Asia" | "Global";
  country: string;
  expertise: string[];
  bio: string;
  profileUrl: string;
  verificationUrls?: string[];
  relationshipStatus: RelationshipStatus;
  schools: string[];
  courses: string[];
  lectureTopics: string[];
}

export const FACULTY_NOTICE =
  "Profiles shown here are distinguished scholars and reference / guest-lecture candidates unless explicitly marked as SCHOLARS UNIVERSITY faculty. Inclusion does not imply employment, endorsement or partnership. Every entry links to the scholar's official public profile.";

export const faculty: FacultyProfile[] = [
  {
    id: "fei-fei-li",
    slug: "fei-fei-li",
    name: "Fei-Fei Li",
    title: "Professor of Computer Science, Stanford University",
    affiliation: "Stanford University",
    region: "North America",
    country: "United States",
    expertise: ["Artificial Intelligence", "Computer Vision", "Human-Centered AI"],
    bio:
      "Fei-Fei Li is a professor of computer science at Stanford University, known for her work in computer vision and human-centered artificial intelligence. Details per her official Stanford Engineering profile.",
    profileUrl: "https://engineering.stanford.edu/people/fei-fei-li",
    relationshipStatus: "Distinguished Scholar",
    schools: ["artificial-intelligence", "data-cybersecurity"],
    courses: ["deep-learning", "responsible-ai"],
    lectureTopics: ["Computer vision foundations", "Human-centered AI design", "Datasets and benchmarks"],
  },
  {
    id: "daniela-rus",
    slug: "daniela-rus",
    name: "Daniela Rus",
    title: "Director, MIT CSAIL",
    affiliation: "Massachusetts Institute of Technology (CSAIL)",
    region: "North America",
    country: "United States",
    expertise: ["Robotics", "Artificial Intelligence", "Mobile Computing"],
    bio:
      "Daniela Rus is Director of the MIT Computer Science and Artificial Intelligence Laboratory, working on robotics, artificial intelligence and mobile computing. Details per her official MIT CSAIL profile.",
    profileUrl: "https://www.csail.mit.edu/person/daniela-rus",
    relationshipStatus: "Distinguished Scholar",
    schools: ["robotics-iot", "artificial-intelligence"],
    courses: ["robot-control-systems", "robotic-perception"],
    lectureTopics: ["Robot autonomy", "Distributed robot systems", "Robots and society"],
  },
  {
    id: "yoshua-bengio",
    slug: "yoshua-bengio",
    name: "Yoshua Bengio",
    title: "Full Professor of Computer Science, Université de Montréal",
    affiliation: "Université de Montréal",
    region: "North America",
    country: "Canada",
    expertise: ["Deep Learning", "Artificial Intelligence", "AI Safety"],
    bio:
      "Yoshua Bengio is a full professor in the Department of Computer Science and Operations Research at Université de Montréal and a foundational contributor to deep learning. Details per his official personal academic site.",
    profileUrl: "https://yoshuabengio.org/en",
    relationshipStatus: "Distinguished Scholar",
    schools: ["artificial-intelligence"],
    courses: ["deep-learning", "applied-machine-learning", "responsible-ai"],
    lectureTopics: ["Representation learning", "Sequence models", "Risks of advanced AI"],
  },
  {
    id: "vukosi-marivate",
    slug: "vukosi-marivate",
    name: "Vukosi Marivate",
    title: "Professor of Computer Science; ABSA UP Chair of Data Science",
    affiliation: "University of Pretoria",
    region: "Africa",
    country: "South Africa",
    expertise: ["Machine Learning", "Natural Language Processing", "Data Science for Development"],
    bio:
      "Vukosi Marivate is a professor of computer science and the ABSA UP Chair of Data Science at the University of Pretoria, working on machine learning, natural language processing and data science applied to African contexts. Details per his official University of Pretoria staff profile.",
    profileUrl: "https://www.cs.up.ac.za/user/vmarivate/",
    verificationUrls: ["https://www.up.ac.za/afridsai/staff", "https://www.up.ac.za/news/ups-prof-vukosi-marivate-marks-six-years-absa-chair-of-data-science"],
    relationshipStatus: "Distinguished Scholar",
    schools: ["artificial-intelligence", "data-cybersecurity"],
    courses: ["applied-machine-learning", "llm-engineering", "data-analysis-foundations"],
    lectureTopics: ["NLP for low-resource languages", "Applied ML for public data", "Responsible data science"],
  },
  {
    id: "nelishia-pillay",
    slug: "nelishia-pillay",
    name: "Nelishia Pillay",
    title: "Professor of Computer Science; NRF/DSI SARChI Chair in AI for Sustainable Development; MultiChoice Joint Chair in Machine Learning",
    affiliation: "University of Pretoria",
    region: "Africa",
    country: "South Africa",
    expertise: ["Machine Learning", "AI for Sustainable Development", "Optimisation"],
    bio:
      "Nelishia Pillay is a Professor in the Department of Computer Science at the University of Pretoria. She holds the NRF/DSI SARChI Chair in Artificial Intelligence for Sustainable Development and the MultiChoice Joint Chair in Machine Learning. Details per her official University of Pretoria staff profile and institutional research-chair pages.",
    profileUrl: "https://www.cs.up.ac.za/user/npillay",
    verificationUrls: ["https://www.up.ac.za/news/womenofup-how-prof-nelishia-pillay-using-power-of-ai-solve-real-world-problems"],
    relationshipStatus: "Distinguished Scholar",
    schools: ["artificial-intelligence", "digital-business"],
    courses: ["applied-machine-learning", "ai-for-business-leaders"],
    lectureTopics: ["AI for sustainable development", "Optimisation and search", "Hyper-heuristics"],
  },
  {
    id: "deshen-moodley",
    slug: "deshen-moodley",
    name: "Deshen Moodley",
    title: "Associate Professor; DSI/NRF-UCT SARChI Research Chair in AI Systems",
    affiliation: "University of Cape Town",
    region: "Africa",
    country: "South Africa",
    expertise: ["AI Systems", "Knowledge Representation", "Decision Support"],
    bio:
      "Deshen Moodley is an associate professor at the University of Cape Town and holds the DSI/NRF-UCT SARChI Research Chair in Artificial Intelligence Systems. Details per his official UCT profile.",
    profileUrl: "https://www.uct.ac.za/contacts/deshen-moodley",
    verificationUrls: ["https://eraonline.uct.ac.za/converis/portal/detail/Person/20499626"],
    relationshipStatus: "Distinguished Scholar",
    schools: ["artificial-intelligence", "software-engineering"],
    courses: ["ai-agents", "system-design"],
    lectureTopics: ["Designing AI systems", "Knowledge representation", "Decision support architectures"],
  },
  {
    id: "geoff-nitschke",
    slug: "geoff-nitschke",
    name: "Geoff Nitschke",
    title: "Associate Professor of Computer Science",
    affiliation: "University of Cape Town",
    region: "Africa",
    country: "South Africa",
    expertise: ["Evolutionary Machine Learning", "Robotics", "Artificial Life"],
    bio:
      "Geoff Nitschke is an associate professor at the University of Cape Town working on evolutionary machine learning and robotics. Details per his official UCT profile.",
    profileUrl: "https://neuroscience.uct.ac.za/contacts/geoff-nitschke",
    relationshipStatus: "Distinguished Scholar",
    schools: ["robotics-iot", "artificial-intelligence"],
    courses: ["robot-control-systems", "applied-machine-learning"],
    lectureTopics: ["Evolutionary algorithms", "Collective robotics", "Adaptive controllers"],
  },
  {
    id: "benjamin-rosman",
    slug: "benjamin-rosman",
    name: "Benjamin Rosman",
    title: "Professor, School of Computer Science and Applied Mathematics",
    affiliation: "University of the Witwatersrand",
    region: "Africa",
    country: "South Africa",
    expertise: ["Robotics", "Reinforcement Learning", "Decision Making"],
    bio:
      "Benjamin Rosman works on robotics, reinforcement learning and machine decision making at the University of the Witwatersrand. Details per his official Wits profile.",
    profileUrl: "https://www.wits.ac.za/people/academic-a-z-listing/r/benjaminrosman1witsacza/",
    relationshipStatus: "Distinguished Scholar",
    schools: ["robotics-iot", "artificial-intelligence"],
    courses: ["ai-agents", "robot-control-systems"],
    lectureTopics: ["Reinforcement learning", "Skill transfer in robots", "Sequential decision making"],
  },
];

export const getFaculty = (slug: string) => faculty.find((f) => f.slug === slug);
export const facultyBySchool = (schoolSlug: string) =>
  faculty.filter((f) => f.schools.includes(schoolSlug));
export const facultyForCourse = (courseSlug: string) =>
  faculty.filter((f) => f.courses.includes(courseSlug)).slice(0, 3);
export const facultyRegions = ["Africa", "North America", "Europe", "Asia", "Global"] as const;
export const allExpertise = Array.from(new Set(faculty.flatMap((f) => f.expertise))).sort();
