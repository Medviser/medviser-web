import Papa from "papaparse";
import { z } from "zod";
import type { FileFormat } from "../types";
import { parseJSONField } from "../utils";

interface ImportOptions<T> {
  schema: z.ZodType<T>;
  format: FileFormat;

  transformRow?: (
    row: Record<keyof T, unknown>,
  ) => unknown;
}

export async function importData<T>({
  file,
  schema,
  format,
  transformRow,
}: ImportOptions<T> & {
  file: File;
}): Promise<T[]> {
  if (file.size === 0) {
    throw new Error("Ֆայլը դատարկ է։");
  }

  const text = await file.text();

  let rows: unknown;

  if (format === "json") {
    try {
      rows = parseJSONField(text.replace(/^\uFEFF/, ""));
    } catch {
      throw new Error("JSON ֆայլի կառուցվածքն անվավեր է։");
    }
  } else {
    const result = Papa.parse<Record<string, string>>(
      text,
      {
        header: true,
        skipEmptyLines: "greedy",
      },
    );

    if (result.errors.length > 0) {
      throw new Error(
        `CSV-ի սխալ՝ ${result.errors[0].message}`,
      );
    }

    rows = result.data;
  }

  if (!Array.isArray(rows)) {
    throw new Error(
      "Ֆայլը պետք է պարունակի տվյալների զանգված։",
    );
  }

  const normalizedRows = rows.map((row) => {
    if (
      !transformRow ||
      typeof row !== "object" ||
      row === null ||
      Array.isArray(row)
    ) {
      return row;
    }

    return transformRow(
      row as Record<keyof T, unknown>,
    );
  });

  const parsed = z.array(schema).safeParse(normalizedRows);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    console.error(parsed.error)
    throw new Error(
      `Ներմուծման սխալ (${firstIssue?.path.join(".") ?? "տվյալներ"})՝ ${firstIssue?.message ?? "Անվավեր տվյալներ"}`,
    );
  }

  return parsed.data;
}