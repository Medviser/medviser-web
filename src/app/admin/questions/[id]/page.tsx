import { notFound } from "next/navigation";
import SingleQuestionContent from "./content";
import { getQuestionById } from "@/data/question";

interface Props {
  params: Promise<{
    id: string;
  }>;
};

export default async function SingleQuestionPage({ params }: Props) {
  const { id } = await params;
  const question = await getQuestionById(id)
  if (!question) notFound();
  return <SingleQuestionContent data={question} />;
}