/** One discipline-relevant teaching diagram per school, shared with the lessons that teach it. */
export const SCHOOL_FIGURES: Record<string, { id: string; lead: string; lesson: string }> = {
  "artificial-intelligence": { id: "neural-network", lead: "From Mathematics for Machine Learning, Lesson 7", lesson: "the chain rule and backpropagation" },
  "engineering-technology": { id: "processor-cycle", lead: "From Python for AI, Lesson 8", lesson: "from loops to vectorised code" },
  "software-engineering": { id: "processor-cycle", lead: "From Python for AI, Lesson 8", lesson: "from loops to vectorised code" },
  "robotics-iot": { id: "processor-cycle", lead: "From Python for AI, Lesson 8", lesson: "from loops to vectorised code" },
  sciences: { id: "normal-distribution", lead: "From Mathematics for Machine Learning, Lesson 9", lesson: "random variables and distributions" },
  "data-cybersecurity": { id: "normal-distribution", lead: "From Mathematics for Machine Learning, Lesson 9", lesson: "random variables and distributions" },
};

