import { describe, expect, it } from "vitest";
import { publicPageview } from "../apps/web/lib/analytics";

const view = (path: string) =>
  publicPageview({ type: "pageview", url: `https://kebab.news${path}` });

describe("public web analytics", () => {
  it.each([
    "/",
    "/artikel",
    "/themen",
    "/artikel/bericht-a12b34",
    "/lernen/framing",
  ])("keeps only the public path of %s", (path) => {
    expect(view(`${path}?q=privat&angemeldet=1#abschnitt`)).toEqual({
      type: "pageview",
      url: `https://kebab.news${path}`,
    });
  });

  it.each([
    "/anmelden",
    "/redaktion",
    "/datenschutz",
    "/impressum",
    "/api/auth/magic-link/verify?token=secret",
    "/artikel/private@example.org",
    "/unbekannt",
  ])("drops %s", (path) => expect(view(path)).toBeNull());
});
