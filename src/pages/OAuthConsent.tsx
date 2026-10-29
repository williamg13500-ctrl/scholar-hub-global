import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Details = {
  client?: { name?: string; client_name?: string; redirect_uri?: string; uri?: string } | null;
  redirect_uri?: string;
  scope?: string;
  user?: { email?: string } | null;
  redirect_url?: string;
  redirect_to?: string;
};
type OAuthResult = { data: Details | null; error: { message: string } | null };
type OAuthApi = {
  getAuthorizationDetails: (id: string) => Promise<OAuthResult>;
  approveAuthorization: (id: string) => Promise<OAuthResult>;
  denyAuthorization: (id: string) => Promise<OAuthResult>;
};
const oauth = () => (supabase.auth as unknown as { oauth: OAuthApi }).oauth;

const scopeLabel = (s: string) =>
  s === "openid" ? "Confirm your identity" : s === "email" ? "Share your email address" : s === "profile" ? "Share your basic profile" : `Additional permission requested: ${s}`;

export default function OAuthConsent() {
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [details, setDetails] = useState<Details | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!authorizationId) return setError("This connection link is missing its authorization request.");
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        const next = window.location.pathname + window.location.search;
        window.location.href = "/auth?next=" + encodeURIComponent(next);
        return;
      }
      setEmail(sess.session.user.email ?? "");
      try {
        const { data, error } = await oauth().getAuthorizationDetails(authorizationId);
        if (!active) return;
        if (error) return setError("This connection request has expired or is invalid. Start again from your assistant.");
        const immediate = data?.redirect_url ?? data?.redirect_to;
        if (immediate && !data?.client) {
          window.location.href = immediate;
          return;
        }
        setDetails(data);
      } catch {
        if (active) setError("The sign-in service could not be reached. Please try again.");
      }
    })();
    return () => {
      active = false;
    };
  }, [authorizationId]);

  async function decide(approve: boolean) {
    setBusy(true);
    try {
      const { data, error } = approve
        ? await oauth().approveAuthorization(authorizationId)
        : await oauth().denyAuthorization(authorizationId);
      if (error) {
        setBusy(false);
        return setError(approve ? "Approval failed. Please try again." : "Cancelling failed. Please try again.");
      }
      const target = data?.redirect_url ?? data?.redirect_to;
      if (!target) {
        setBusy(false);
        return setError("The sign-in service did not return a destination.");
      }
      window.location.href = target;
    } catch {
      setBusy(false);
      setError("The sign-in service could not be reached. Please try again.");
    }
  }

  const clientName = details?.client?.name ?? details?.client?.client_name ?? "An app";
  const redirect = details?.client?.redirect_uri ?? details?.redirect_uri ?? details?.client?.uri;
  const scopes = (details?.scope ?? "openid email profile").split(/\s+/).filter(Boolean);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6">
        {error ? (
          <div role="alert">
            <h1 className="font-heading text-lg font-semibold text-foreground">Connection could not continue</h1>
            <p className="mt-2 font-body text-sm text-muted-foreground">{error}</p>
          </div>
        ) : !details ? (
          <p role="status" className="flex items-center gap-2 font-body text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading connection request…
          </p>
        ) : (
          <>
            <ShieldCheck className="h-8 w-8 text-primary" aria-hidden="true" />
            <h1 className="mt-3 font-heading text-xl font-semibold text-foreground">Connect {clientName} to Scholars University</h1>
            {email && <p className="mt-1 font-body text-xs text-muted-foreground">Signed in as {email}</p>}
            <p className="mt-4 font-body text-sm text-foreground">
              {clientName} will be able to read your courses, progress and assignments, and search the catalog, while acting as you.
            </p>
            {redirect && <p className="mt-2 break-all font-body text-xs text-muted-foreground">Returns to: {redirect}</p>}
            <ul className="mt-4 space-y-1 font-body text-sm text-muted-foreground">
              {scopes.map((s) => <li key={s}>• {scopeLabel(s)}</li>)}
            </ul>
            <p className="mt-4 font-body text-xs text-muted-foreground">This does not bypass Scholars University's permissions or data rules.</p>
            <div className="mt-6 flex gap-3">
              <button disabled={busy} onClick={() => decide(true)} className="btn-primary flex-1">Approve</button>
              <button disabled={busy} onClick={() => decide(false)} className="btn-ghost flex-1">Cancel connection</button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
