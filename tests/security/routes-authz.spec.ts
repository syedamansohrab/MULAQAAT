import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assertOwner, assertParticipant, ForbiddenError, PUBLIC_ROUTES } from "@/lib/authz";

function collectRouteFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectRouteFiles(full));
    } else if (entry.name === "route.ts") {
      results.push(full);
    }
  }
  return results;
}

describe("API Route Authorization Guard Audit (FR-G1, OWASP A01)", () => {
  it("ensures every API route is either in PUBLIC_ROUTES or uses withAuth/withRole", () => {
    const apiRoot = path.resolve(process.cwd(), "src/app/api");
    const routeFiles = collectRouteFiles(apiRoot);
    expect(routeFiles.length).toBeGreaterThan(10);

    for (const file of routeFiles) {
      const rel =
        "/api/" +
        path
          .relative(apiRoot, path.dirname(file))
          .split(path.sep)
          .join("/");
      const normalized = rel.replace(/\/$/, "");

      if ((PUBLIC_ROUTES as readonly string[]).includes(normalized)) {
        continue;
      }

      const source = fs.readFileSync(file, "utf8");
      const hasGuard = source.includes("withAuth") || source.includes("withRole");
      expect(hasGuard, `Route ${normalized} is missing withAuth/withRole guard`).toBe(true);
    }
  });

  it("blocks cross-user access via assertParticipant and assertOwner", () => {
    expect(() => assertParticipant("u3", "u1", "u2")).toThrow(ForbiddenError);
    expect(() => assertParticipant("u1", "u1", "u2")).not.toThrow();

    expect(() => assertOwner("u2", "u1")).toThrow(ForbiddenError);
    expect(() => assertOwner("u1", "u1")).not.toThrow();
  });
});
