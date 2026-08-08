import { useState } from "react";
import AppHeader from "@/components/AppHeader";
import { useMyProjectRequests, useCreateProjectRequest } from "@/hooks/useProjectRequests";
import { Loader2, Plus, Rocket } from "lucide-react";
import { toast } from "sonner";

const projectTypes = [
  { value: "web_app", label: "Web app / SaaS" },
  { value: "mobile_app", label: "Mobile app" },
  { value: "ai_automation", label: "AI / automation" },
  { value: "internal_tool", label: "Internal tool" },
  { value: "integration", label: "Integration / API" },
  { value: "other", label: "Something else" },
];

const statusStyles: Record<string, string> = {
  new: "bg-primary/10 text-primary",
  in_review: "bg-secondary text-muted-foreground",
  scoping: "bg-secondary text-muted-foreground",
  active: "bg-primary/20 text-primary",
  closed: "bg-secondary text-muted-foreground",
};

const inputClass =
  "w-full rounded-lg border border-border bg-secondary/50 px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none";

const ProjectsPage = () => {
  const { data: requests, isLoading } = useMyProjectRequests();
  const createRequest = useCreateProjectRequest();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    project_name: "",
    project_type: "web_app",
    description: "",
    budget_range: "",
    timeline: "",
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.project_name.trim() || !form.description.trim()) {
      toast.error("Add a project name and a short description");
      return;
    }
    try {
      await createRequest.mutateAsync(form);
      toast.success("Project request sent — our team will reach out.");
      setForm({ project_name: "", project_type: "web_app", description: "", budget_range: "", timeline: "" });
      setOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Could not send request");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Your Projects</h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Tell us what you want built. We scope it, give you a plan and a timeline, then ship
              it in weekly releases.
            </p>
          </div>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-heading text-sm font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25"
          >
            <Plus size={16} /> New Request
          </button>
        </div>

        {open && (
          <form
            onSubmit={submit}
            className="mb-10 gradient-card space-y-4 rounded-2xl border border-border/50 p-6"
          >
            <input
              className={inputClass}
              placeholder="Project name"
              value={form.project_name}
              onChange={(e) => setForm({ ...form, project_name: e.target.value })}
            />
            <select
              className={inputClass}
              value={form.project_type}
              onChange={(e) => setForm({ ...form, project_type: e.target.value })}
            >
              {projectTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <textarea
              className={`${inputClass} min-h-32`}
              placeholder="What problem should this solve? Who uses it? Any systems it must connect to?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                className={inputClass}
                placeholder="Budget range (optional)"
                value={form.budget_range}
                onChange={(e) => setForm({ ...form, budget_range: e.target.value })}
              />
              <input
                className={inputClass}
                placeholder="Target timeline (optional)"
                value={form.timeline}
                onChange={(e) => setForm({ ...form, timeline: e.target.value })}
              />
            </div>
            <button
              type="submit"
              disabled={createRequest.isPending}
              className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-heading text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {createRequest.isPending ? <Loader2 size={16} className="animate-spin" /> : <Rocket size={16} />}
              Send request
            </button>
          </form>
        )}

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : !requests?.length ? (
          <div className="rounded-2xl border border-dashed border-border/60 p-12 text-center text-muted-foreground">
            No project requests yet. Start one and our engineering team will pick it up.
          </div>
        ) : (
          <div className="grid gap-4">
            {requests.map((r) => (
              <div key={r.id} className="gradient-card rounded-xl border border-border/50 p-6">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    {r.project_name}
                  </h2>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusStyles[r.status] ?? "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {r.status.replace("_", " ")}
                  </span>
                </div>
                <p className="mb-3 text-sm text-muted-foreground">{r.description}</p>
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span>Type: {projectTypes.find((t) => t.value === r.project_type)?.label ?? r.project_type}</span>
                  {r.budget_range && <span>Budget: {r.budget_range}</span>}
                  {r.timeline && <span>Timeline: {r.timeline}</span>}
                </div>
                {r.admin_notes && (
                  <p className="mt-4 rounded-lg border border-border/60 bg-secondary/40 p-3 text-sm text-foreground">
                    <span className="font-semibold">Team note:</span> {r.admin_notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ProjectsPage;