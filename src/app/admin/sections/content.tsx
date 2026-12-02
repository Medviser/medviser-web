"use client"
import HeadingActions from "@/components/admin/header-actions";
import SectionsList from "./list";
import type { getSections } from "@/data/sections";
import { useMemo, useState } from "react";
import useCRUD from "@/hooks/use-crud";
import { exportData } from "@/lib/import-export/export";
import { sectionSchema } from "@/lib/schemas";
import { toast } from "sonner";
import { importSections } from "@/actions/sections";
import { importData } from "@/lib/import-export/import";
import type { FileFormat } from "@/lib/types";

const columns = ["name_hy","sort_order","specialty_id"] as const

interface SectionContentProps{
     sections: Awaited<ReturnType<typeof getSections>>
}
export default function SectionContent({sections}: SectionContentProps){
     const [search, setSearch] = useState("")
     const {data, remove, updateAll} = useCRUD(sections)
     const filteredSections = useMemo(()=>data.filter(val=>val.name_hy.toLowerCase().includes(search.toLowerCase())),[data, search.toLowerCase])
     function handleExport(format: FileFormat) {
          exportData({
               data,
               schema: sectionSchema,
               columns,
               filename: "medviser-sections",
               format,
          });
          toast.success("Տվյալներն արտածվեցին։");
     }
     async function handleImport(file: File, format: FileFormat) {
          const rows = await importData({
               file,
               format,
               schema: sectionSchema,
               transformRow: (row) => {
                    const validatedSortOrder = row.sort_order === "" ? undefined : Number(row.sort_order)
                    return {
                         name_hy: row.name_hy,
                         sort_order: format === "csv" ? validatedSortOrder : row.sort_order,
                         specialty_id: row.specialty_id,
                    }
               },
          });
          if (rows.length === 0) {
               toast.info("Ներմուծման ֆայլը տվյալներ չի պարունակում։");
               return;
          }
          const result = await importSections(rows)
          if ("error" in result) {
               throw new Error(result.error);
          }
          toast.success(`${result.count} թեմա ներմուծվեց, ${result.skipped} կրկնվող գրառում բաց թողնվեց։`,);
          updateAll(result.data)
     }
     return (
          <div className="space-y-3">
               <h1 className="font-semibold text-xl md:text-2xl lg:text-3xl">Բաժիններ</h1>
               <HeadingActions
                    href="/admin/sections/editor"
                    search={search}
                    onSearchChange={setSearch}
                    resultCount={filteredSections.length}
                    placeholder="Բաժինների որոնում"
                    cols={columns}
                    onExport={handleExport}
                    onImport={handleImport}
               />
               <SectionsList sections={filteredSections} onRemove={remove}/>
          </div>
     );
}