import { z } from "zod"

import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import {
  deletePengguna,
  getPenggunaByIdAdmin,
  PenggunaConflictError,
  PenggunaSelfActionError,
  updatePengguna,
} from "@/database/pengguna"
import { penggunaUpdateSchema } from "@/types"

const ROUTE = "/api/dashboard/pengguna/[id]"
const PERMISSION = "pengguna:manage"
const idSchema = z.uuid()

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requirePermission(PERMISSION)
    const { id } = await params
    if (!idSchema.safeParse(id).success) {
      return apiResponse({ success: false, message: "Id pengguna tidak valid." }, 400)
    }

    const pengguna = await getPenggunaByIdAdmin(id)
    if (!pengguna) {
      return apiResponse({ success: false, message: "Pengguna tidak ditemukan." }, 404)
    }
    return apiResponse({ success: true, data: pengguna })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params
    if (!idSchema.safeParse(id).success) {
      return apiResponse({ success: false, message: "Id pengguna tidak valid." }, 400)
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = penggunaUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const data = await updatePengguna(id, parsed.data, user)
    return apiResponse({ success: true, data })
  } catch (error) {
    if (error instanceof PenggunaConflictError) {
      return apiResponse(
        { success: false, message: "Ada isian yang sudah dipakai pengguna lain.", errors: error.errors },
        409,
      )
    }
    if (error instanceof PenggunaSelfActionError) {
      return apiResponse({ success: false, message: error.message }, 400)
    }
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const user = await requirePermission(PERMISSION)
    const { id } = await params
    if (!idSchema.safeParse(id).success) {
      return apiResponse({ success: false, message: "Id pengguna tidak valid." }, 400)
    }

    await deletePengguna(id, user)
    return apiResponse({ success: true })
  } catch (error) {
    if (error instanceof PenggunaSelfActionError) {
      return apiResponse({ success: false, message: error.message }, 400)
    }
    return handleApiError(error, `${ROUTE} [DELETE]`)
  }
}