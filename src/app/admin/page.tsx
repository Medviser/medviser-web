import HomeContent from "@/app/admin/content";
import { getStats } from "@/data/admin";

export default async function Home() {
     const [recentReports, reportStats] = await getStats()
     const stats = reportStats[0];
     return (
          <HomeContent
               stats={stats}
               recentReports={recentReports}
          />
     );
}