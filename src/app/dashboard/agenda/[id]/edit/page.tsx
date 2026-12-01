import { notFound } from "next/navigation"

import { getAgendaByIdAdmin } from "@/database/agenda"
import { AgendaForm } from "@/components/dashboard/agenda/agenda-form"
import { parseBigIntId } from "@/lib/ids"

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const agenda = await getAgendaByIdAdmin(parseBigIntId(id))
  if (!agenda) notFound()
  return <AgendaForm initial={agenda} />
}