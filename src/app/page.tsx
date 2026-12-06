import { HealthAssistantApp } from "@/components/HealthAssistantApp";
import { readConsultations } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialConsultations = await readConsultations();
  return <HealthAssistantApp initialConsultations={initialConsultations} />;
}
