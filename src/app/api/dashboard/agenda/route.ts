import { requirePermission } from "@/lib/auth"
import { apiResponse, handleApiError } from "@/lib/api-response"
import { createAgenda, listAgendaAdmin } from "@/database/agenda"
import { agendaInputSchema } from "@/types"

const ROUTE = "/api/dashboard/agenda"

export async function GET() {
  try {
    await requirePermission("agenda:manage")
    const data = await listAgendaAdmin()
    return apiResponse({ success: true, data })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission("agenda:manage")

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

    const agenda = await createAgenda(parsed.data, user)
    return apiResponse({ success: true, data: agenda }, 201)
  } catch (error) {
    return handleApiError(error, `${ROUTE} [POST]`)
  }
}