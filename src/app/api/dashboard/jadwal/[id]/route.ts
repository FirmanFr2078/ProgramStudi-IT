import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import { parseBigIntId } from "@/lib/ids"
import { deleteJadwal, getJadwalByIdAdmin, JadwalReferensiError, updateJadwal } from "@/database/jadwal"
import { jadwalInputSchema } from "@/types"

const ROUTE = "/api/dashboard/jadwal/[id]"
const PERMISSION = "pendidikan:manage"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requirePermission(PERMISSION)
    const { id } = await params
    const jadwalId = parseBigIntId(id)

    const jadwal = await getJadwalByIdAdmin(jadwalId)
    if (!jadwal) {
      return apiResponse({ success: false, message: "Jadwal tidak ditemukan." }, 404)
    }

    return apiResponse({ success: true, data: jadwal })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params
    const jadwalId = parseBigIntId(id)

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = jadwalInputSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const jadwal = await updateJadwal(jadwalId, parsed.data, user)
    return apiResponse({ success: true, data: jadwal })
  } catch (error) {
    if (error instanceof JadwalReferensiError) {
      return apiResponse({ success: false, message: "Ada referensi yang tidak valid.", errors: error.errors }, 409)
    }
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params
    const jadwalId = parseBigIntId(id)

    await deleteJadwal(jadwalId, user)
    return apiResponse({ success: true })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [DELETE]`)
  }
}