import { createImageUploadHandlers } from "@/lib/image-upload-handlers"
import { AGENDA_GAMBAR_FOLDER } from "@/types"

const handlers = createImageUploadHandlers({
  permission: "agenda:manage",
  folder: AGENDA_GAMBAR_FOLDER,
  route: "/api/dashboard/agenda/upload",
})

export const POST = handlers.POST
export const DELETE = handlers.DELETE