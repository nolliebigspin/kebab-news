import { auth } from "@kebab/auth";
import { headers } from "next/headers";
import { cache } from "react";

// React deduplicates reads within one server render, never across users.
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});
