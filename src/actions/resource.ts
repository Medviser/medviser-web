"use server";
import * as z from "zod"
import { revalidatePath } from "next/cache";
import { bulkInsertResources, deleteResource, insertResource, updateResource } from "@/data/resources";
import { resourceSchema } from "@/lib/schemas/index";
import type { ResourceFormValues } from "@/lib/types/schema";
import { getUserWithPermission } from "@/lib/auth/permissions/get-user-with-permission";

type ResourceResult = { success: true } | { error: string };

export async function createResource(values: ResourceFormValues): Promise<ResourceResult> {
     const parsed = resourceSchema.safeParse(values);
     if (!parsed.success) {
          console.error(parsed.error);
          return { error: "Ստուգեք լրացված դաշտերը։" }
     };

     const user = await getUserWithPermission({
          resource: ["create"],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։"};

     try {
          await insertResource(parsed.data);
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց ստեղծել ռեսուրսը։" };
     }

     revalidatePath("/admin/resources");
     return { success: true };
}

export async function editResource(id: string, values: ResourceFormValues): Promise<ResourceResult> {
     if (typeof id !== "string" || !id.trim()) {
          return { error: "Ռեսուրսի ID-ն պարտադիր է։" };
     }

     const parsed = resourceSchema.safeParse(values);
     if (!parsed.success) {
          console.error(parsed.error);
          return { error: "Ստուգեք լրացված դաշտերը։" }
     };

     const user = await getUserWithPermission({
          resource: ["update"],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։"};

     try {
          if (!(await updateResource(id, parsed.data))) {
               return { error: "Ռեսուրսը չի գտնվել։" };
          }
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց պահպանել ռեսուրսը։" };
     }

     revalidatePath("/admin/resources");
     return { success: true };
}

export async function removeResource(id: string): Promise<ResourceResult> {
     if (typeof id !== "string" || !id.trim()) {
          return { error: "Ռեսուրսի ID-ն պարտադիր է։" };
     }

     const user = await getUserWithPermission({
          resource: ["delete"],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։"};

     try {
          if (!(await deleteResource(id))) {
               return { error: "Ռեսուրսը չի գտնվել։" };
          }
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց ջնջել ռեսուրսը։" };
     }
     return { success: true };
}

export async function importResources(input: ResourceFormValues[]) {
     const user = await getUserWithPermission({
          resource: ["create"],
     });
     if (!user) return {
          error: "Այս գործողության համար իրավունք չունեք։",
     };
     const parsed = z.array(resourceSchema).safeParse(input);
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
          const inserted = await bulkInsertResources(parsed.data);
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