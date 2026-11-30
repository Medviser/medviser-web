"use server"
import { bulkInsertSpecialty, deleteSpecialty, insertSpecialty, updateSpecialty } from "@/data/specialties";
import { getUserWithPermission } from "@/lib/auth/permissions/get-user-with-permission";
import { specialtyDataSchema } from "@/lib/schemas/index";
import type { SpecialtyFormData } from "@/lib/types/schema";
import { revalidatePath } from "next/cache";
import * as z from "zod"

export async function createSpecialty(values: SpecialtyFormData){
     const validated = specialtyDataSchema.safeParse(values);
     if (!validated.success) {
          console.error(validated.error);
          return { error: "Ստուգեք լրացված դաշտերը։" }
     };

     const user = await getUserWithPermission({
          specialty: ["create"]
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։"};

     try {
          await insertSpecialty(validated.data);
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց պահպանել մասնագիտությունը։ Կրկին փորձեք։" };
     }

     revalidatePath("/admin/specialties");
     return { success: true };
}
export async function editSpecialty(id: string, values: SpecialtyFormData){
     if (typeof id !== "string" || !id.trim()) {
          return { error: "ID-ն պարտադիր է։" };
     }
     const validated = specialtyDataSchema.safeParse(values);
     if (!validated.success) {
          console.error(validated.error);
          return { error: "Ստուգեք լրացված դաշտերը։" }
     };
     
     const user = await getUserWithPermission({
          specialty: ["update"]
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։"};

     try {
          await updateSpecialty(id, validated.data);
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց պահպանել մասնագիտությունը։ Կրկին փորձեք։" };
     }

     revalidatePath("/admin/specialties");
     return { success: true };
}
export async function removeSpecialty(id: string) {
     if (typeof id !== "string" || !id.trim()) {
          return { error: "ID-ն պարտադիր է։" };
     }

     const user = await getUserWithPermission({
          specialty: ["delete"]
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։"};

     try {
          const deletedId = await deleteSpecialty(id.trim());
          if (deletedId === null) return { error: "Մասնագիտությունը չի գտնվել։" };
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց ջնջել մասնագիտությունը։ Կրկին փորձեք։" };
     }
     return { success: true };
}

export async function importSpecialties(input: SpecialtyFormData[]) {
     const user = await getUserWithPermission({
          specialty: ["create"],
     });
     if (!user) return {
          error: "Այս գործողության համար իրավունք չունեք։",
     };
     const parsed = z.array(specialtyDataSchema).safeParse(input);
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
          const inserted = await bulkInsertSpecialty(parsed.data);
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