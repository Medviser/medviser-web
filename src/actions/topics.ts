"use server";
import { revalidatePath } from "next/cache";
import { bulkInsertTopic, deleteTopic, insertTopic, updateTopic } from "@/data/topics";
import { topicSchema } from "@/lib/schemas/index";
import type { TopicFormValues } from "@/lib/types/schema";
import { getUserWithPermission } from "@/lib/auth/permissions/get-user-with-permission";
import * as z from "zod"

export async function createTopic(values: TopicFormValues) {
     const parsed = topicSchema.safeParse(values);
     if (!parsed.success) {
          console.error(parsed.error)
          return { error: "Ստուգեք թեմայի անունն ու մասնագիտությունը։" };
     }
     
     const user = await getUserWithPermission({
          topic: ["create"],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։"};

     try {
          await insertTopic(parsed.data);
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց ստեղծել թեման։" };
     }

     revalidatePath("/admin/topics");
     revalidatePath("/admin/questions/editor");
     return { success: true };
}

export async function editTopic(id: string, values: TopicFormValues) {
     if (typeof id !== "string" || !id.trim()) return { error: "ID-ն պարտադիր է։" };
     const parsed = topicSchema.safeParse(values);
     if (!parsed.success) {
          console.error(parsed.error)
          return { error: "Մուտքագրեք թեմայի անունը։" };
     }
     
     const user = await getUserWithPermission({
          topic: ["update"],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։", };

     try {
          const updated = await updateTopic(id, parsed.data.name_hy) 
          if (!updated) return { error: "Թեման չի գտնվել։" };
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց պահպանել թեման։" };
     }

     revalidatePath("/admin/topics");
     revalidatePath("/admin/questions/editor");
     return { success: true };
}

export async function removeTopic(id: string) {
     if (typeof id !== "string" || !id.trim()) return { error: "ID-ն պարտադիր է։" };
     const user = await getUserWithPermission({
          topic: ["delete"],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։", };
     try {
          if (!(await deleteTopic(id))) {
               return { error: "Թեման չի գտնվել։" };
          }
     } catch (error) {
          const cause = error instanceof Error ? error.cause ?? error : error;
          if (
               cause &&
               typeof cause === "object" &&
               "code" in cause &&
               cause.code === "23503"
          ) {
               return { error: "Թեման կցված է հարցերի։ Նախ հեռացրեք այդ կապերը։" };
          }
          return { error: "Չհաջողվեց ջնջել թեման։" };
     }
     revalidatePath("/admin/questions/editor");
     return { success: true };
}

export async function importTopics(input: TopicFormValues[]) {
     const user = await getUserWithPermission({
          topic: ["create"],
     });
     if (!user) return {
          error: "Այս գործողության համար իրավունք չունեք։",
     };
     const parsed = z.array(topicSchema).safeParse(input);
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
          const inserted = await bulkInsertTopic(parsed.data);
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