import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Trash2, BookOpen, Users, Layers, FileText, Save, X } from "lucide-react";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";

type Tab = "courses" | "lessons" | "departments" | "users";

const AdminPage = () => {
  const { user, loading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);
  const [tab, setTab] = useState<Tab>("courses");

  useEffect(() => {
    if (!user) return;
    const checkAdmin = async () => {
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      setIsAdmin(!!data);
      setCheckingRole(false);
    };
    checkAdmin();
  }, [user]);

  if (loading || checkingRole) return null;
  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdmin) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-foreground mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-6">You don't have admin privileges.</p>
        <Link to="/dashboard" className="rounded-lg bg-primary px-6 py-2 font-heading text-sm text-primary-foreground">Go to Dashboard</Link>
      </div>
    </div>
  );

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: "courses", label: "Courses", icon: BookOpen },
    { key: "lessons", label: "Lessons", icon: FileText },
    { key: "departments", label: "Departments", icon: Layers },
    { key: "users", label: "Users", icon: Users },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-3">
            <img src={mascotLogo} alt="AI Scholar" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-wider text-primary">ADMIN PANEL</span>
          </Link>
          <Link to="/dashboard" className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft size={16} /> Dashboard
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground mb-6">Admin Panel</h1>

          <div className="flex flex-wrap gap-2 mb-8">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 font-heading text-sm transition-all ${
                  tab === t.key ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                <t.icon size={16} /> {t.label}
              </button>
            ))}
          </div>

          {tab === "courses" && <AdminCourses />}
          {tab === "lessons" && <AdminLessons />}
          {tab === "departments" && <AdminDepartments />}
          {tab === "users" && <AdminUsers />}
        </motion.div>
      </main>
    </div>
  );
};

// ── Courses ─────────────────────────────────────────
const AdminCourses = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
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
      if (d && d.length > 0 && !form.department_id) setForm(f => ({ ...f, department_id: d[0].id }));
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
              <button onClick={() => toggleLive(course.id, course.is_live)} className={`rounded px-3 py-1 font-heading text-xs ${course.is_live ? "bg-green-500/10 text-green-400" : "bg-destructive/10 text-destructive"}`}>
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

// ── Lessons ─────────────────────────────────────────
const AdminLessons = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [lessons, setLessons] = useState<any[]>([]);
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
    setLessons(lessons.filter(l => l.id !== id));
    toast.success("Lesson deleted");
  };

  return (
    <div>
      <h2 className="font-display text-xl font-bold text-foreground mb-4">Manage Lessons</h2>

      <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} className="mb-6 w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none">
        <option value="">Select a course...</option>
        {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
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
            <div className="gradient-card rounded-xl border border-border/50 p-6 mb-6 space-y-4">
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Lesson Title" className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
              <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Lesson Content (Markdown)" rows={8} className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none resize-none font-mono" />
              <input value={form.video_url} onChange={e => setForm({ ...form, video_url: e.target.value })} placeholder="Video URL (YouTube embed)" className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
              <input type="number" value={form.order_index} onChange={e => setForm({ ...form, order_index: parseInt(e.target.value) || 0 })} placeholder="Order" className="w-32 rounded-lg border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
              <div className="flex gap-3">
                <button onClick={handleCreate} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm text-primary-foreground"><Save size={14} /> Create</button>
                <button onClick={() => setShowForm(false)} className="rounded-lg border border-border px-4 py-2 font-heading text-sm text-muted-foreground"><X size={14} /></button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {lessons.map(lesson => (
              <div key={lesson.id} className="flex items-center justify-between gradient-card rounded-xl border border-border/50 p-4">
                <div>
                  <h3 className="font-heading text-sm font-semibold text-foreground">{lesson.order_index}. {lesson.title}</h3>
                  <p className="text-xs text-muted-foreground">{lesson.video_url ? "Video" : "Text"} lesson</p>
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

// ── Departments ─────────────────────────────────────
const AdminDepartments = () => {
  const [departments, setDepartments] = useState<any[]>([]);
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

// ── Users ───────────────────────────────────────────
const AdminUsers = () => {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);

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

export default AdminPage;
