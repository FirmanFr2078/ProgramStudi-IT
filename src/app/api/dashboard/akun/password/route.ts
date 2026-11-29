import { apiResponse, handleApiError } from "@/lib/api-response"
import { requireAdmin } from "@/lib/auth"
import { AkunPasswordError, updateAkunPassword } from "@/database/akun"
import { akunPasswordSchema } from "@/types"

const ROUTE = "/api/dashboard/akun/password"

export async function PATCH(request: Request) {
  try {
    const user = await requireAdmin()

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = akunPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    await updateAkunPassword(user, parsed.data.passwordLama, parsed.data.passwordBaru)
    return apiResponse({ success: true })
  } catch (error) {
    if (error instanceof AkunPasswordError) {
      return apiResponse({ success: false, errors: { passwordLama: [error.message] } }, 400)
    }
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}