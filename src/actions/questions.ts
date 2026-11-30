"use server"
import { bulkInsertQuestions, deleteQuestion, getQuestionsForExport, insertQuestion, updateQuestion } from "@/data/question";
import { getUserWithPermission } from "@/lib/auth/permissions/get-user-with-permission";
import { questionSchema } from "@/lib/schemas/index";
import type { QuestionFormValues } from "@/lib/types/schema";
import { revalidatePath } from "next/cache";
import * as z from "zod"

export async function createQuestion(values: QuestionFormValues){
     const validated = questionSchema.safeParse(values);
     if (!validated.success) {
          console.error(validated.error);
          return { error: "Ստուգեք լրացված դաշտերը։" }
     };
     const user = await getUserWithPermission({
          question: ["create"],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։"};
     try {
          await insertQuestion(validated.data);
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց պահպանել հարցը։ Կրկին փորձեք։" };
     }
     revalidatePath("/admin/questions");
     return { success: true };
}
export async function editQuestion(id: string, values: QuestionFormValues) {
     if (typeof id !== "string" || !id.trim()) {
          return { error: "Հարցի ID-ն պարտադիր է։" };
     }

     const parsed = questionSchema.safeParse(values);
     if (!parsed.success) {
          console.error(parsed.error);
          return { error: "Ստուգեք լրացված դաշտերը։" }
     };

     const user = await getUserWithPermission({
          question: ["update"],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։"};

     try {
          await updateQuestion(id, parsed.data);
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց պահպանել հարցը։" };
     }

     revalidatePath("/admin/questions");
     return { success: true };
}

export async function removeQuestion(id: string) {
     if (typeof id !== "string" || !id.trim()) {
          return { error: "Հարցի ID-ն պարտադիր է։" };
     }

     const user = await getUserWithPermission({
          question: ["delete"],
     });
     if (!user) return { error: "Այս գործողության համար իրավունք չունեք։"};

     try {
          if (!(await deleteQuestion(id))) {
               return { error: "Հարցը չի գտնվել։" };
          }
     } catch (e) {
          console.error(e)
          return { error: "Չհաջողվեց ջնջել հարցը։ Հնարավոր է՝ այն արդեն օգտագործվում է։" };
     }
     return { success: true };
}

export async function importQuestions(input: QuestionFormValues[]) {
     const user = await getUserWithPermission({
          question: ["create"],
     });
     if (!user) return {
          error: "Այս գործողության համար իրավունք չունեք։"
     };
     const parsed = z.array(questionSchema).safeParse(input);
     if (!parsed.success) return {
          error: "Ներմուծվող հարցերն անվավեր են։"
     };
     if (parsed.data.length === 0) return {
          error: "Ներմուծման տվյալները դատարկ են։"
     };
     if (parsed.data.length > 100) return {
          error: "Միանգամից թույլատրվում է առավելագույնը 100 հարց։"
     };
     try {
          const inserted = await bulkInsertQuestions(parsed.data);
          return {
               success: true,
               data: inserted,
               count: inserted.length,
               skipped: parsed.data.length - inserted.length,
          };
     } catch (error) {
          console.error(error);
          return { error: "Չհաջողվեց ներմուծել հարցերը։" };
     }
}

export async function exportQuestions() {
     const user = await getUserWithPermission({
          question: ["export"],
     });
     if (!user) return {
          error: "Այս գործողության համար իրավունք չունեք։",
     };
     return {
          success: true,
          data: await getQuestionsForExport(),
     };
}