import { createImageUploadHandlers } from "@/lib/image-upload-handlers"
import { EVENT_GAMBAR_FOLDER } from "@/types"

const handlers = createImageUploadHandlers({
  permission: "event:manage",
  folder: EVENT_GAMBAR_FOLDER,
  route: "/api/dashboard/event/upload",
})

export const POST = handlers.POST
export const DELETE = handlers.DELETE