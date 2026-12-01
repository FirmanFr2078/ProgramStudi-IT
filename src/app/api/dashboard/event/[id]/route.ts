import { requirePermission } from "@/lib/auth"
import { apiResponse, handleApiError } from "@/lib/api-response"
import { parseBigIntId } from "@/lib/ids"
import { deleteEvent, getEventByIdAdmin, updateEvent } from "@/database/event"
import { eventInputSchema } from "@/types"

const ROUTE = "/api/dashboard/event/[id]"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requirePermission("event:manage")
    const { id } = await params
    const eventId = parseBigIntId(id)

    const event = await getEventByIdAdmin(eventId)
    if (!event) {
      return apiResponse({ success: false, message: "Event tidak ditemukan." }, 404)
    }

    return apiResponse({ success: true, data: event })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission("event:manage")
    const { id } = await params
    const eventId = parseBigIntId(id)

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = eventInputSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const event = await updateEvent(eventId, parsed.data, user)
    return apiResponse({ success: true, data: event })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission("event:manage")
    const { id } = await params
    const eventId = parseBigIntId(id)

    await deleteEvent(eventId, user)
    return apiResponse({ success: true })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [DELETE]`)
  }
}