import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import { parseBigIntId } from "@/lib/ids"
import {
  deletePeriodeAkademik,
  getPeriodeAkademikByIdAdmin,
  PeriodeAkademikInUseError,
  updatePeriodeAkademik,
} from "@/database/periode-akademik"
import { periodeAkademikInputSchema } from "@/types"

const ROUTE = "/api/dashboard/periode-akademik/[id]"
const PERMISSION = "pendidikan:manage"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requirePermission(PERMISSION)
    const { id } = await params
    const periodeId = parseBigIntId(id)

    const periode = await getPeriodeAkademikByIdAdmin(periodeId)
    if (!periode) {
      return apiResponse({ success: false, message: "Periode akademik tidak ditemukan." }, 404)
    }

    return apiResponse({ success: true, data: periode })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params
    const periodeId = parseBigIntId(id)

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = periodeAkademikInputSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const periode = await updatePeriodeAkademik(periodeId, parsed.data, user)
    return apiResponse({ success: true, data: periode })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params
    const periodeId = parseBigIntId(id)

    await deletePeriodeAkademik(periodeId, user)
    return apiResponse({ success: true })
  } catch (error) {
    if (error instanceof PeriodeAkademikInUseError) {
      return apiResponse({ success: false, message: error.message }, 409)
    }
    return handleApiError(error, `${ROUTE} [DELETE]`)
  }
}