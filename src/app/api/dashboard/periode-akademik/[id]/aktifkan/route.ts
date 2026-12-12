import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import { parseBigIntId } from "@/lib/ids"
import { aktifkanPeriodeAkademik } from "@/database/periode-akademik"

const ROUTE = "/api/dashboard/periode-akademik/[id]/aktifkan"
const PERMISSION = "pendidikan:manage"

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params
    const periodeId = parseBigIntId(id)

    const periode = await aktifkanPeriodeAkademik(periodeId, user)
    return apiResponse({ success: true, data: periode })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [POST]`)
  }
}