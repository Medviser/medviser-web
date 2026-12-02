"use client"
import HeadingActions from "@/components/admin/header-actions";
import ErrorReportsList from "./list";
import type { ErrorReport } from "@/db/schema";
import { useMemo, useState } from "react";
import { reportExportSchema } from "@/lib/schemas";
import { exportData } from "@/lib/import-export/export";
import { toast } from "sonner";
import type { FileFormat } from "@/lib/types";

const columns = ["id", "user_id", "question_id", "type", "text", "status", "created_at", "resolved_at"] as const

interface ReportsContentProps{
     reports: ErrorReport[]
}
export default function ReportsContent({reports}: ReportsContentProps){
     const [search, setSearch] = useState("")
     const filteredReports = useMemo(()=>reports.filter(val=>val.text.toLowerCase().includes(search.toLowerCase())),[reports, search.toLowerCase])
     function handleExport(format: FileFormat) {
          exportData({
               data: reports,
               schema: reportExportSchema,
               columns,
               filename: "medviser-reports",
               format,
          });
          toast.success("Տվյալներն արտածվեցին։");
     }
     return (
          <div className="space-y-3">
               <h1 className="font-semibold text-xl md:text-2xl lg:text-3xl">Սխալների զեկույցներ</h1>
               <HeadingActions
                    search={search}
                    onSearchChange={setSearch}
                    resultCount={filteredReports.length}
                    placeholder="Զեկույցների որոնում"
                    cols={columns}
                    onExport={handleExport}
               />
               <ErrorReportsList reports={reports}/>
          </div>
     );
}