import { errorReports } from "@/db/schema";
import { db } from "@/lib/drizzle";
import { cache } from "react";
import { eq } from "drizzle-orm";

export const getReportById = cache(async(id: string) => {
     const [report] = await db.select().from(errorReports).where(eq(errorReports.id, id)).limit(1);
     return report ?? null
})