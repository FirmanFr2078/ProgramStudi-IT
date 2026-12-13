import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import { parseBigIntId } from "@/lib/ids"
import { getPeriodeAkademikAktifId } from "@/database/periode-akademik"
import { createJadwal, JadwalReferensiError, listJadwalAdmin } from "@/database/jadwal"
import { jadwalInputSchema } from "@/types"

const ROUTE = "/api/dashboard/jadwal"
const PERMISSION = "pendidikan:manage"

export async function GET(request: Request) {
  try {
    await requirePermission(PERMISSION)

    const { searchParams } = new URL(request.url)
    const queryPeriodeId = searchParams.get("periodeId")

    if (queryPeriodeId === "all") {
      const data = await listJadwalAdmin(null)
      return apiResponse({ success: true, data, periodeId: "all" })
    }

    const periodeId = queryPeriodeId ?? (await getPeriodeAkademikAktifId())
    if (!periodeId) {
      return apiResponse({ success: true, data: [], periodeId: null })
    }

    const data = await listJadwalAdmin(parseBigIntId(periodeId))
    return apiResponse({ success: true, data, periodeId })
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

    const parsed = jadwalInputSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const jadwal = await createJadwal(parsed.data, user)
    return apiResponse({ success: true, data: jadwal }, 201)
  } catch (error) {
    if (error instanceof JadwalReferensiError) {
      return apiResponse({ success: false, message: "Ada referensi yang tidak valid.", errors: error.errors }, 409)
    }
    return handleApiError(error, `${ROUTE} [POST]`)
  }
}