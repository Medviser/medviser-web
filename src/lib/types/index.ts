import type { sponsors } from "@/db/schema";

export type NamedOption = { id: string; name_hy: string };
export type SpecialtyOption = NamedOption & { specialty_id: string };
export type SponsorOption = Pick<typeof sponsors.$inferSelect, "id" | "name">;
export type FileFormat = "csv" | "json";