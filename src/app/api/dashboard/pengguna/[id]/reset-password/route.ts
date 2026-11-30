import { z } from "zod"

import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import { PenggunaSelfActionError, resetPenggunaPassword } from "@/database/pengguna"

const ROUTE = "/api/dashboard/pengguna/[id]/reset-password"
const PERMISSION = "pengguna:manage"
const idSchema = z.uuid()

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params

    if (!idSchema.safeParse(id).success) {
      return apiResponse({ success: false, message: "Id pengguna tidak valid." }, 400)
    }

    const password = await resetPenggunaPassword(id, user)
    return apiResponse({ success: true, data: { password } })
  } catch (error) {
    if (error instanceof PenggunaSelfActionError) {
      return apiResponse({ success: false, message: error.message }, 400)
    }
    return handleApiError(error, `${ROUTE} [POST]`)
  }
}