import { requirePermission } from "@/lib/auth"
import { apiResponse, handleApiError } from "@/lib/api-response"
import { createRiset, listRisetAdmin } from "@/database/riset"
import { risetInputSchema } from "@/types"

const ROUTE = "/api/dashboard/riset/penelitian"
const JENIS = "Penelitian" as const

export async function GET() {
  try {
    await requirePermission("penelitian:manage")
    const data = await listRisetAdmin(JENIS)
    return apiResponse({ success: true, data })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission("penelitian:manage")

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

    const riset = await createRiset(JENIS, parsed.data, user)
    return apiResponse({ success: true, data: riset }, 201)
  } catch (error) {
    return handleApiError(error, `${ROUTE} [POST]`)
  }
}