import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import { createPengguna, listPenggunaAdmin, PenggunaConflictError } from "@/database/pengguna"
import { penggunaCreateSchema } from "@/types"

const ROUTE = "/api/dashboard/pengguna"
const PERMISSION = "pengguna:manage"

export async function GET() {
  try {
    await requirePermission(PERMISSION)
    const data = await listPenggunaAdmin()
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

    const parsed = penggunaCreateSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const data = await createPengguna(parsed.data, user)
    return apiResponse({ success: true, data }, 201)
  } catch (error) {
    if (error instanceof PenggunaConflictError) {
      return apiResponse(
        { success: false, message: "Ada isian yang sudah dipakai pengguna lain.", errors: error.errors },
        409,
      )
    }
    return handleApiError(error, `${ROUTE} [POST]`)
  }
}