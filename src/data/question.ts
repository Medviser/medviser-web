import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/drizzle";
import { questions, questionTopics, sections, specialties, topics } from "@/db/schema";
import type { QuestionFormValues } from "@/lib/types/schema";
import { createId } from "@paralleldrive/cuid2";
import { cache } from "react";

export const getQuestionEditorOptions = cache(async() => {
     const [specialtyOptions, sectionOptions, topicOptions] = await Promise.all([
          db.select({
               id: specialties.id,
               name_hy: specialties.name_hy,
          }).from(specialties).orderBy(asc(specialties.sort_order), asc(specialties.name_hy)),
          db.select({
               id: sections.id,
               name_hy: sections.name_hy,
               specialty_id: sections.specialty_id,
          }).from(sections).orderBy(asc(sections.sort_order), asc(sections.name_hy)),
          db.select({
               id: topics.id,
               name_hy: topics.name_hy,
               specialty_id: topics.specialty_id,
          }).from(topics).orderBy(asc(topics.name_hy)),
     ]);
     return {
          specialties: specialtyOptions,
          sections: sectionOptions,
          topics: topicOptions,
     };
})
export const getQuestions = cache(async() => {
     return await db.select({
          id: questions.id,
          number: questions.number,
          stem: questions.stem,
          status: questions.status,
          section: sections.name_hy,
     }).from(questions).innerJoin(sections, eq(questions.section_id, sections.id)).orderBy(asc(sections.sort_order), asc(questions.number), asc(questions.id));
})
export const getQuestionForEdit = cache(async(id: string): Promise<QuestionFormValues | null> => {
     const [[question], links] = await Promise.all([
          db.select().from(questions).where(eq(questions.id, id)).limit(1),
          db.select({ topic_id: questionTopics.topic_id }).from(questionTopics).where(eq(questionTopics.question_id, id)),
     ]);

     if (!question) return null;

     return {
          specialty_id: question.specialty_id,
          section_id: question.section_id,
          topic_ids: links.map(({ topic_id }) => topic_id),
          number: question.number,
          stem: question.stem,
          options: question.options,
          correct_option_id: question.correct_option_id,
          explanation: question.explanation,
          note: question.note ?? "",
          sources: question.sources,
          shuffle: question.shuffle,
     };
})
export const getQuestionsForExport = cache(async() => {
     const [rows, links] = await db.batch([
          db.select({
               id: questions.id,
               specialty_id: questions.specialty_id,
               section_id: questions.section_id,
               number: questions.number,
               stem: questions.stem,
               options: questions.options,
               correct_option_id: questions.correct_option_id,
               explanation: questions.explanation,
               note: questions.note,
               sources: questions.sources,
               shuffle: questions.shuffle,
          }).from(questions),
          db.select({
               question_id: questionTopics.question_id,
               topic_id: questionTopics.topic_id,
          }).from(questionTopics),
     ]);
     const topicsByQuestion = new Map<string, string[]>();
     for (const link of links) {
          const ids = topicsByQuestion.get(link.question_id) ?? [];
          ids.push(link.topic_id);
          topicsByQuestion.set(link.question_id, ids);
     }
     return rows.map((question) => ({
          specialty_id: question.specialty_id,
          section_id: question.section_id,
          topic_ids: topicsByQuestion.get(question.id) ?? [],
          number: question.number,
          stem: question.stem,
          options: question.options,
          correct_option_id: question.correct_option_id,
          explanation: question.explanation,
          note: question.note ?? "",
          sources: question.sources,
          shuffle: question.shuffle,
     }));
})
export const getQuestionById = cache(async(id: string)=>{
     const [question] = await db.select().from(questions).where(eq(questions.id, id)).limit(1);
     return question ?? null
})
export const insertQuestion = async(values: QuestionFormValues) => {
     const { topic_ids, ...question } = values;
     const id = createId();
     const insert = db.insert(questions).values({ ...question, id });
     const links = [...new Set(topic_ids)].map((topicId) => ({
          question_id: id,
          topic_id: topicId,
     }));
     if (links.length === 0) {
          await insert;
     } else {
          await db.batch([insert, db.insert(questionTopics).values(links)]);
     }
     return id;
}
export async function updateQuestion(id: string, values: QuestionFormValues) {
     const { topic_ids, ...question } = values;
     const update = db.update(questions).set(question).where(eq(questions.id, id)).returning({ id: questions.id });
     const deleteLinks = db.delete(questionTopics).where(eq(questionTopics.question_id, id));
     const links = [...new Set(topic_ids)].map((topicId) => ({
          question_id: id,
          topic_id: topicId,
     }));
     const [updated] = links.length === 0 ? await db.batch([update, deleteLinks]) : await db.batch([
          update,
          deleteLinks,
          db.insert(questionTopics).values(links),
     ]);
     if (updated.length === 0) throw new Error("Հարցը չի գտնվել։");
     return updated[0].id;
}
export async function deleteQuestion(id: string) {
     const [, [deleted]] = await db.batch([
          db.delete(questionTopics).where(eq(questionTopics.question_id, id)),
          db.delete(questions).where(eq(questions.id, id)).returning({ id: questions.id }),
     ]);
     return deleted?.id ?? null;
}
export async function bulkInsertQuestions(values: QuestionFormValues[]) {
     if (values.length === 0) return [];
     const prepared = values.map(({ topic_ids, ...question }) => ({
          id: createId(),
          question,
          topic_ids: [...new Set(topic_ids)],
     }));
     const questionValues = prepared.map(({ id, question }) => ({
          id,
          ...question,
     }));
     const links = prepared.flatMap(({ id, topic_ids }) =>
          topic_ids.map((topic_id) => ({
               question_id: id,
               topic_id,
          })),
     );
     const insert = db.insert(questions).values(questionValues);
     if (links.length > 0) {
          await db.batch([
               insert,
               db.insert(questionTopics).values(links),
          ]);
     } else {
          await insert;
     }
     return db.select({
          id: questions.id,
          number: questions.number,
          stem: questions.stem,
          status: questions.status,
          section: sections.name_hy,
     }).from(questions).innerJoin(sections, eq(questions.section_id, sections.id)).where(inArray(questions.id, prepared.map(({ id }) => id)));
}