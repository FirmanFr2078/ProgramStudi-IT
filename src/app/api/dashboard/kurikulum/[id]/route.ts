import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import { parseBigIntId } from "@/lib/ids"
import { deleteKurikulum, getKurikulumByIdAdmin, updateKurikulum } from "@/database/kurikulum"
import { kurikulumInputSchema } from "@/types"

const ROUTE = "/api/dashboard/kurikulum/[id]"
const PERMISSION = "pendidikan:manage"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requirePermission(PERMISSION)
    const { id } = await params
    const kurikulumId = parseBigIntId(id)

    const kurikulum = await getKurikulumByIdAdmin(kurikulumId)
    if (!kurikulum) {
      return apiResponse({ success: false, message: "Kurikulum tidak ditemukan." }, 404)
    }

    return apiResponse({ success: true, data: kurikulum })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params
    const kurikulumId = parseBigIntId(id)

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = kurikulumInputSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const kurikulum = await updateKurikulum(kurikulumId, parsed.data, user)
    return apiResponse({ success: true, data: kurikulum })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params
    const kurikulumId = parseBigIntId(id)

    await deleteKurikulum(kurikulumId, user)
    return apiResponse({ success: true })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [DELETE]`)
  }
}