import { errorReports } from "@/db/schema";
import { db } from "@/lib/drizzle";
import { cache } from "react";
import { desc, sql } from "drizzle-orm";

export const getStats = cache(async()=>{
     return await Promise.all([
          db.select().from(errorReports).orderBy(desc(errorReports.created_at)).limit(6),
          db.select({
               total: sql<number>`count(*)`,
               new: sql<number>`
                    count(*) filter (
                         where ${errorReports.status} = 'new'
                    )
               `,
               accepted: sql<number>`
                    count(*) filter (
                         where ${errorReports.status} = 'accepted'
                    )
               `,
               fixed: sql<number>`
                    count(*) filter (
                         where ${errorReports.status} = 'fixed'
                    )
               `,
          }).from(errorReports),
     ]);
})