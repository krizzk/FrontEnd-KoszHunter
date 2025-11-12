"use client"

import { useEffect, useState } from "react"
import { getCookie } from "cookies-next"
import { BASE_API_URL, BASE_IMAGE_KOST } from "@/global"
import { formatPrice } from "@/lib/utils"
import { Calendar, MapPin, Home, Clock, AlertCircle, CheckCircle, Printer, MessageSquare } from "lucide-react"
import Link from "next/link"

interface IBookingHistory {
  id: number
  kos_id: number
  user_id: number
  start_date: string
  end_date: string
  status: "PENDING" | "CONFIRMED" | "CANCELLED"
  createdAt: string
  updatedAt: string
  kos: {
    id: number
    user_id: number
    name: string
    address: string
    price_per_month: number
    gender: string
    images: [{ file: string }]
  }
  user: {
    id: number
    name: string
    email: string
    phone: string
  }
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<IBookingHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [printingId, setPrintingId] = useState<number | null>(null)
  const [showReviewModal, setShowReviewModal] = useState<number | null>(null)
  const [reviewData, setReviewData] = useState({ bintang: 5, comment: "" })
  const [reviewLoading, setReviewLoading] = useState(false)
  const [showReplyModal, setShowReplyModal] = useState<number | null>(null)
  const [replyText, setReplyText] = useState("")
  const [replyLoading, setReplyLoading] = useState(false)

