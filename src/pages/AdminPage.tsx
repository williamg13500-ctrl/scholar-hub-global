import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { type LucideIcon, Plus, Trash2, BookOpen, Users, Layers, FileText, Save, X, ClipboardList, CheckCircle2, Loader2, Inbox, GraduationCap, Video } from "lucide-react";
import { toast } from "sonner";
import { useAllAssignments, useAssignmentSubmissions, useGradeSubmission, useManageAssignment } from "@/hooks/useAssignments";
import AdmissionsQueue from "@/components/admin/AdmissionsQueue";
import EnrollmentReviewQueue from "@/components/admin/EnrollmentReviewQueue";
import AdminGuard from "@/components/admin/AdminGuard";
import { FacultyAdmin, LecturesAdmin } from "@/components/admin/FacultyLecturesAdmin";
import type { Tables } from "@/integrations/supabase/types";

type Tab = "admissions" | "enrollments" | "faculty" | "lectures" | "courses" | "lessons" | "departments" | "users" | "assignments";
type SubmissionWithProfile = Tables<"submissions"> & {
  profiles: Pick<Tables<"profiles">, "id" | "full_name" | "email"> | null;
};

const AdminPage = () => (
  <AdminGuard>
    <AdminPanel />
  </AdminGuard>
);

const AdminPanel = () => {
  const [tab, setTab] = useState<Tab>("admissions");

  const tabs: { key: Tab; label: string; icon: LucideIcon }[] = [
    { key: "admissions", label: "Admissions", icon: Inbox },
    { key: "enrollments", label: "Enrollment review", icon: ClipboardList },
    { key: "courses", label: "Courses", icon: BookOpen },
    { key: "lessons", label: "Lessons", icon: FileText },
    { key: "assignments", label: "Assignments", icon: ClipboardList },
    { key: "faculty", label: "Faculty", icon: GraduationCap },
    { key: "lectures", label: "Lectures", icon: Video },
    { key: "departments", label: "Departments", icon: Layers },
    { key: "users", label: "Users", icon: Users },
  ];


  return (
    <div className="min-h-screen bg-background">

      <main className="container mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-6">Admin Panel</h1>

          <div className="flex flex-wrap gap-2 mb-8 border-b border-border/50 pb-3">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                aria-pressed={tab === t.key}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 font-heading text-sm transition-all ${
                  tab === t.key ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                <t.icon size={16} /> {t.label}
              </button>
            ))}
          </div>

          {tab === "admissions" && <AdmissionsQueue />}
          {tab === "enrollments" && <EnrollmentReviewQueue />}
          {tab === "courses" && <AdminCourses />}

          {tab === "lessons" && <AdminLessons />}
          {tab === "assignments" && <AdminAssignments />}
          {tab === "faculty" && <FacultyAdmin />}
          {tab === "lectures" && <LecturesAdmin />}
          {tab === "departments" && <AdminDepartments />}
          {tab === "users" && <AdminUsers />}
        </motion.div>
      </main>
    </div>
  );
};

