import { asc, eq } from "drizzle-orm";
import { sections, specialties } from "@/db/schema";
import { db } from "@/lib/drizzle";
import type { SectionFormValues } from "@/lib/types/schema";
import { cache } from "react";

export const getSections = cache(async() => {
     return db.select({
          id: sections.id,
          name_hy: sections.name_hy,
          sort_order: sections.sort_order,
          specialty: specialties.name_hy,
          specialty_id: sections.specialty_id
     }).from(sections).innerJoin(specialties, eq(sections.specialty_id, specialties.id)).orderBy(asc(specialties.sort_order), asc(sections.sort_order), asc(sections.id));
})

export const getSectionById = cache(async(id: string) => {
     const [section] = await db.select().from(sections).where(eq(sections.id, id)).limit(1);
     return section ?? null;
})

export function insertSection(values: SectionFormValues) {
     return db.insert(sections).values(values);
}

export async function updateSection(id: string, values: SectionFormValues) {
     const [updated] = await db.update(sections).set(values).where(eq(sections.id, id)).returning({ id: sections.id });
     return updated?.id ?? null;
}

export async function deleteSection(id: string) {
     const [deleted] = await db.delete(sections).where(eq(sections.id, id)).returning({ id: sections.id });
     return deleted?.id ?? null;
}

export async function bulkInsertSections(values: SectionFormValues[]){
     if (values.length === 0) return [];
     return await db.insert(sections).values(values).onConflictDoNothing({
          target: [
               sections.specialty_id,
               sections.name_hy,
          ],
     }).returning({
          id: sections.id,
          name_hy: sections.name_hy,
          sort_order: sections.sort_order,
          specialty: specialties.name_hy,
          specialty_id: sections.specialty_id
     });
}