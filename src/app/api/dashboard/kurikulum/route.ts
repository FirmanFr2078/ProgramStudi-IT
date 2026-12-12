import { apiResponse, handleApiError } from "@/lib/api-response"
import { requirePermission } from "@/lib/auth"
import { createKurikulum, listKurikulumAdmin } from "@/database/kurikulum"
import { kurikulumInputSchema } from "@/types"

const ROUTE = "/api/dashboard/kurikulum"
const PERMISSION = "pendidikan:manage"

export async function GET() {
  try {
    await requirePermission(PERMISSION)
    const data = await listKurikulumAdmin()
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

    const parsed = kurikulumInputSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const kurikulum = await createKurikulum(parsed.data, user)
    return apiResponse({ success: true, data: kurikulum }, 201)
  } catch (error) {
    return handleApiError(error, `${ROUTE} [POST]`)
  }
}