const AdminCourses = () => {
  const [courses, setCourses] = useState<Tables<"courses">[]>([]);
  const [departments, setDepartments] = useState<Tables<"departments">[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", instructor: "", duration: "", level: "Beginner", department_id: "", is_live: true });

  useEffect(() => {
    const fetch = async () => {
      const [{ data: c }, { data: d }] = await Promise.all([
        supabase.from("courses").select("*").order("created_at", { ascending: false }),
        supabase.from("departments").select("*"),
      ]);
      setCourses(c || []);
      setDepartments(d || []);
      if (d && d.length > 0) setForm((f) => f.department_id ? f : { ...f, department_id: d[0].id });
    };
    fetch();
  }, []);

  const handleCreate = async () => {
    if (!form.title || !form.department_id) { toast.error("Title and department required"); return; }
    const { data, error } = await supabase.from("courses").insert(form).select().single();
    if (error) { toast.error(error.message); return; }
    setCourses([data, ...courses]);
    setShowForm(false);
    setForm({ title: "", description: "", instructor: "", duration: "", level: "Beginner", department_id: departments[0]?.id || "", is_live: true });
    toast.success("Course created!");
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("courses").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    setCourses(courses.filter(c => c.id !== id));
    toast.success("Course deleted");
  };

  const toggleLive = async (id: string, current: boolean) => {
    const { error } = await supabase.from("courses").update({ is_live: !current }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    setCourses(courses.map(c => c.id === id ? { ...c, is_live: !current } : c));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl font-bold text-foreground">Courses ({courses.length})</h2>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm text-primary-foreground">
          <Plus size={16} /> Add Course
        </button>
      </div>

      {showForm && (
        <div className="gradient-card rounded-xl border border-border/50 p-6 mb-6 space-y-4">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Course Title" className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={2} className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none resize-none" />
          <div className="grid grid-cols-2 gap-4">
            <input value={form.instructor} onChange={e => setForm({ ...form, instructor: e.target.value })} placeholder="Instructor" className="rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
            <input value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="Duration (e.g. 8 weeks)" className="rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <select value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} className="rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none">
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <select value={form.department_id} onChange={e => setForm({ ...form, department_id: e.target.value })} className="rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none">
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="flex gap-3">
            <button onClick={handleCreate} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm text-primary-foreground"><Save size={14} /> Create</button>
            <button onClick={() => setShowForm(false)} className="rounded-lg border border-border px-4 py-2 font-heading text-sm text-muted-foreground"><X size={14} /></button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {courses.map(course => (
          <div key={course.id} className="flex items-center justify-between gradient-card rounded-xl border border-border/50 p-4">
            <div>
              <h3 className="font-heading text-sm font-semibold text-foreground">{course.title}</h3>
              <p className="text-xs text-muted-foreground">{course.instructor} • {course.level}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggleLive(course.id, course.is_live)} className={`rounded px-3 py-1 font-heading text-xs ${course.is_live ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>
                {course.is_live ? "Live" : "Draft"}
              </button>
              <button onClick={() => handleDelete(course.id)} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminLessons = () => {
  const [courses, setCourses] = useState<Pick<Tables<"courses">, "id" | "title">[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [lessons, setLessons] = useState<Tables<"lessons">[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", video_url: "", order_index: 0 });

  useEffect(() => {
    supabase.from("courses").select("id, title").order("title").then(({ data }) => setCourses(data || []));
  }, []);

  useEffect(() => {
    if (!selectedCourse) return;
    supabase.from("lessons").select("*").eq("course_id", selectedCourse).order("order_index").then(({ data }) => {
      setLessons(data || []);
      setForm(f => ({ ...f, order_index: (data || []).length }));
    });
  }, [selectedCourse]);

  const handleCreate = async () => {
    if (!form.title || !selectedCourse) { toast.error("Title required"); return; }
    const { data, error } = await supabase.from("lessons").insert({ ...form, course_id: selectedCourse }).select().single();
    if (error) { toast.error(error.message); return; }
    setLessons([...lessons, data]);
    setShowForm(false);
    setForm({ title: "", content: "", video_url: "", order_index: lessons.length + 1 });
    toast.success("Lesson created!");
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("lessons").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    setLessons(lessons.filter((l) => l.id !== id));
    toast.success("Lesson deleted");
  };

  return (
    <div>
      <h2 className="font-display text-xl font-bold text-foreground mb-4">Manage Lessons</h2>

      <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} className="mb-6 w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none">
        <option value="">Select a course...</option>
        {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>

      {selectedCourse && (
        <>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-muted-foreground">{lessons.length} lessons</span>
            <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm text-primary-foreground">
              <Plus size={16} /> Add Lesson
            </button>
          </div>

          {showForm && (
            <div className="rounded border border-border bg-card p-6 mb-6 space-y-4">
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Lesson Title" className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
              <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Lesson Content (Markdown)" rows={8} className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none resize-none font-mono" />
              <input value={form.video_url} onChange={e => setForm({ ...form, video_url: e.target.value })} placeholder="Staff media reference (optional — external videos are not embedded for students)" className="w-full rounded border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
              <input type="number" value={form.order_index} onChange={e => setForm({ ...form, order_index: parseInt(e.target.value) || 0 })} placeholder="Order" className="w-32 rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
              <div className="flex gap-3">
                <button onClick={handleCreate} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm text-primary-foreground"><Save size={14} /> Create</button>
                <button onClick={() => setShowForm(false)} className="rounded-lg border border-border px-4 py-2 font-heading text-sm text-muted-foreground"><X size={14} /></button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {lessons.map((lesson) => (
              <div key={lesson.id} className="flex items-center justify-between gradient-card rounded-xl border border-border/50 p-4">
                <div>
                  <h3 className="font-heading text-sm font-semibold text-foreground">{lesson.order_index}. {lesson.title}</h3>
                  <p className="text-xs text-muted-foreground">In-platform lesson</p>
                </div>
                <button onClick={() => handleDelete(lesson.id)} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const AdminDepartments = () => {
  const [departments, setDepartments] = useState<Tables<"departments">[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });

  useEffect(() => {
    supabase.from("departments").select("*").order("name").then(({ data }) => setDepartments(data || []));
  }, []);

  const handleCreate = async () => {
    if (!form.name) { toast.error("Name required"); return; }
    const { data, error } = await supabase.from("departments").insert(form).select().single();
    if (error) { toast.error(error.message); return; }
    setDepartments([...departments, data]);
    setShowForm(false);
    setForm({ name: "", description: "" });
    toast.success("Department created!");
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("departments").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    setDepartments(departments.filter(d => d.id !== id));
    toast.success("Department deleted");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl font-bold text-foreground">Departments ({departments.length})</h2>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm text-primary-foreground">
          <Plus size={16} /> Add Department
        </button>
      </div>

      {showForm && (
        <div className="gradient-card rounded-xl border border-border/50 p-6 mb-6 space-y-4">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Department Name" className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={2} className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none resize-none" />
          <div className="flex gap-3">
            <button onClick={handleCreate} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm text-primary-foreground"><Save size={14} /> Create</button>
            <button onClick={() => setShowForm(false)} className="rounded-lg border border-border px-4 py-2 font-heading text-sm text-muted-foreground"><X size={14} /></button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {departments.map(dept => (
          <div key={dept.id} className="flex items-center justify-between gradient-card rounded-xl border border-border/50 p-4">
            <div>
              <h3 className="font-heading text-sm font-semibold text-foreground">{dept.name}</h3>
              <p className="text-xs text-muted-foreground">{dept.description}</p>
            </div>
            <button onClick={() => handleDelete(dept.id)} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminUsers = () => {
  const [profiles, setProfiles] = useState<Tables<"profiles">[]>([]);
  const [enrollments, setEnrollments] = useState<Tables<"enrollments">[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const [{ data: p }, { data: e }] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("enrollments").select("*"),
      ]);
      setProfiles(p || []);
      setEnrollments(e || []);
    };
    fetch();
  }, []);

  return (
    <div>
      <h2 className="font-display text-xl font-bold text-foreground mb-4">Users ({profiles.length})</h2>
      <div className="space-y-3">
        {profiles.map(profile => {
          const userEnrollments = enrollments.filter(e => e.user_id === profile.user_id);
          return (
            <div key={profile.id} className="gradient-card rounded-xl border border-border/50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading text-sm font-semibold text-foreground">{profile.full_name || "Unnamed"}</h3>
                  <p className="text-xs text-muted-foreground">{profile.email}</p>
                </div>
                <div className="text-xs text-muted-foreground font-heading">
                  {userEnrollments.length} courses enrolled
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const AdminAssignments = () => {
  const [courses, setCourses] = useState<Pick<Tables<"courses">, "id" | "title">[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    max_points: 100,
    due_date: "",
    published: true,
    order_index: 0,
  });
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);

  const { data: assignments = [] } = useAllAssignments(selectedCourse || undefined);
  const { data: submissions = [] } = useAssignmentSubmissions(selectedAssignment || undefined);
  const { create, update, remove } = useManageAssignment();
  const grade = useGradeSubmission();

  useEffect(() => {
    supabase.from("courses").select("id, title").order("title").then(({ data }) => setCourses(data || []));
  }, []);

  useEffect(() => {
    if (selectedAssignment && !assignments.some(a => a.id === selectedAssignment)) {
      setSelectedAssignment(null);
    }
  }, [assignments, selectedAssignment]);

  const resetForm = () => {
    setForm({ title: "", description: "", max_points: 100, due_date: "", published: true, order_index: assignments.length });
    setEditingId(null);
    setShowForm(false);
  };

  const handleCreate = async () => {
    if (!form.title || !selectedCourse) { toast.error("Title and course required"); return; }
    try {
      await create.mutateAsync({ ...form, due_date: form.due_date || null, course_id: selectedCourse });
      toast.success("Assignment created!");
      resetForm();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not create assignment");
    }
  };

  const handleUpdate = async () => {
    if (!editingId || !form.title) { toast.error("Title required"); return; }
    try {
      await update.mutateAsync({ id: editingId, ...form, due_date: form.due_date || null });
      toast.success("Assignment updated!");
      resetForm();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not update assignment");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await remove.mutateAsync(id);
      toast.success("Assignment deleted");
      if (selectedAssignment === id) setSelectedAssignment(null);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not delete assignment");
    }
  };

  const togglePublished = async (id: string, published: boolean) => {
    try {
      await update.mutateAsync({ id, published: !published });
      toast.success(published ? "Assignment unpublished" : "Assignment published");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not update assignment");
    }
  };

  const startEdit = (assignment: Tables<"assignments">) => {
    setEditingId(assignment.id);
    setForm({
      title: assignment.title,
      description: assignment.description || "",
      max_points: assignment.max_points,
      due_date: assignment.due_date ? new Date(assignment.due_date).toISOString().slice(0, 16) : "",
      published: assignment.published,
      order_index: assignment.order_index,
    });
    setShowForm(true);
  };

  return (
    <div>
      <h2 className="font-display text-xl font-bold text-foreground mb-4">Manage Assignments</h2>

      <select
        value={selectedCourse}
        onChange={(e) => { setSelectedCourse(e.target.value); setSelectedAssignment(null); }}
        className="mb-6 w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
      >
        <option value="">Select a course...</option>
        {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>

      {selectedCourse && (
        <>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-muted-foreground">{assignments.length} assignments</span>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm text-primary-foreground"
            >
              <Plus size={16} /> {editingId ? "Cancel Edit" : "Add Assignment"}
            </button>
          </div>

          {showForm && (
            <div className="gradient-card rounded-xl border border-border/50 p-6 mb-6 space-y-4">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Assignment Title"
                className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Assignment Description"
                rows={4}
                className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none resize-none"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="number"
                  value={form.max_points}
                  onChange={(e) => setForm({ ...form, max_points: parseInt(e.target.value) || 0 })}
                  placeholder="Max Points"
                  className="rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
                <input
                  type="number"
                  value={form.order_index}
                  onChange={(e) => setForm({ ...form, order_index: parseInt(e.target.value) || 0 })}
                  placeholder="Order"
                  className="rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <input
                type="datetime-local"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  className="h-4 w-4 rounded border-border bg-secondary/50 text-primary focus:ring-primary"
                />
                Published
              </label>
              <div className="flex gap-3">
                <button
                  onClick={editingId ? handleUpdate : handleCreate}
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm text-primary-foreground"
                >
                  <Save size={14} /> {editingId ? "Update" : "Create"}
                </button>
                <button
                  onClick={resetForm}
                  className="rounded-lg border border-border px-4 py-2 font-heading text-sm text-muted-foreground"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {assignments.map((assignment) => (
              <div
                key={assignment.id}
                className={`gradient-card rounded-xl border p-4 transition-all ${selectedAssignment === assignment.id ? "border-primary/50" : "border-border/50"}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-heading text-sm font-semibold text-foreground">{assignment.order_index}. {assignment.title}</h3>
                    <p className="text-xs text-muted-foreground">{assignment.max_points} points • {assignment.due_date ? new Date(assignment.due_date).toLocaleString() : "No due date"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => togglePublished(assignment.id, assignment.published)}
                      className={`rounded px-3 py-1 font-heading text-xs ${assignment.published ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}
                    >
                      {assignment.published ? "Live" : "Draft"}
                    </button>
                    <button onClick={() => startEdit(assignment)} className="rounded p-1 text-muted-foreground hover:text-primary"><Save size={14} /></button>
                    <button onClick={() => handleDelete(assignment.id)} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                    <button
                      onClick={() => setSelectedAssignment(selectedAssignment === assignment.id ? null : assignment.id)}
                      className="rounded px-3 py-1 font-heading text-xs bg-secondary text-foreground hover:bg-secondary/80"
                    >
                      Submissions
                    </button>
                  </div>
                </div>

                {selectedAssignment === assignment.id && (
                  <div className="mt-4 border-t border-border/50 pt-4">
                    <h4 className="font-heading text-sm font-semibold text-foreground mb-3">Submissions</h4>
                    {submissions.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No submissions yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {submissions.map((sub) => (
                          <SubmissionGrader
                            key={sub.id}
                            submission={sub}
                            maxPoints={assignment.max_points}
                            onGrade={async (gradeVal, feedback) => {
                              await grade.mutateAsync({ submissionId: sub.id, grade: gradeVal, feedback, maxPoints: assignment.max_points });
                              toast.success("Submission graded");
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const SubmissionGrader = ({ submission, maxPoints, onGrade }: { submission: SubmissionWithProfile; maxPoints: number; onGrade: (grade: number, feedback: string) => Promise<void> }) => {
  const [grade, setGrade] = useState<number>(submission.grade ?? 0);
  const [feedback, setFeedback] = useState<string>(submission.feedback || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setGrade(submission.grade ?? 0);
    setFeedback(submission.feedback || "");
  }, [submission]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onGrade(grade, feedback);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-border/50 bg-secondary/30 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-foreground">{submission.profiles?.full_name || "Unnamed"}</div>
        <div className="text-xs text-muted-foreground">{submission.status}</div>
      </div>
      <p className="text-sm text-muted-foreground whitespace-pre-wrap">{submission.content}</p>
      {submission.file_url && (
        <a href={submission.file_url} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1">
          <FileText size={14} /> View attachment
        </a>
      )}
      <div className="grid grid-cols-2 gap-4">
        <input
          type="number"
          min={0}
          max={maxPoints}
          value={grade}
          onChange={(e) => setGrade(parseInt(e.target.value) || 0)}
          placeholder={`Grade / ${maxPoints}`}
          className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
        />
        <input
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Feedback"
          className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
        />
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 font-heading text-xs text-primary-foreground disabled:opacity-50"
      >
        {saving ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
        {submission.status === "graded" ? "Update Grade" : "Grade Submission"}
      </button>
    </div>
  );
};

export default AdminPage;
