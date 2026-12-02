"use client"
import HeadingActions from "@/components/admin/header-actions";
import QuestionsList from "./list";
import { useMemo, useState } from "react";
import type { getQuestions } from "@/data/question";
import useCRUD from "@/hooks/use-crud";
import { exportData } from "@/lib/import-export/export";
import { questionSchema } from "@/lib/schemas";
import { toast } from "sonner";
import { importData } from "@/lib/import-export/import";
import { exportQuestions, importQuestions } from "@/actions/questions";
import { normalizeBool, parseJSONField } from "@/lib/utils";
import type { FileFormat } from "@/lib/types";

const columns = ["specialty_id","section_id","topic_ids","number","stem","options","correct_option_id","explanation","note","sources","shuffle"] as const;

interface QuestionsContentProps{
     questions: Awaited<ReturnType<typeof getQuestions>>
}
export default function QuestionsContent({questions}: QuestionsContentProps){
     const [search, setSearch] = useState("")
     const {data, remove, updateAll} = useCRUD(questions)
     const filteredQuestions = useMemo(()=>data.filter(val=>val.stem.toLowerCase().includes(search.toLowerCase())),[data, search.toLowerCase])
     async function handleExport(format: FileFormat) {
          const result = await exportQuestions();
          if ("error" in result) {
               throw new Error(result.error);
          }
          exportData({
               data: result.data,
               schema: questionSchema,
               columns,
               filename: "medviser-questions",
               format,
          });
          toast.success("Հարցերն արտածվեցին։");
     }
     async function handleImport(file: File, format: FileFormat) {
          const rows = await importData({
               file,
               format,
               schema: questionSchema,
               transformRow: (row) => {
                    if (format === "json") return row;
                    return {
                         ...row,
                         number: row.number === "" ? undefined : Number(row.number),
                         topic_ids: parseJSONField(String(row.topic_ids)),
                         options: parseJSONField(String(row.options)),
                         sources: parseJSONField(String(row.sources)),
                         shuffle: normalizeBool(row.shuffle),
                    };
               },
          });
          if (rows.length === 0) {
               toast.info("Ներմուծման ֆայլը դատարկ է։");
               return;
          }
          const result = await importQuestions(rows);
          if ("error" in result) {
               throw new Error(result.error);
          }
          updateAll(result.data);
          toast.success(`${result.count} հարց ներմուծվեց, ${result.skipped} կրկնվող հարց բաց թողնվեց։`);
     }
     return (
          <div className="space-y-3">
               <h1 className="font-semibold text-xl md:text-2xl lg:text-3xl">Հարցեր</h1>
               <HeadingActions
                    href="/admin/questions/editor"
                    search={search}
                    onSearchChange={setSearch}
                    resultCount={filteredQuestions.length}
                    placeholder="Հարցերի որոնում"
                    cols={columns}
                    onExport={handleExport}
                    onImport={handleImport}
               />
               <QuestionsList questions={filteredQuestions} onRemove={remove}/>
          </div>
     );
}