import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import { parseBigIntId } from "@/lib/ids"
import {
  deleteTendik,
  TendikConflictError,
  getTendikByIdAdmin,
  updateTendik,
} from "@/database/tendik"
import { tendikInputSchema } from "@/types"

const ROUTE = "/api/dashboard/sdm/tendik/[id]"
const PERMISSION = "sdm:manage"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requirePermission(PERMISSION)
    const { id } = await params

    const tendik = await getTendikByIdAdmin(parseBigIntId(id))
    if (!tendik) {
      return apiResponse({ success: false, message: "Data tendik tidak ditemukan." }, 404)
    }

    return apiResponse({ success: true, data: tendik })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params
    const tendikId = parseBigIntId(id)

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

    const tendik = await updateTendik(tendikId, parsed.data, user)
    return apiResponse({ success: true, data: tendik })
  } catch (error) {
    if (error instanceof TendikConflictError) {
      return apiResponse(
        { success: false, message: "Ada isian yang sudah dipakai tendik lain.", errors: error.errors },
        409,
      )
    }
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params

    await deleteTendik(parseBigIntId(id), user)
    return apiResponse({ success: true })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [DELETE]`)
  }
}