import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { facultySchema, lectureSchema, mergeFaculty, friendlyDbError, isSafeHttpsUrl, type FacultyRow } from "@/lib/facultyAdmin";
import { faculty as staticFaculty } from "@/data/faculty";
import { topicFor } from "@/lib/topicArt";

const auth = { user: null as null | { id: string }, loading: false };
const role = { isAdmin: false, isLoading: false };
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => auth }));
vi.mock("@/hooks/useUserRole", () => ({ useIsAdmin: () => role }));

import AdminGuard from "@/components/admin/AdminGuard";
import ProtectedRoute from "@/components/ProtectedRoute";

const validFaculty = {
  slug: "test-scholar",
  name: "Test Scholar",
  title: "Professor",
  affiliation: "Example University",
  region: "Africa",
  country: "",
  expertise: ["AI"],
  bio: "A synthetic bio used only in tests, long enough.",
  profile_url: "https://example.org/profile",
  relationship_status: "Reference Faculty",
  school_slugs: [],
  published: false,
};

describe("faculty validation", () => {
  it("accepts a valid record", () => expect(facultySchema.safeParse(validFaculty).success).toBe(true));
  it("rejects non-https profile URLs", () =>
    expect(facultySchema.safeParse({ ...validFaculty, profile_url: "http://x.org" }).success).toBe(false));
  it("rejects relationship labels outside the honest list", () =>
    expect(facultySchema.safeParse({ ...validFaculty, relationship_status: "Professor" }).success).toBe(false));
  it("rejects malformed slugs", () => expect(facultySchema.safeParse({ ...validFaculty, slug: "Bad Slug" }).success).toBe(false));
  it("rejects more than 12 expertise tags", () =>
    expect(facultySchema.safeParse({ ...validFaculty, expertise: Array(13).fill("x") }).success).toBe(false));
});

describe("lecture validation", () => {
  const base = { slug: "intro", title: "Intro talk", summary: "A synthetic summary long enough.", topic: "AI", faculty_id: null, course_id: "00000000-0000-4000-8000-000000000001", video_url: "", source_url: "", license: "", duration_minutes: null, published: true };
  it("turns blank optional URLs into null", () => {
    const r = lectureSchema.parse(base);
    expect(r.video_url).toBeNull();
    expect(r.license).toBeNull();
  });
  it("requires a course before publishing", () => expect(lectureSchema.safeParse({ ...base, course_id: null }).success).toBe(false));
  it("rejects javascript: URLs", () => expect(lectureSchema.safeParse({ ...base, video_url: "javascript:alert(1)" }).success).toBe(false));
  it("rejects durations over 600 minutes", () => expect(lectureSchema.safeParse({ ...base, duration_minutes: 601 }).success).toBe(false));
  it("only treats https as safe for rendering", () => {
    expect(isSafeHttpsUrl("https://a.org")).toBe(true);
    expect(isSafeHttpsUrl("javascript:alert(1)")).toBe(false);
  });
});

describe("public faculty merge", () => {
  const row = (o: Partial<FacultyRow>): FacultyRow => ({ id: "1", ...validFaculty, ...o } as FacultyRow);
  it("ignores unpublished database rows", () =>
    expect(mergeFaculty(staticFaculty, [row({ published: false })])).toHaveLength(staticFaculty.length));
  it("adds published rows", () =>
    expect(mergeFaculty(staticFaculty, [row({ published: true })])).toHaveLength(staticFaculty.length + 1));
  it("lets a published row override the same static slug", () => {
    const merged = mergeFaculty(staticFaculty, [row({ slug: staticFaculty[0].slug, name: "Edited", published: true })]);
    expect(merged).toHaveLength(staticFaculty.length);
    expect(merged[0].name).toBe("Edited");
  });
  it("maps permission and duplicate errors to safe messages", () => {
    expect(friendlyDbError({ code: "42501" })).toMatch(/permission/);
    expect(friendlyDbError({ code: "23505" })).toMatch(/slug/);
    expect(friendlyDbError({ code: "XX", message: "relation secret_x" })).not.toMatch(/secret/);
  });
});

describe("admin access", () => {
  beforeEach(() => {
    auth.user = null;
    role.isAdmin = false;
  });
  it("denies anonymous visitors", () => {
    render(<MemoryRouter><AdminGuard><p>panel</p></AdminGuard></MemoryRouter>);
    expect(screen.getByText("Access denied")).toBeTruthy();
    expect(screen.queryByText("panel")).toBeNull();
  });
  it("denies signed-in students", () => {
    auth.user = { id: "s" };
    render(<MemoryRouter><AdminGuard><p>panel</p></AdminGuard></MemoryRouter>);
    expect(screen.queryByText("panel")).toBeNull();
  });
  it("allows admins", () => {
    auth.user = { id: "a" };
    role.isAdmin = true;
    render(<MemoryRouter><AdminGuard><p>panel</p></AdminGuard></MemoryRouter>);
    expect(screen.getByText("panel")).toBeTruthy();
  });
  const route = () =>
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/admin" element={<ProtectedRoute adminOnly><p>panel</p></ProtectedRoute>} />
          <Route path="/auth" element={<p>sign-in page</p>} />
          <Route path="/dashboard" element={<p>dashboard page</p>} />
        </Routes>
      </MemoryRouter>,
    );
  it("redirects anonymous direct /admin visits to sign in", () => {
    route();
    expect(screen.getByText("sign-in page")).toBeTruthy();
  });
  it("redirects student direct /admin visits to the dashboard", () => {
    auth.user = { id: "s" };
    route();
    expect(screen.getByText("dashboard page")).toBeTruthy();
  });
});

describe("topic illustrations", () => {
  it("maps subjects to relevant artwork", () => {
    expect(topicFor("Network Security Fundamentals")).toBe("security");
    expect(topicFor("Machine Learning")).toBe("ai");
    expect(topicFor("Statistics for Data")).toBe("data");
    expect(topicFor("Python Programming")).toBe("code");
  });
});
