import { useState } from "react";
import { Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useDeleteRecord, useFacultyRows, useLectureRows, useLectureCourseOptions, useSaveRecord, type LectureRow } from "@/hooks/useFacultyAdmin";
import {
  REGIONS,
  RELATIONSHIP_STATUSES,
  facultySchema,
  firstIssue,
  friendlyDbError,
  lectureSchema,
  slugify,
  splitTags,
  type FacultyRow,
} from "@/lib/facultyAdmin";
import { allSchools } from "@/data/catalog";

const input =
  "w-full rounded-lg border border-border bg-secondary px-3 py-2 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const Field = ({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={id} className="font-heading text-xs font-medium text-foreground">{label}</label>
    {children}
    {hint && <p className="font-body text-[11px] text-muted-foreground">{hint}</p>}
  </div>
);

const StatusLine = ({ loading, error, empty, noun }: { loading: boolean; error: boolean; empty: boolean; noun: string }) =>
  loading ? (
    <p role="status" className="flex items-center gap-2 font-body text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading {noun}…</p>
  ) : error ? (
    <p role="alert" className="font-body text-sm text-destructive">{noun[0].toUpperCase() + noun.slice(1)} could not be loaded. Refresh to try again.</p>
  ) : empty ? (
    <p className="rounded-xl border border-dashed border-border p-6 text-center font-body text-sm text-muted-foreground">No {noun} yet. Add the first record — only use verified, publicly sourced information.</p>
  ) : null;

/* ---------------- Faculty ---------------- */

const emptyFaculty = {
  slug: "", name: "", title: "", affiliation: "", region: "Global", country: "", expertise: "", bio: "",
  profile_url: "", relationship_status: "Reference Faculty", school_slugs: [] as string[], published: false,
};

