"use client"
import { useState } from "react"
import { getCookie } from "@/lib/client-cookie"
import { drop } from "@/lib/api-bridge"
import { BASE_API_URL } from "@/global"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertTriangle, Trash2 } from "lucide-react"
import { toast } from "react-toastify"

interface Kos {
  id: number
  name: string
}

interface DeleteKostModalProps {
  kos: Kos
  onClose: () => void
  onSuccess: () => void
}

export default function DeleteKostModal({ kos, onClose, onSuccess }: DeleteKostModalProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleDelete = async () => {
    try {
      setIsLoading(true)
      const token = getCookie("token")
      if (!token) return

      const response = await drop(`${BASE_API_URL}/kos/delete/${kos.id}`, token)
      if (response.status && response.data?.status) {
        toast.success("Kos deleted successfully!")
        onSuccess()
      } else {
        toast.error(response.data?.message || "Failed to delete kos")
      }
    } catch (error) {
      toast.error("Error deleting kos")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-red-600" />
            <DialogTitle className="text-xl font-bold text-gray-900">Delete Kos</DialogTitle>
          </div>
        </DialogHeader>

        <div className="p-6">
          <p className="text-gray-700 mb-6">
            Are you sure you want to delete <span className="font-semibold">{kos.name}</span>? This action cannot be
            undone.
          </p>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-black bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                "Deleting..."
              ) : (
                <>
                  <Trash2 className="h-4 w-4" /> Delete
                </>
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
