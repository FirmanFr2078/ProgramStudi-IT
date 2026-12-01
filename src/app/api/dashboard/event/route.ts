import { requirePermission } from "@/lib/auth"
import { apiResponse, handleApiError } from "@/lib/api-response"
import { createEvent, listEventAdmin } from "@/database/event"
import { eventInputSchema } from "@/types"

const ROUTE = "/api/dashboard/event"

export async function GET() {
  try {
    await requirePermission("event:manage")
    const data = await listEventAdmin()
    return apiResponse({ success: true, data })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission("event:manage")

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

    const event = await createEvent(parsed.data, user)
    return apiResponse({ success: true, data: event }, 201)
  } catch (error) {
    return handleApiError(error, `${ROUTE} [POST]`)
  }
}