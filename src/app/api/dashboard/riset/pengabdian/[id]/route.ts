import { requirePermission } from "@/lib/auth"
import { apiResponse, handleApiError } from "@/lib/api-response"
import { parseBigIntId } from "@/lib/ids"
import { deleteRiset, getRisetByIdAdmin, updateRiset } from "@/database/riset"
import { risetInputSchema } from "@/types"

const ROUTE = "/api/dashboard/riset/pengabdian/[id]"
const JENIS = "Pengabdian" as const

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requirePermission("penelitian:manage")
    const { id } = await params
    const risetId = parseBigIntId(id)

    const riset = await getRisetByIdAdmin(risetId, JENIS)
    if (!riset) {
      return apiResponse({ success: false, message: "Data pengabdian tidak ditemukan." }, 404)
    }

    return apiResponse({ success: true, data: riset })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission("penelitian:manage")
    const { id } = await params
    const risetId = parseBigIntId(id)

    const existing = await getRisetByIdAdmin(risetId, JENIS)
    if (!existing) {
      return apiResponse({ success: false, message: "Data pengabdian tidak ditemukan." }, 404)
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = risetInputSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const riset = await updateRiset(risetId, parsed.data, user)
    return apiResponse({ success: true, data: riset })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission("penelitian:manage")
    const { id } = await params
    const risetId = parseBigIntId(id)

    const existing = await getRisetByIdAdmin(risetId, JENIS)
    if (!existing) {
      return apiResponse({ success: false, message: "Data pengabdian tidak ditemukan." }, 404)
    }

    await deleteRiset(risetId, user)
    return apiResponse({ success: true })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [DELETE]`)
  }
}