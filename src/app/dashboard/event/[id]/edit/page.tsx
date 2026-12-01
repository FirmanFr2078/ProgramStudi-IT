import { notFound } from "next/navigation"

import { getEventByIdAdmin } from "@/database/event"
import { EventForm } from "@/components/dashboard/event/event-form"
import { parseBigIntId } from "@/lib/ids"

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const event = await getEventByIdAdmin(parseBigIntId(id))
  if (!event) notFound()
  return <EventForm initial={event} />
}