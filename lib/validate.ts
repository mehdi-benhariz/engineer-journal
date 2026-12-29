import type { z } from "zod";

type Describe = (path: PropertyKey[]) => string;

const defaultDescribe: Describe = (path) => path.map(String).join(".") || "(root)";

/** Parses data, or throws one readable error that lists every problem at once. */
export function parseOrThrow<T extends z.ZodType>(
  schema: T,
  data: unknown,
  file: string,
  describe: Describe = defaultDescribe,
): z.infer<T> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  fail(
    file,
    result.error.issues.map((issue) => `${describe(issue.path)}: ${issue.message}`),
  );
}

export function fail(file: string, problems: string[]): never {
  throw new Error(
    `\n\n${file} is not valid (${problems.length} ${problems.length === 1 ? "problem" : "problems"}):\n` +
      problems.map((p) => `  - ${p}`).join("\n") +
      "\n",
  );
}
