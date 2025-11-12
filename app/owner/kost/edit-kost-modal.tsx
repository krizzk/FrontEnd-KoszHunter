"use client"
import { useState } from "react"
import type React from "react"

import { getCookie } from "@/lib/client-cookie"
import { put } from "@/lib/api-bridge"
import { BASE_API_URL } from "@/global"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Save, Edit } from "lucide-react"
import { toast } from "react-toastify"

interface Kos {
  id: number
  user_id: number
  name: string
  address: string
  price_per_month: number
  gender: string
}

interface EditKostModalProps {
  kos: Kos
  onClose: () => void
  onSuccess: () => void
}

export default function EditKostModal({ kos, onClose, onSuccess }: EditKostModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: kos.name,
    address: kos.address,
    price_per_month: kos.price_per_month.toString(),
    gender: kos.gender,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setIsLoading(true)
      const token = getCookie("token")
      if (!token) return

      const payload = JSON.stringify({
        name: formData.name,
        address: formData.address,
        price_per_month: Number.parseInt(formData.price_per_month),
        gender: formData.gender,
      })

      const response = await put(`${BASE_API_URL}/kos/update/${kos.id}`, payload, token)
      if (response.status && response.data?.status) {
        toast.success("Kos updated successfully!")
        onSuccess()
      } else {
        toast.error(response.data?.message || "Failed to update kos")
      }
    } catch (error) {
      toast.error("Error updating kos")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <Edit className="h-6 w-6 text-blue-600" />
            <DialogTitle className="text-xl font-bold text-gray-900">Edit Kos</DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price per Month *</label>
            <input
              type="number"
              required
              value={formData.price_per_month}
              onChange={(e) => setFormData({ ...formData, price_per_month: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-black"
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="ALL">All</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-black bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                "Updating..."
              ) : (
                <>
                  <Save className="h-4 w-4" /> Update
                </>
              )}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