  useEffect(() => {
    const fetchUserIdAndBookings = async () => {
      try {
        const token = getCookie("token")
        if (!token) return

        // Get user ID from profile
        const profileResponse = await fetch(`${BASE_API_URL}/users/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const profileResult = await profileResponse.json()

        if (profileResult.status && profileResult.data?.id) {
          const uid = profileResult.data.id
          setUserId(uid)

          // Fetch bookings for this user
          const bookingsResponse = await fetch(`${BASE_API_URL}/bookings/user/${uid}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
          const bookingsResult = await bookingsResponse.json()

          if (bookingsResult.status && Array.isArray(bookingsResult.data)) {
            setBookings(bookingsResult.data)
          }
        }
      } catch (error) {
        console.error("[v0] Error fetching bookings:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserIdAndBookings()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-50 border-green-200 text-green-800"
      case "PENDING":
        return "bg-yellow-50 border-yellow-200 text-yellow-800"
      case "CANCELLED":
        return "bg-red-50 border-red-200 text-red-800"
      default:
        return "bg-gray-50 border-gray-200 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return <CheckCircle className="h-5 w-5" />
      case "CANCELLED":
        return <AlertCircle className="h-5 w-5" />
      default:
        return <Clock className="h-5 w-5" />
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const handlePrintBooking = async (bookingId: number) => {
    try {
      setPrintingId(bookingId)
      const token = getCookie("token")
      const response = await fetch(`${BASE_API_URL}/bookings/${bookingId}/print`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        // Create a blob from the response
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `booking-${bookingId}.pdf`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error("[v0] Error printing booking:", error)
    } finally {
      setPrintingId(null)
    }
  }

  const handleSubmitReview = async (kosId: number) => {
    try {
      setReviewLoading(true)
      const token = getCookie("token")
      const response = await fetch(`${BASE_API_URL}/reviews/${kosId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(reviewData),
      })

      const result = await response.json()
      if (result.status) {
        setShowReviewModal(null)
        setReviewData({ bintang: 5, comment: "" })
        alert("Review submitted successfully!")
      }
    } catch (error) {
      console.error("[v0] Error submitting review:", error)
      alert("Failed to submit review")
    } finally {
      setReviewLoading(false)
    }
  }

  const handleReplyReview = async (reviewId: number) => {
    if (!replyText.trim()) {
      alert("Please enter a reply")
      return
    }

    try {
      setReplyLoading(true)
      const token = getCookie("token")
      const response = await fetch(`${BASE_API_URL}/reviews/${reviewId}/reply`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reply: replyText }),
      })

      const result = await response.json()
      if (result.status) {
        setShowReplyModal(null)
        setReplyText("")
        alert("Reply submitted successfully!")
      }
    } catch (error) {
      console.error("[v0] Error submitting reply:", error)
      alert("Failed to submit reply")
    } finally {
      setReplyLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-4 md:p-6">
        <div className="animate-pulse space-y-4">
          <div className="bg-gray-200 h-20 rounded-lg" />
          <div className="bg-gray-200 h-20 rounded-lg" />
          <div className="bg-gray-200 h-20 rounded-lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">My Bookings</h1>
        <p className="text-gray-600">Track and manage your boarding house reservations</p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-xl p-8 shadow-md text-center">
          <div className="bg-blue-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
            <Calendar className="h-12 w-12 text-blue-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">No Bookings Yet</h3>
          <p className="text-gray-600 mb-6">You haven't made any bookings. Start exploring boarding houses now!</p>
          <Link
            href="/society/kost"
            className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Browse Boarding Houses
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const startDate = new Date(booking.start_date)
            const endDate = new Date(booking.end_date)
            const nights = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
            const totalPrice = booking.kos.price_per_month * (nights / 30)

            return (
              <div
                key={booking.id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6 md:p-8">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-4">
                    {/* Kos Image Display */}
                    <div className="md:col-span-1">
                      <div className="relative h-40 bg-gray-200 rounded-lg overflow-hidden">
                        {booking.kos.images && booking.kos.images.length > 0 ? (
                          <img
                            src={`${BASE_IMAGE_KOST}${booking.kos.images[0].file}`}
                            alt={booking.kos.name}
                            className="w-full h-full object-cover object-center"
                          />
                        ) : (
                          <div className="flex items-center justify-center w-full h-full bg-gray-300">
                            <Home className="h-8 w-8 text-gray-500" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Kos Info */}
                    <div className="md:col-span-2">
                      <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">{booking.kos.name}</h3>
                      <div className="flex items-center gap-2 text-gray-600 mb-2">
                        <MapPin className="h-4 w-4" />
                        <span className="text-sm">{booking.kos.address}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Home className="h-4 w-4" />
                        <span className="text-sm">{formatPrice(booking.kos.price_per_month)}/month</span>
                      </div>
                    </div>

                    {/* Dates */}
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Check-in</p>
                      <p className="font-semibold text-gray-900 mb-3">{formatDate(booking.start_date)}</p>
                      <p className="text-xs text-gray-500 mb-1">Check-out</p>
                      <p className="font-semibold text-gray-900">{formatDate(booking.end_date)}</p>
                    </div>

                    {/* Status & Total */}
                    <div className="flex flex-col justify-between">
                      <div
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${getStatusColor(booking.status)} w-fit`}
                      >
                        {getStatusIcon(booking.status)}
                        <span className="text-sm font-medium">{booking.status}</span>
                      </div>
                      <div className="mt-auto">
                        <p className="text-xs text-gray-500 mb-1">{nights} nights</p>
                        <p className="text-lg font-bold text-blue-600">{formatPrice(totalPrice)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <p className="text-xs text-gray-500">
                      Booked on {new Date(booking.createdAt).toLocaleDateString("id-ID")}
                    </p>
                    <div className="flex gap-3 w-full md:w-auto flex-wrap">
                      <button
                        onClick={() => handlePrintBooking(booking.id)}
                        disabled={printingId === booking.id}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium disabled:opacity-50"
                      >
                        <Printer className="h-4 w-4" />
                        {printingId === booking.id ? "Printing..." : "Print"}
                      </button>
                      <button
                        onClick={() => setShowReviewModal(booking.kos_id)}
                        className="flex items-center gap-2 px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-700 rounded-lg transition-colors font-medium"
                      >
                        <MessageSquare className="h-4 w-4" />
                        Review
                      </button>
                      <Link
                        href={`/society/kost/${booking.kos_id}`}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
                      >
                        View Property
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showReviewModal !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Write a Review</h3>

            {/* Star Rating */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setReviewData({ ...reviewData, bintang: star })}
                    className={`text-3xl transition-colors ${
                      star <= reviewData.bintang ? "text-yellow-400" : "text-gray-300"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Comment</label>
              <textarea
                value={reviewData.comment}
                onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                placeholder="Share your experience..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={4}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReviewModal(null)
                  setReviewData({ bintang: 5, comment: "" })
                }}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSubmitReview(showReviewModal)}
                disabled={reviewLoading || !reviewData.comment}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
              >
                {reviewLoading ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showReplyModal !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Reply to Review</h3>
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your reply..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none mb-4"
              rows={4}
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReplyModal(null)
                  setReplyText("")
                }}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReplyReview(showReplyModal)}
                disabled={replyLoading || !replyText.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
              >
                {replyLoading ? "Sending..." : "Send Reply"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
