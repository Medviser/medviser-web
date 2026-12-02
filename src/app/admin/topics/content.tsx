"use client"
import HeadingActions from "@/components/admin/header-actions";
import type { getTopics } from "@/data/topics";
import TopicList from "./list";
import { useMemo, useState } from "react";
import { exportData } from "@/lib/import-export/export";
import { topicSchema } from "@/lib/schemas";
import { toast } from "sonner";
import { importData } from "@/lib/import-export/import";
import { importTopics } from "@/actions/topics";
import useCRUD from "@/hooks/use-crud";
import type { FileFormat } from "@/lib/types";

const columns = ["name_hy","specialty_id"] as const;

interface TopicsContentProps{
     topics: Awaited<ReturnType<typeof getTopics>>
}
export default function TopicsContent({topics}: TopicsContentProps) {
     const [search, setSearch] = useState("")
     const {data, remove, updateAll} = useCRUD(topics)
     const filteredTopics = useMemo(()=>data.filter(val=>val.name_hy.includes(search.toLowerCase())),[data, search.toLowerCase])
     function handleExport(format: FileFormat) {
          exportData({
               data,
               schema: topicSchema,
               columns,
               filename: "medviser-topics",
               format,
          });
          toast.success("Տվյալներն արտածվեցին։");
     }
     async function handleImport(file: File,format: FileFormat) {
          const rows = await importData({
               file,
               format,
               schema: topicSchema,
               transformRow: (row) => ({
                    name_hy: row.name_hy,
                    specialty_id: row.specialty_id,
               }),
          });
          if (rows.length === 0) {
               toast.info("Ներմուծման ֆայլը տվյալներ չի պարունակում։");
               return;
          }
          const result = await importTopics(rows);
          if ("error" in result) {
               throw new Error(result.error);
          }
          toast.success(`${result.count} թեմա ներմուծվեց, ${result.skipped} կրկնվող գրառում բաց թողնվեց։`,);
          updateAll(result.data)
     }
     return (
          <div className="space-y-4">
               <h1 className="text-2xl font-semibold">Թեմաներ</h1>
               <HeadingActions
                    href="/admin/topics/editor"
                    search={search}
                    onSearchChange={setSearch}
                    resultCount={filteredTopics.length}
                    cols={columns}
                    onExport={handleExport}
                    onImport={handleImport}
               />
               <TopicList topics={filteredTopics} onRemove={remove}/>
          </div>
     );
}