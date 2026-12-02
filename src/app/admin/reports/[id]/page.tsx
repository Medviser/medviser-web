import { notFound } from "next/navigation";
import SingleReportContent from "./content";
import { getReportById } from "@/data/reports";

interface Props {
  params: Promise<{
    id: string;
  }>;
};

export default async function SingleReportPage({ params }: Props) {
  const { id } = await params;
  const report = await getReportById(id)
  if (!report) notFound();
  return <SingleReportContent data={report} />;
}