const FacultyForm = ({ initial, onDone }: { initial?: FacultyRow; onDone: () => void }) => {
  const [f, setF] = useState(
    initial ? { ...initial, expertise: initial.expertise.join(", ") } : emptyFaculty,
  );
  const save = useSaveRecord("faculty_members");
  const set = (k: string, v: unknown) => setF((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = facultySchema.safeParse({ ...f, expertise: splitTags(f.expertise) });
    if (!parsed.success) return toast.error(firstIssue(parsed.error));
    save.mutate(
      { id: initial?.id, values: parsed.data },
      { onSuccess: () => { toast.success(initial ? "Profile updated" : "Profile created"); onDone(); }, onError: (err: Error) => toast.error(friendlyDbError(err)) },
    );
  };

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2" aria-label={initial ? "Edit faculty profile" : "New faculty profile"}>
      <Field id="fac-name" label="Full name"><input id="fac-name" className={input} value={f.name} onChange={(e) => { set("name", e.target.value); if (!initial) set("slug", slugify(e.target.value)); }} required /></Field>
      <Field id="fac-slug" label="URL slug" hint="Used in /faculty/your-slug"><input id="fac-slug" className={input} value={f.slug} onChange={(e) => set("slug", e.target.value)} required /></Field>
      <Field id="fac-title" label="Public title (as on official profile)"><input id="fac-title" className={input} value={f.title} onChange={(e) => set("title", e.target.value)} required /></Field>
      <Field id="fac-aff" label="Affiliation"><input id="fac-aff" className={input} value={f.affiliation} onChange={(e) => set("affiliation", e.target.value)} required /></Field>
      <Field id="fac-region" label="Region">
        <select id="fac-region" className={input} value={f.region} onChange={(e) => set("region", e.target.value)}>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select>
      </Field>
      <Field id="fac-country" label="Country"><input id="fac-country" className={input} value={f.country} onChange={(e) => set("country", e.target.value)} /></Field>
      <Field id="fac-status" label="Relationship to Scholars University" hint="Use “Scholars University Faculty” only for a real appointment.">
        <select id="fac-status" className={input} value={f.relationship_status} onChange={(e) => set("relationship_status", e.target.value)}>{RELATIONSHIP_STATUSES.map((r) => <option key={r}>{r}</option>)}</select>
      </Field>
      <Field id="fac-url" label="Official profile URL (https)"><input id="fac-url" type="url" className={input} value={f.profile_url} onChange={(e) => set("profile_url", e.target.value)} required /></Field>
      <div className="sm:col-span-2"><Field id="fac-exp" label="Expertise" hint="Comma separated, up to 12"><input id="fac-exp" className={input} value={f.expertise} onChange={(e) => set("expertise", e.target.value)} /></Field></div>
      <div className="sm:col-span-2"><Field id="fac-bio" label="Bio (from the official public profile)"><textarea id="fac-bio" rows={4} className={input} value={f.bio} onChange={(e) => set("bio", e.target.value)} required /></Field></div>
      <fieldset className="sm:col-span-2">
        <legend className="font-heading text-xs font-medium text-foreground">Schools</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {allSchools.map((s) => (
            <label key={s.slug} className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-body text-xs text-muted-foreground">
              <input type="checkbox" checked={f.school_slugs.includes(s.slug)} onChange={(e) => set("school_slugs", e.target.checked ? [...f.school_slugs, s.slug] : f.school_slugs.filter((x) => x !== s.slug))} />
              {s.name.replace("School of ", "")}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-center gap-2 font-body text-sm text-foreground sm:col-span-2">
        <input type="checkbox" checked={f.published} onChange={(e) => set("published", e.target.checked)} /> Published (visible on the public faculty directory)
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={save.isPending} className="btn-primary inline-flex items-center gap-2">{save.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />} Save</button>
        <button type="button" onClick={onDone} className="btn-ghost inline-flex items-center gap-2"><X size={16} aria-hidden="true" /> Cancel</button>
      </div>
    </form>
  );
};

const confirmDelete = (name: string) => window.confirm(`Delete “${name}”? This cannot be undone.`);

export const FacultyAdmin = () => {
  const { data = [], isLoading, isError } = useFacultyRows();
  const del = useDeleteRecord("faculty_members");
  const [editing, setEditing] = useState<FacultyRow | "new" | null>(null);

  return (
    <section aria-labelledby="fac-admin-h" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="fac-admin-h" className="font-heading text-lg font-semibold text-foreground">Faculty profiles</h2>
          <p className="font-body text-xs text-muted-foreground">Published records appear on /faculty alongside the verified reference list. Never mark someone as faculty without a real appointment.</p>
        </div>
        {!editing && <button onClick={() => setEditing("new")} className="btn-primary inline-flex items-center gap-2"><Plus size={16} aria-hidden="true" /> Add profile</button>}
      </div>
      {editing && <FacultyForm key={editing === "new" ? "new" : editing.id} initial={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />}
      <StatusLine loading={isLoading} error={isError} empty={data.length === 0} noun="faculty profiles" />
      {data.length > 0 && <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {data.map((r) => (
          <li key={r.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-heading text-sm font-semibold text-foreground">{r.name} <span className={`ml-2 rounded-full px-2 py-0.5 font-body text-[11px] ${r.published ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{r.published ? "Published" : "Draft"}</span></p>
              <p className="truncate font-body text-xs text-muted-foreground">{r.relationship_status} · {r.affiliation}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(r)} className="btn-ghost inline-flex items-center gap-1.5" aria-label={`Edit ${r.name}`}><Pencil size={14} aria-hidden="true" /> Edit</button>
              <button onClick={() => confirmDelete(r.name) && del.mutate(r.id, { onSuccess: () => toast.success("Profile deleted"), onError: (e: Error) => toast.error(friendlyDbError(e)) })} className="btn-ghost inline-flex items-center gap-1.5 text-destructive" aria-label={`Delete ${r.name}`}><Trash2 size={14} aria-hidden="true" /> Delete</button>
            </div>
          </li>
        ))}
      </ul>}
    </section>
  );
};

/* ---------------- Lectures ---------------- */

const emptyLecture = { slug: "", title: "", summary: "", topic: "", faculty_id: "", course_id: "", video_url: "", source_url: "", license: "", duration_minutes: "", published: false };

const LectureForm = ({ initial, onDone, faculty, courses }: { initial?: LectureRow; onDone: () => void; faculty: FacultyRow[]; courses: { id: string; title: string }[] }) => {
  const [f, setF] = useState(
    initial
      ? { ...initial, faculty_id: initial.faculty_id ?? "", course_id: initial.course_id ?? "", video_url: initial.video_url ?? "", source_url: initial.source_url ?? "", license: initial.license ?? "", duration_minutes: initial.duration_minutes?.toString() ?? "" }
      : emptyLecture,
  );
  const save = useSaveRecord("faculty_lectures");
  const set = (k: string, v: unknown) => setF((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = lectureSchema.safeParse({
      slug: f.slug, title: f.title, summary: f.summary, topic: f.topic, published: f.published,
      faculty_id: f.faculty_id || null, course_id: f.course_id || null, video_url: f.video_url, source_url: f.source_url, license: f.license,
      duration_minutes: f.duration_minutes === "" ? null : Number(f.duration_minutes),
    });
    if (!parsed.success) return toast.error(firstIssue(parsed.error));
    save.mutate(
      { id: initial?.id, values: parsed.data },
      { onSuccess: () => { toast.success(initial ? "Lecture updated" : "Lecture created"); onDone(); }, onError: (err: Error) => toast.error(friendlyDbError(err)) },
    );
  };

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2" aria-label={initial ? "Edit lecture" : "New lecture"}>
      <Field id="lec-title" label="Title"><input id="lec-title" className={input} value={f.title} onChange={(e) => { set("title", e.target.value); if (!initial) set("slug", slugify(e.target.value)); }} required /></Field>
      <Field id="lec-slug" label="URL slug"><input id="lec-slug" className={input} value={f.slug} onChange={(e) => set("slug", e.target.value)} required /></Field>
      <Field id="lec-topic" label="Topic"><input id="lec-topic" className={input} value={f.topic} onChange={(e) => set("topic", e.target.value)} required /></Field>
      <Field id="lec-course" label="Course (required to publish">
        <select id="lec-course" className={input} value={f.course_id} onChange={(e) => set("course_id", e.target.value)}>
          <option value="">— Keep as admin-only draft —</option>
          {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
      </Field>
      <Field id="lec-fac" label="Lecturer (optional)">
        <select id="lec-fac" className={input} value={f.faculty_id} onChange={(e) => set("faculty_id", e.target.value)}>
          <option value="">— None —</option>
          {faculty.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Field>
      <div className="sm:col-span-2"><Field id="lec-sum" label="Summary"><textarea id="lec-sum" rows={3} className={input} value={f.summary} onChange={(e) => set("summary", e.target.value)} required /></Field></div>
      <Field id="lec-video" label="Staff media archive URL (optional)" hint="Stored for staff only; never shown to students"><input id="lec-video" type="url" className={input} value={f.video_url} onChange={(e) => set("video_url", e.target.value)} /></Field>
      <Field id="lec-src" label="Staff source citation URL (optional)" hint="For factual attribution only; not a student link"><input id="lec-src" type="url" className={input} value={f.source_url} onChange={(e) => set("source_url", e.target.value)} /></Field>
      <Field id="lec-lic" label="License (optional)" hint="e.g. CC BY 4.0"><input id="lec-lic" className={input} value={f.license} onChange={(e) => set("license", e.target.value)} /></Field>
      <Field id="lec-min" label="Duration in minutes (optional)"><input id="lec-min" type="number" min={1} max={600} className={input} value={f.duration_minutes} onChange={(e) => set("duration_minutes", e.target.value)} /></Field>
      <label className="flex items-center gap-2 font-body text-sm text-foreground sm:col-span-2">
        <input type="checkbox" checked={f.published} onChange={(e) => set("published", e.target.checked)} /> Published (visible only to students with active enrollment in the selected course)
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={save.isPending} className="btn-primary inline-flex items-center gap-2">{save.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />} Save</button>
        <button type="button" onClick={onDone} className="btn-ghost inline-flex items-center gap-2"><X size={16} aria-hidden="true" /> Cancel</button>
      </div>
    </form>
  );
};

export const LecturesAdmin = () => {
  const { data = [], isLoading, isError } = useLectureRows();
  const { data: faculty = [] } = useFacultyRows();
  const { data: courses = [] } = useLectureCourseOptions();
  const del = useDeleteRecord("faculty_lectures");
  const [editing, setEditing] = useState<LectureRow | "new" | null>(null);
  const names = new Map(faculty.map((p) => [p.id, p.name]));

  return (
    <section aria-labelledby="lec-admin-h" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="lec-admin-h" className="font-heading text-lg font-semibold text-foreground">Lectures</h2>
          <p className="font-body text-xs text-muted-foreground">Standalone lectures are linked to a course. Only administrators and students with active enrollment in that course can read published lectures. Unassigned lectures remain admin-only.</p>
        </div>
        {!editing && <button onClick={() => setEditing("new")} className="btn-primary inline-flex items-center gap-2"><Plus size={16} aria-hidden="true" /> Add lecture</button>}
      </div>
      {editing && <LectureForm key={editing === "new" ? "new" : editing.id} initial={editing === "new" ? undefined : editing} faculty={faculty} courses={courses} onDone={() => setEditing(null)} />}
      <StatusLine loading={isLoading} error={isError} empty={data.length === 0} noun="lectures" />
      {data.length > 0 && <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {data.map((r) => (
          <li key={r.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-heading text-sm font-semibold text-foreground">{r.title} <span className={`ml-2 rounded-full px-2 py-0.5 font-body text-[11px] ${r.published ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{r.published ? "Published" : "Draft"}</span></p>
              <p className="truncate font-body text-xs text-muted-foreground">{r.topic}{r.faculty_id && names.get(r.faculty_id) ? ` · ${names.get(r.faculty_id)}` : ""}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(r)} className="btn-ghost inline-flex items-center gap-1.5" aria-label={`Edit ${r.title}`}><Pencil size={14} aria-hidden="true" /> Edit</button>
              <button onClick={() => confirmDelete(r.title) && del.mutate(r.id, { onSuccess: () => toast.success("Lecture deleted"), onError: (e: Error) => toast.error(friendlyDbError(e)) })} className="btn-ghost inline-flex items-center gap-1.5 text-destructive" aria-label={`Delete ${r.title}`}><Trash2 size={14} aria-hidden="true" /> Delete</button>
            </div>
          </li>
        ))}
      </ul>}
    </section>
  );
};
