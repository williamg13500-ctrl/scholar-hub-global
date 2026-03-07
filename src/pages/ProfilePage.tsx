import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Save, User } from "lucide-react";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";

const ProfilePage = () => {
  const { user, loading } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();
      if (data) {
        setFullName(data.full_name || "");
        setEmail(data.email || user.email || "");
        setBio((data as any).bio || "");
        setAvatarUrl(data.avatar_url || "");
      }
      setLoadingData(false);
    };
    fetchProfile();
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        email,
        bio: bio,
        avatar_url: avatarUrl,
      } as any)
      .eq("user_id", user.id);

    if (error) {
      toast.error("Failed to update profile");
    } else {
      toast.success("Profile updated!");
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-3">
            <img src={mascotLogo} alt="AI Scholar" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-wider text-primary">AI SCHOLAR</span>
          </Link>
          <Link to="/dashboard" className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft size={16} /> Dashboard
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-6 py-10">
        {loadingData ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-3xl font-bold text-foreground mb-8">Edit Profile</h1>

            <div className="gradient-card rounded-2xl border border-border/50 p-8 space-y-6">
              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <User size={32} />
                  )}
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-heading text-muted-foreground mb-1">Avatar URL</label>
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                    className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-2 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-heading text-muted-foreground mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {/* Email (read-only display) */}
              <div>
                <label className="block text-xs font-heading text-muted-foreground mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  readOnly
                  className="w-full rounded-lg border border-border bg-secondary/30 px-4 py-3 font-body text-sm text-muted-foreground cursor-not-allowed"
                />
              </div>

              {/* Bio */}
              <div>
                <label className="block text-xs font-heading text-muted-foreground mb-1">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                  placeholder="Tell us about yourself..."
                  className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none resize-none"
                />
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-heading text-sm font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50"
              >
                <Save size={16} /> {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default ProfilePage;
