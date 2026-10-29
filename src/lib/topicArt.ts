export type TopicKind =
  | "code"
  | "data"
  | "ai"
  | "security"
  | "web"
  | "hardware"
  | "collaboration"
  | "lab"
  | "math"
  | "science"
  | "business";

const RULES: [TopicKind, RegExp][] = [
  ["security", /cyber|secur|crypt|privacy|forensic/],
  ["hardware", /robot|\biot\b|hardware|embedded|electronic|electrical|mechatron|computer architect|aerospace|energy|engineering & applied/],
  ["ai", /\bai\b|artificial|machine learning|\bml\b|neural|deep learning|vision|nlp|language model|intelligen/],
  ["data", /data|statist|analytic|pandas|numpy|visuali|probab/],
  ["math", /math|algebra|calculus|linear|discrete/],
  ["science", /biolog|physic|chem|health|life|climate|environment|agricult|quantum/],
  ["business", /business|entrepren|finance|econom|manage|market|strategy|leadership|founder/],
  ["collaboration", /humanit|societ|psycholog|philosoph|communicat|education|communit|career|admission|collab|team|faculty/],
  ["code", /python|program|software|code|algorithm|develop|computer science/],
  ["web", /\bweb|front|html|css|javascript|\bux\b|mobile|\bapps?\b|interface|product|design/],
  ["hardware", /cloud|devops|network|operating system|distributed/],
  ["lab", /lab|research|project|capstone|studio|build/],
];

/** Pick an illustration for a course, program or school from its descriptive text. */
export const topicFor = (...text: (string | null | undefined)[]): TopicKind => {
  const s = text.filter(Boolean).join(" ").toLowerCase();
  for (const [kind, re] of RULES) if (re.test(s)) return kind;
  return "code";
};
