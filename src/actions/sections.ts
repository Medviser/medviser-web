"use server";
import { revalidatePath } from "next/cache";
import { bulkInsertSections, deleteSection, insertSection, updateSection } from "@/data/sections";
import { sectionSchema } from "@/lib/schemas/index";
import type { SectionFormValues } from "@/lib/types/schema";
import { getUserWithPermission } from "@/lib/auth/permissions/get-user-with-permission";
import * as z from "zod"

async function saveSection(values: SectionFormValues, id?: string): Promise<{
     error?: string,
     success?: boolean
}> {
     const parsed = sectionSchema.safeParse(values);
     if (!parsed.success) {
          console.error(parsed.error);
          return { error: "Ստուգեք լրացված դաշտերը։" }
     };

     const user = await getUserWithPermission({
          section: [id === undefined ? "create" : "update",],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։",};

     try {
          if (id === undefined) {
               await insertSection(parsed.data);
          } else if (!(await updateSection(id, parsed.data))) {
               return { error: "Բաժինը չի գտնվել։" };
          }
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց պահպանել բաժինը։" };
     }

     revalidatePath("/admin/sections");
     return { success: true };
}

export async function createSection(values: SectionFormValues) {
     return saveSection(values);
}

export async function editSection(id: string, values: SectionFormValues) {
     if (typeof id !== "string" || !id.trim()) return { error: "Բաժնի ID-ն պարտադիր է։" };
     return saveSection(values, id);
}

export async function removeSection(id: string) {
     if (typeof id !== "string" || !id.trim()) return { error: "Բաժնի ID-ն պարտադիր է։" };

     const user = await getUserWithPermission({
          section: ["delete"],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։",};

     try {
          if (!(await deleteSection(id))) return { error: "Բաժինը չի գտնվել։" };
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց ջնջել բաժինը։ Հնարավոր է՝ այն հարցեր ունի։" };
     }
     return { success: true };
}

export async function importSections(input: SectionFormValues[]) {
     const user = await getUserWithPermission({
          section: ["create"],
     });
     if (!user) return {
          error: "Այս գործողության համար իրավունք չունեք։",
     };
     const parsed = z.array(sectionSchema).safeParse(input);
     if (!parsed.success) return {
          error: "Ներմուծվող տվյալներն անվավեր են։",
     };
     if (parsed.data.length === 0) return {
          error: "Ներմուծման տվյալները դատարկ են։",
     };
     if (parsed.data.length > 500) return {
          error: "Միանգամից թույլատրվում է առավելագույնը 500 գրառում։",
     };
     try {
          const inserted = await bulkInsertSections(parsed.data);
          return {
               success: true,
               data: inserted,
               count: inserted.length,
               skipped: parsed.data.length - inserted.length,
          };
     } catch (e) {
          console.error(e)
          return {
               error: "Ներմուծումը չստացվեց։ Ստուգեք կրկնվող կամ անվավեր տվյալները։",
          };
     }
}