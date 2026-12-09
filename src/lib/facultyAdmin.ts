import { z } from "zod";
import type { FacultyProfile, RelationshipStatus } from "@/data/faculty";

/** Client-side mirror of the database CHECK constraints on faculty_members / faculty_lectures. */
export const RELATIONSHIP_STATUSES: RelationshipStatus[] = [
  "Reference Faculty",
  "Distinguished Scholar",
  "Guest Lecturer Candidate",
  "Scholars University Faculty",
];
export const REGIONS = ["Africa", "North America", "Europe", "Asia", "Global"] as const;

const slug = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(80, "Slug must be 80 characters or fewer")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");
const httpsUrl = z.string().trim().max(500, "URL is too long").regex(/^https:\/\//, "Must start with https://").url("Enter a valid URL");
const optionalUrl = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(httpsUrl.nullable());

export const facultySchema = z.object({
  slug,
  name: z.string().trim().min(2, "Name is required").max(120),
  title: z.string().trim().min(2, "Public title is required").max(160),
  affiliation: z.string().trim().min(2, "Affiliation is required").max(160),
  region: z.enum(REGIONS),
  country: z.string().trim().max(80).default(""),
  expertise: z.array(z.string().trim().min(1).max(60)).max(12, "At most 12 expertise tags"),
  bio: z.string().trim().min(20, "Bio must be at least 20 characters").max(2000),
  profile_url: httpsUrl,
  relationship_status: z.enum(RELATIONSHIP_STATUSES as [RelationshipStatus, ...RelationshipStatus[]]),
  school_slugs: z.array(z.string().trim().min(1)).max(20),
  published: z.boolean(),
});
export type FacultyInput = z.infer<typeof facultySchema>;

export const lectureSchema = z.object({
  slug,
  title: z.string().trim().min(3, "Title is required").max(160),
  summary: z.string().trim().min(20, "Summary must be at least 20 characters").max(600),
  topic: z.string().trim().min(2, "Topic is required").max(80),
  faculty_id: z.string().uuid().nullable(),
  course_id: z.string().uuid().nullable(),
  video_url: optionalUrl,
  source_url: optionalUrl,
  license: z
    .string()
    .trim()
    .max(120)
    .transform((v) => (v === "" ? null : v)),
  duration_minutes: z.number().int().min(1).max(600).nullable(),
  published: z.boolean(),
}).superRefine((lecture, ctx) => {
  if (lecture.published && !lecture.course_id) {
    ctx.addIssue({ code: "custom", path: ["course_id"], message: "Choose a course before publishing this lecture" });
  }
});
export type LectureInput = z.infer<typeof lectureSchema>;

export const splitTags = (s: string) =>
  s
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** First validation message, safe to show users (never raw DB errors). */
export const firstIssue = (e: z.ZodError) => e.issues[0]?.message ?? "Please check the form";

export const friendlyDbError = (err: unknown) => {
  if (!err) return "Something went wrong. Please try again.";
  const code = (err as { code?: string }).code;
  if (code === "23505") return "That slug is already in use. Choose another.";
  if (code === "23514") return "One of the fields is not in an accepted format.";
  if (code === "42501") return "You do not have permission to make this change.";
  return "The change could not be saved. Please try again.";
};

export interface FacultyRow {
  id: string;
  slug: string;
  name: string;
  title: string;
  affiliation: string;
  region: string;
  country: string;
  expertise: string[];
  bio: string;
  profile_url: string;
  relationship_status: string;
  school_slugs: string[];
  published: boolean;
}

export const rowToProfile = (r: FacultyRow): FacultyProfile => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  title: r.title,
  affiliation: r.affiliation,
  region: (REGIONS as readonly string[]).includes(r.region) ? (r.region as FacultyProfile["region"]) : "Global",
  country: r.country,
  expertise: r.expertise ?? [],
  bio: r.bio,
  profileUrl: r.profile_url,
  relationshipStatus: (RELATIONSHIP_STATUSES as string[]).includes(r.relationship_status)
    ? (r.relationship_status as RelationshipStatus)
    : "Reference Faculty",
  schools: r.school_slugs ?? [],
  courses: [],
  lectureTopics: [],
});

/** Static verified reference entries plus published database records; a database record overrides the same slug. */
export const mergeFaculty = (staticList: FacultyProfile[], rows: FacultyRow[]): FacultyProfile[] => {
  const published = rows.filter((r) => r.published).map(rowToProfile);
  const bySlug = new Map(published.map((p) => [p.slug, p]));
  const merged = staticList.map((s) => {
    const db = bySlug.get(s.slug);
    if (!db) return s;
    bySlug.delete(s.slug);
    return { ...db, courses: s.courses, lectureTopics: s.lectureTopics };
  });
  return [...merged, ...bySlug.values()];
};

/** Only https URLs are rendered as links from admin-entered data. */
export const isSafeHttpsUrl = (u: string) => {
  try {
    return new URL(u).protocol === "https:";
  } catch {
    return false;
  }
};
