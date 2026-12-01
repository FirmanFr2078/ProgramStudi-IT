import { requirePermission } from "@/lib/auth"
import { apiResponse, handleApiError } from "@/lib/api-response"
import { parseBigIntId } from "@/lib/ids"
import { deleteAgenda, getAgendaByIdAdmin, updateAgenda } from "@/database/agenda"
import { agendaInputSchema } from "@/types"

const ROUTE = "/api/dashboard/agenda/[id]"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requirePermission("agenda:manage")
    const { id } = await params
    const agendaId = parseBigIntId(id)

    const agenda = await getAgendaByIdAdmin(agendaId)
    if (!agenda) {
      return apiResponse({ success: false, message: "Agenda tidak ditemukan." }, 404)
    }

    return apiResponse({ success: true, data: agenda })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission("agenda:manage")
    const { id } = await params
    const agendaId = parseBigIntId(id)

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = agendaInputSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const agenda = await updateAgenda(agendaId, parsed.data, user)
    return apiResponse({ success: true, data: agenda })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission("agenda:manage")
    const { id } = await params
    const agendaId = parseBigIntId(id)

    await deleteAgenda(agendaId, user)
    return apiResponse({ success: true })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [DELETE]`)
  }
}