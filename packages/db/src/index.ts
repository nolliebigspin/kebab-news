import { env } from "@kebab/env";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

// Self-hosted Postgres. Disable prepared statements for pooler compatibility.
const client = postgres(env.DATABASE_URL, { prepare: false });

export const db = drizzle(client, { schema });
export type DB = typeof db;

export * from "./schema";
