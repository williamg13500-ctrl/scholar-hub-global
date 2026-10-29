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
  ["security", /cyber|secur|crypt|privacy|forensic|network defen/],
  ["ai", /\bai\b|artificial|machine learning|\bml\b|neural|deep learning|robot|vision|nlp|language model|intelligen/],
  ["data", /data|statist|analytic|pandas|numpy|visuali|probab/],
  ["web", /web|front|html|css|javascript|product|ux|design|mobile|app\b/],
  ["hardware", /hardware|iot|embedded|electronic|computer architect|systems|operating|cloud|devops|network/],
  ["math", /math|algebra|calculus|linear|discrete/],
  ["science", /biolog|physic|chem|health|climate|environment|energy/],
  ["business", /business|entrepren|finance|econom|manage|market|strategy|leadership/],
  ["lab", /lab|research|project|capstone|studio|build/],
  ["collaboration", /communit|career|admission|collab|team|lectur|faculty/],
  ["code", /python|program|software|code|comput|engineer|algorithm|develop/],
];

/** Pick an illustration for a course, program or school from its descriptive text. */
export const topicFor = (...text: (string | null | undefined)[]): TopicKind => {
  const s = text.filter(Boolean).join(" ").toLowerCase();
  for (const [kind, re] of RULES) if (re.test(s)) return kind;
  return "code";
};
