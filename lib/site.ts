import siteJson from "@/data/site.json";
import { siteSchema } from "@/lib/schema";
import { parseOrThrow } from "@/lib/validate";

export const site = parseOrThrow(siteSchema, siteJson, "data/site.json");

/** Public origin, no trailing slash. NEXT_PUBLIC_SITE_URL overrides data/site.json. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || site.url).replace(/\/+$/, "");

export const absoluteUrl = (path = "/") => new URL(path, siteUrl).toString();
