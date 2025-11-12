"use client"
import { useEffect, useState } from "react"
import { BASE_API_URL, BASE_IMAGE_KOST } from "@/global"
import { getCookie } from "@/lib/client-cookie"
import { get, put } from "@/lib/api-bridge"
import { formatPrice } from "@/lib/utils"
import { Building2, User, MapPin, Calendar, CheckCircle, Clock, XCircle } from "lucide-react"
import { toast } from "react-toastify"

interface Booking {
  id: number
  kos_id: number
  user_id: number
  start_date: string
  end_date: string
  status: string
  createdAt: string
  kos: { name: string; address: string; price_per_month: number; images: Array<{ file: string }> }
  user: { name: string; email: string; phone: string }
}

export default function OwnerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [newStatus, setNewStatus] = useState<string>("")
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      setIsLoading(true)
      const token = getCookie("token")
      if (!token) return

      const response = await get(`${BASE_API_URL}/bookings/owner`, token)
      if (response.status && response.data?.data) {
        setBookings(response.data.data)
      }
    } catch (error) {
      console.error("Error fetching bookings:", error)
      toast.error("Failed to load bookings")
    } finally {
      setIsLoading(false)
    }
  }

  const handleStatusChange = async (booking: Booking, status: string) => {
    try {
      setIsUpdating(true)
      const token = getCookie("token")
      if (!token) return

      const payload = JSON.stringify({ status })
      const response = await put(`${BASE_API_URL}/bookings/${booking.id}/status`, payload, token)

      if (response.status && response.data?.status) {
        toast.success(`Booking ${status.toLowerCase()}!`)
        setSelectedBooking(null)
        fetchBookings()
      } else {
        toast.error(response.data?.message || "Failed to update status")
      }
    } catch (error) {
      toast.error("Error updating booking status")
      console.error(error)
    } finally {
      setIsUpdating(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACCEPTED":
        return "bg-green-50 text-green-700 border-green-200"
      case "REJECTED":
        return "bg-red-50 text-red-700 border-red-200"
      case "PENDING":
        return "bg-yellow-50 text-yellow-700 border-yellow-200"
      default:
        return "bg-gray-50 text-gray-700 border-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ACCEPTED":
        return <CheckCircle className="h-5 w-5" />
      case "REJECTED":
        return <XCircle className="h-5 w-5" />
      case "PENDING":
        return <Clock className="h-5 w-5" />
      default:
        return null
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto py-6 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Booking Requests</h1>
        <p className="text-gray-600 mt-2">Manage booking requests from tenants</p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900">No bookings yet</h3>
          <p className="text-gray-600 mt-2">When tenants book your properties, they'll appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-gradient-to-br from-blue-50 to-teal-50 rounded-xl shadow-md border-2 border-blue-100 hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              {/* Header with Status Badge */}
              <div className="relative">
                <div className="h-40 bg-gray-200 overflow-hidden">
                  {booking.kos.images && booking.kos.images.length > 0 ? (
                    <img
                      src={`${BASE_IMAGE_KOST}${booking.kos.images[0].file}`}
                      alt={booking.kos.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex items-center justify-center w-full h-full bg-gradient-to-br from-gray-300 to-gray-400">
                      <Building2 className="h-12 w-12 text-gray-600" />
                    </div>
                  )}
                </div>

                {/* Status Badge */}
                <div
                  className={`absolute top-3 right-3 flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold backdrop-blur-sm ${getStatusColor(booking.status)}`}
                >
                  {getStatusIcon(booking.status)}
                  <span>{booking.status}</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 space-y-4">
                {/* Property Name */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 truncate">{booking.kos.name}</h3>
                  <div className="flex items-center gap-2 text-gray-600 text-sm mt-1">
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{booking.kos.address}</span>
                  </div>
                </div>

                {/* Tenant Info */}
                <div className="bg-white/60 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-gray-700 text-sm font-medium mb-1">
                    <User className="h-4 w-4" />
                    <span>Tenant</span>
                  </div>
                  <p className="font-semibold text-gray-900">{booking.user.name}</p>
                  <p className="text-xs text-gray-600">{booking.user.email}</p>
                </div>

                {/* Duration */}
                <div className="bg-white/60 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-gray-700 text-sm font-medium mb-2">
                    <Calendar className="h-4 w-4" />
                    <span>Stay Duration</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="text-xs">
                      <p className="text-gray-600">Check-in</p>
                      <p className="font-bold text-gray-900">
                        {new Date(booking.start_date).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <div className="text-xs">
                      <p className="text-gray-600">Check-out</p>
                      <p className="font-bold text-gray-900">
                        {new Date(booking.end_date).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Price */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3 border border-green-200">
                  <p className="text-xs text-gray-600 mb-1">Monthly Rate</p>
                  <p className="text-2xl font-bold text-green-600">{formatPrice(booking.kos.price_per_month)}</p>
                </div>

                {/* Action Buttons */}
                {booking.status === "PENDING" && (
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleStatusChange(booking, "ACCEPT")}
                      disabled={isUpdating}
                      className="flex-1 px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <CheckCircle className="h-4 w-4 inline mr-1" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleStatusChange(booking, "REJECT")}
                      disabled={isUpdating}
                      className="flex-1 px-3 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg hover:from-red-600 hover:to-rose-700 text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <XCircle className="h-4 w-4 inline mr-1" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
