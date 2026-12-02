"use client"
import HeadingActions from "@/components/admin/header-actions";
import ResourcesList from "./list";
import type { Resource } from "@/db/schema";
import { useMemo, useState } from "react";
import useCRUD from "@/hooks/use-crud";
import { resourceSchema } from "@/lib/schemas";
import { exportData } from "@/lib/import-export/export";
import { toast } from "sonner";
import { importData } from "@/lib/import-export/import";
import { importResources } from "@/actions/resource";
import type { FileFormat } from "@/lib/types";
import { normalizeBool } from "@/lib/utils";

const columns = ["title", "url", "description", "is_published"] as const

interface ResourcesContentProps{
     resources: Resource[]
}
export default function ResourcesContent({resources}: ResourcesContentProps){
     const [search, setSearch] = useState("")
     const {data, remove, updateAll} = useCRUD(resources)
     const filteredResources = useMemo(()=>data.filter(val=>val.title.toLowerCase().includes(search.toLowerCase())),[data, search.toLowerCase])
     function handleExport(format: FileFormat) {
          exportData({
               data,
               schema: resourceSchema,
               columns,
               filename: "medviser-resources",
               format,
          });
          toast.success("Տվյալներն արտածվեցին։");
     }
     async function handleImport(file: File, format: FileFormat) {
          const rows = await importData({
               file,
               format,
               schema: resourceSchema,
               transformRow: (row) => ({
                    title: row.title,
                    url: row.url,
                    description: row.description,
                    is_published: format === "csv" ? normalizeBool(row.is_published) : row.is_published,
               }),
          });
          if (rows.length === 0) {
               toast.info("Ներմուծման ֆայլը տվյալներ չի պարունակում։");
               return;
          }
          const result = await importResources(rows)
          if ("error" in result) {
               throw new Error(result.error);
          }
          toast.success(`${result.count} թեմա ներմուծվեց, ${result.skipped} կրկնվող գրառում բաց թողնվեց։`,);
          updateAll(result.data)
     }
     return (
          <div className="space-y-3">
               <h1 className="font-semibold text-xl md:text-2xl lg:text-3xl">Ռեսուրսներ</h1>
               <HeadingActions
                    href="/admin/resources/editor"
                    search={search}
                    onSearchChange={setSearch}
                    resultCount={filteredResources.length}
                    placeholder="Ռեսուրսների որոնում"
                    cols={columns}
                    onExport={handleExport}
                    onImport={handleImport}
               />
               <ResourcesList data={filteredResources} onRemove={remove}/>
          </div>
     );
}