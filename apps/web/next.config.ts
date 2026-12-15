import { config } from "dotenv";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// In the monorepo, `next dev`/`next build` run with apps/web as the project
// root, so Next only auto-loads apps/web/.env — but our .env lives at the repo
// root (shared with the worker). Load it here. On Vercel, env vars come from
// the dashboard and these files simply don't exist, so this is a no-op there.
config({ path: "../../.env.local", quiet: true });
config({ path: "../../.env", quiet: true });

// Vercel hides sensitive production values. Report the TLS configuration
// during deployment without printing a URL, credentials or other DB details.
if (process.env.VERCEL === "1" && process.env.DATABASE_URL) {
  const params = URL.canParse(process.env.DATABASE_URL)
    ? new URL(process.env.DATABASE_URL).searchParams
    : new URLSearchParams();
  if (params.get("sslmode") !== "verify-full" && params.get("sslrootcert") !== "system") {
    console.warn(
      "[database] Check TLS before launch. Expected sslmode=verify-full for the external PostgreSQL connection."
    );
  }
}

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
          },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  // Node-only server libraries kept out of the bundle (required at runtime).
  //
  // kysely is here even though we never use it: better-auth's core depends on
  // @better-auth/kysely-adapter, which lazily (await import) pulls in three
  // sqlite-dialect modules that import symbols removed in kysely 0.29
  // (DEFAULT_MIGRATION_TABLE). We use the drizzle adapter on Postgres, so those
  // sqlite paths never execute — but Turbopack statically traces the lazy
  // imports and the build fails on the export mismatch. Marking kysely external
  // stops Turbopack parsing it; at runtime the sqlite branch is never hit.
  serverExternalPackages: ["nodemailer", "kysely"],
};

export default withNextIntl(nextConfig);
