import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";

// Public browser configuration only; deployment environment values still take precedence.
const PUBLIC_SUPABASE_DEFAULTS = {
  VITE_SUPABASE_URL: "https://hudwtgnqbboygcqzppgx.supabase.co",
  VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_wv0oyiAt6q5MlpcBzabWcg_dJHanEWU",
  VITE_SUPABASE_PROJECT_ID: "hudwtgnqbboygcqzppgx",
} as const;

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const define = Object.fromEntries(
    Object.entries(PUBLIC_SUPABASE_DEFAULTS).map(([key, fallback]) => [
      `import.meta.env.${key}`,
      JSON.stringify(env[key] || fallback),
    ]),
  );

  return {
    define,
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
    },
    plugins: [react(), mcpPlugin(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
