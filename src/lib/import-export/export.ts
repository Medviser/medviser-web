import Papa from "papaparse";
import { z } from "zod";
import type { FileFormat } from "../types";

interface ExportOptions<T extends Record<string, unknown>> {
  data: unknown[];
  schema: z.ZodType<T>;
  columns: readonly (keyof T & string)[];
  filename: string;
  format: FileFormat;
}

export function exportData<T extends Record<string, unknown>>({
  data,
  schema,
  columns,
  filename,
  format,
}: ExportOptions<T>) {
  if (!columns.length) {
    throw new Error("Արտածման սյունակներ նշված չեն։");
  }

  const rows = data.map((item) => {
    if (
      typeof item !== "object" ||
      item === null ||
      Array.isArray(item)
    ) {
      throw new Error("Արտածվող գրառումն անվավեր է։");
    }

    const record = item as Record<string, unknown>;

    return Object.fromEntries(
      columns.map((column) => [
        column,
        record[column],
      ]),
    );
  });

  const validated = z.array(schema).safeParse(rows);

  if (!validated.success) {
    const issue = validated.error.issues[0];

    throw new Error(
      `Տվյալների ստուգումը չստացվեց։ ` +
      `${issue?.path.join(".")}: ${issue?.message}`,
    );
  }

  const exportRows = validated.data;

  let content: string;
  let mimeType: string;

  if (format === "json") {
    content = JSON.stringify(exportRows, null, 2);
    mimeType = "application/json;charset=utf-8";
  } else {
    content = Papa.unparse(
      {
        fields: [...columns],
        data: exportRows.map((row) =>
          columns.map((column) => {
            const value = row[column];

            if (value == null) return "";

            if (typeof value === "object") {
              return JSON.stringify(value);
            }

            return String(value);
          }),
        ),
      },
      {
        escapeFormulae: true,
      },
    );

    mimeType = "text/csv;charset=utf-8";
  }

  const blob = new Blob(
    [format === "csv" ? "\uFEFF" : "", content],
    { type: mimeType },
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${filename}.${format}`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}