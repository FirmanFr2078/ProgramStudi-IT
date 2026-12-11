import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import { createTendik, TendikConflictError, listTendikAdmin } from "@/database/tendik"
import { tendikInputSchema } from "@/types"

const ROUTE = "/api/dashboard/sdm/tendik"
const PERMISSION = "sdm:manage"

export async function GET() {
  try {
    await requirePermission(PERMISSION)
    const data = await listTendikAdmin()
    return apiResponse({ success: true, data })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission(PERMISSION)

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = tendikInputSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const tendik = await createTendik(parsed.data, user)
    return apiResponse({ success: true, data: tendik }, 201)
  } catch (error) {
    if (error instanceof TendikConflictError) {
      return apiResponse(
        { success: false, message: "Ada isian yang sudah dipakai tendik lain.", errors: error.errors },
        409,
      )
    }
    return handleApiError(error, `${ROUTE} [POST]`)
  }
}