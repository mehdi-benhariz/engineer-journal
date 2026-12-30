import siteJson from "@/data/site.json";
import { siteSchema } from "@/lib/schema";
import { parseOrThrow } from "@/lib/validate";

export const site = parseOrThrow(siteSchema, siteJson, "data/site.json");

/** Netlify sets URL to the site's main address: the custom domain once there is one. */
const netlifyUrl = process.env.NETLIFY ? process.env.URL : undefined;

/**
 * Public origin, no trailing slash. Canonical links must point to a host that
 * answers, so the address that is really being deployed wins over data/site.json.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || netlifyUrl || site.url).replace(/\/+$/, "");

export const absoluteUrl = (path = "/") => new URL(path, siteUrl).toString();
