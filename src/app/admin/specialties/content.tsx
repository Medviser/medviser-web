"use client"
import HeadingActions from "@/components/admin/header-actions";
import type { Specialty } from "@/db/schema";
import SpecialtiesList from "./list";
import { useMemo, useState } from "react";
import { exportData, type FileFormat } from "@/lib/import-export/export";
import useCRUD from "@/hooks/use-crud";
import { toast } from "sonner";
import { importData } from "@/lib/import-export/import";
import { specialtyDataSchema, specialtySchema } from "@/lib/schemas";
import { importSpecialties } from "@/actions/specialties";

const columns = ["name_hy","slug","sort_order","is_published","sponsor_id","sponsor_until"] as const;

interface SpecialtiesContentProps{
     specialties: Specialty[]
}
export default function SpecialtitesContent({specialties}: SpecialtiesContentProps){
     const [search, setSearch] = useState("")
     const {data, remove, updateAll} = useCRUD(specialties)
     const filteredSpecialties = useMemo(()=>data.filter(val=>val.name_hy.includes(search.toLowerCase()) || val.slug.includes(search.toLowerCase())),[data, search.toLowerCase])
     function handleExport(format: FileFormat) {
          exportData({
               data,
               schema: specialtyDataSchema,
               columns,
               filename: "medviser-specialties",
               format,
          });
          toast.success("Տվյալներն արտածվեցին։");
     }
     async function handleImport(file: File, format: FileFormat) {
          const rows = await importData({
               file,
               format,
               schema: specialtySchema,
               transformRow: (row) => {
                    const validatedIsPublished = row.is_published === "true" ? true : row.is_published === "false" ? false : row.is_published
                    const validatedSortOrder = row.sort_order === "" ? undefined : Number(row.sort_order)
                    return {
                         name_hy: row.name_hy,
                         slug: row.slug,
                         sort_order: format === "csv" ? validatedSortOrder : row.sort_order,
                         is_published: format === "csv" ? validatedIsPublished : row.is_published,
                         sponsor_id: row.sponsor_id ?? "",
                         sponsor_until: row.sponsor_until ?? "",
                    }
               },
          });
          if (rows.length === 0) {
               toast.info("Ներմուծման ֆայլը տվյալներ չի պարունակում։");
               return;
          }
          const result = await importSpecialties(rows)
          if ("error" in result) {
               throw new Error(result.error);
          }
          toast.success(`${result.count} թեմա ներմուծվեց, ${result.skipped} կրկնվող գրառում բաց թողնվեց։`,);
          updateAll(result.data)
     }
     return (
          <div className="space-y-3">
               <h1 className="font-semibold text-xl md:text-2xl lg:text-3xl">Մասնագիտություններ</h1>
               <HeadingActions
                    href="/admin/specialties/editor"
                    search={search}
                    onSearchChange={setSearch}
                    resultCount={filteredSpecialties.length}
                    placeholder="Մասնագիտությունների որոնում"
                    cols={columns}
                    onExport={handleExport}
                    onImport={handleImport}
               />
               <SpecialtiesList data={data} onRemove={remove}/>
          </div>
     );
}