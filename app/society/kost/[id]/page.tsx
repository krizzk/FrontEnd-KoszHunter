"use client"

import { useEffect, useState, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { BASE_API_URL, BASE_IMAGE_KOST } from "@/global"
import { getCookie } from "@/lib/client-cookie"
import { formatPrice, formatGender, calculateAverageStars, getInitials } from "@/lib/utils"
import { ChevronLeft, ChevronRight, MapPin, Users, Wifi, AlertCircle, CheckCircle, Trash2 } from "lucide-react"
import type { IKos } from "@/app/types"

interface IBooking {
  kos_id: string
  start_date: string
  end_date: string
}

export default function KosDetailPage() {
  const params = useParams()
  const router = useRouter()
  const kosId = params.id as string
  const [kos, setKos] = useState<IKos | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const autoRotateRef = useRef<NodeJS.Timeout | null>(null)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [bookingData, setBookingData] = useState<IBooking>({
    kos_id: kosId,
    start_date: "",
    end_date: "",
  })
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingMessage, setBookingMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [showConfirmation, setShowConfirmation] = useState(false)

  useEffect(() => {
    const fetchKosDetail = async () => {
      try {
        const token = getCookie("token")
        const response = await fetch(`${BASE_API_URL}/kos/${kosId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const result = await response.json()
        if (result.status && result.data) {
          setKos(result.data)
        }
      } catch (error) {
        console.error("[v0] Error fetching kos detail:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchKosDetail()
  }, [kosId])

  // Auto-rotate images every 5 seconds
  useEffect(() => {
    if (!kos || !kos.images || kos.images.length <= 1) return

    autoRotateRef.current = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % kos.images.length)
    }, 5000)

    return () => {
      if (autoRotateRef.current) clearInterval(autoRotateRef.current)
    }
  }, [kos])

  const nextImage = () => {
    if (!kos || !kos.images) return
    setCurrentImageIndex((prev) => (prev + 1) % kos.images.length)
  }

  const prevImage = () => {
    if (!kos || !kos.images) return
    setCurrentImageIndex((prev) => (prev - 1 + kos.images.length) % kos.images.length)
  }

  const handleBookingClick = () => {
    if (!bookingData.start_date || !bookingData.end_date) {
      setBookingMessage({ type: "error", text: "Please fill in all date fields" })
      return
    }
    setShowConfirmation(true)
  }

  const handleConfirmBooking = async () => {
    setShowConfirmation(false)
    setBookingLoading(true)
    try {
      const token = getCookie("token")
      const response = await fetch(`${BASE_API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          kos_id: kosId,
          start_date: new Date(bookingData.start_date).toISOString(),
          end_date: new Date(bookingData.end_date).toISOString(),
        }),
      })

      const result = await response.json()
      if (result.status) {
        setBookingMessage({ type: "success", text: "Booking created successfully!" })
        setTimeout(() => {
          router.push("/society/bookings")
        }, 2000)
      } else {
        setBookingMessage({ type: "error", text: result.message || "Booking failed" })
      }
    } catch (error) {
      console.error("[v0] Booking error:", error)
      setBookingMessage({ type: "error", text: "Failed to create booking" })
    } finally {
      setBookingLoading(false)
    }
  }

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm("Are you sure you want to delete this review?")) return

    try {
      const token = getCookie("token")
      const response = await fetch(`${BASE_API_URL}/reviews/${reviewId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const result = await response.json()
      if (result.status) {
        // Refresh kos detail to show updated reviews
        const updatedResponse = await fetch(`${BASE_API_URL}/kos/${kosId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const updatedResult = await updatedResponse.json()
        if (updatedResult.status && updatedResult.data) {
          setKos(updatedResult.data)
        }
      }
    } catch (error) {
      console.error("[v0] Error deleting review:", error)
    }
  }

  if (loading) {
    return (
      <div className="p-4 md:p-6">
        <div className="animate-pulse space-y-4">
          <div className="bg-gray-200 h-96 rounded-xl" />
          <div className="bg-gray-200 h-20 rounded-lg" />
          <div className="bg-gray-200 h-40 rounded-lg" />
        </div>
      </div>
    )
  }

  if (!kos) {
    return (
      <div className="p-4 md:p-6">
        <div className="bg-white rounded-xl p-8 text-center">
          <p className="text-gray-600">Boarding house not found</p>
          <button
            onClick={() => router.back()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  const images = kos.images || []
  const avgStars = calculateAverageStars(kos.reviews || [])

  return (
    <div className="p-4 md:p-6">
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
      >
        <ChevronLeft className="h-5 w-5" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Image Carousel */}
        <div className="lg:col-span-2">
          <div className="relative bg-gray-200 rounded-xl overflow-hidden h-96 md:h-[500px]">
            {images.length > 0 ? (
              <>
                <img
                  src={`${BASE_IMAGE_KOST}${images[currentImageIndex].file}`}
                  className="w-full h-full object-cover object-center"
                  alt={`${kos.name} - Image ${currentImageIndex + 1}`}
                />
                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {images.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImageIndex(idx)}
                          className={`h-2 rounded-full transition-all ${
                            idx === currentImageIndex ? "bg-white w-6" : "bg-white/50 w-2"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center h-full bg-gray-100">
                <p className="text-gray-400">No image available</p>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                    idx === currentImageIndex ? "border-blue-600" : "border-gray-200"
                  }`}
                >
                  <img
                    src={`${BASE_IMAGE_KOST}${img.file}`}
                    className="object-cover w-full h-full"
                    alt={`Thumbnail ${idx + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Booking */}
        <div className="space-y-4">
          {/* Header */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{kos.name}</h1>
                <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                  <MapPin className="h-4 w-4" />
                  <span>{kos.address}</span>
                </div>
              </div>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3 py-3 border-t border-b border-gray-200 my-4">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={i < Math.floor(avgStars) ? "text-yellow-400" : "text-gray-300"}>
                    ★
                  </span>
                ))}
              </div>
              <div>
                <span className="font-bold text-gray-900">{avgStars.toFixed(1)}</span>
                <span className="text-sm text-gray-600 ml-1">
                  ({kos.reviews?.length || 0} review{kos.reviews && kos.reviews.length !== 1 ? "s" : ""})
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="bg-blue-50 rounded-lg p-4 my-4">
              <p className="text-sm text-gray-600 mb-1">Monthly Rate</p>
              <p className="text-3xl font-bold text-blue-600">{formatPrice(kos.price_per_month)}</p>
            </div>

            {/* Gender */}
            <div className="flex items-center gap-2 py-2">
              <Users className="h-4 w-4 text-gray-600" />
              <span className="text-sm text-gray-700">{formatGender(kos.gender)}</span>
            </div>
          </div>

          {/* Facilities */}
          {kos.facilities && kos.facilities.length > 0 && (
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h3 className="font-bold text-gray-900 mb-4">Facilities</h3>
              <div className="space-y-3">
                {kos.facilities.map((facility, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <Wifi className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-700">{facility.facility}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Owner Info */}
          {kos.user && (
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h3 className="font-bold text-gray-900 mb-4">Contact Owner</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="font-bold text-blue-600">{getInitials(kos.user.name)}</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{kos.user.name}</p>
                  <p className="text-sm text-gray-600">{kos.user.phone}</p>
                </div>
              </div>
              <p className="text-sm text-gray-600">{kos.user.email}</p>
            </div>
          )}

          {/* Booking Form */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <button
              onClick={() => setShowBookingForm(!showBookingForm)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors mb-4"
            >
              {showBookingForm ? "Cancel Booking" : "Book Now"}
            </button>

            {showBookingForm && (
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-in Date</label>
                  <input
                    type="date"
                    value={bookingData.start_date}
                    onChange={(e) => setBookingData({ ...bookingData, start_date: e.target.value })}
                    className="w-full text-black px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-out Date</label>
                  <input
                    type="date"
                    value={bookingData.end_date}
                    onChange={(e) => setBookingData({ ...bookingData, end_date: e.target.value })}
                    className="w-full text-black px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min={bookingData.start_date || new Date().toISOString().split("T")[0]}
                  />
                </div>

                {bookingMessage && (
                  <div
                    className={`flex items-center gap-2 p-3 rounded-lg ${
                      bookingMessage.type === "success"
                        ? "bg-green-50 text-green-800 border border-green-200"
                        : "bg-red-50 text-red-800 border border-red-200"
                    }`}
                  >
                    {bookingMessage.type === "success" ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <AlertCircle className="h-5 w-5" />
                    )}
                    <p className="text-sm">{bookingMessage.text}</p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleBookingClick}
                  disabled={bookingLoading}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  {bookingLoading ? "Processing..." : "Confirm Booking"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg max-w-sm w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Confirm Your Booking</h3>
            <div className="space-y-3 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Property</p>
                <p className="font-semibold text-gray-900">{kos?.name}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Check-in</p>
                  <p className="font-semibold text-gray-900">{bookingData.start_date}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Check-out</p>
                  <p className="font-semibold text-gray-900">{bookingData.end_date}</p>
                </div>
              </div>
              {/* Total Price Calculation */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                {(() => {
                  const start = new Date(bookingData.start_date)
                  const end = new Date(bookingData.end_date)
                  const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
                  const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate()
                  const totalPrice = kos ? (kos.price_per_month / daysInMonth) * nights : 0
                  return (
                    <>
                      <p className="text-xs text-gray-600 mb-2">
                        {nights} nights @ {formatPrice(kos?.price_per_month || 0)}/month
                      </p>
                      <p className="text-2xl font-bold text-blue-600">{formatPrice(totalPrice)}</p>
                    </>
                  )
                })()}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBooking}
                disabled={bookingLoading}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50"
              >
                {bookingLoading ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reviews Section */}
      {kos.reviews && kos.reviews.length > 0 && (
        <div className="mt-8 bg-white rounded-xl p-6 shadow-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
          <div className="space-y-4">
            {kos.reviews.map((review: any, idx: number) => (
              <div key={idx} className="border-b border-gray-200 pb-4 last:border-b-0">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="font-bold text-blue-600">{getInitials(review.user?.name || "User")}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{review.user?.name || "Anonymous"}</p>
                      <p className="text-xs text-gray-500">{new Date(review.createdAt).toLocaleDateString("id-ID")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={i < review.bintang ? "text-yellow-400" : "text-gray-300"}>
                          ★
                        </span>
                      ))}
                    </div>
                    {/* Delete Button */}
                    <button
                      onClick={() => handleDeleteReview(review.id)}
                      className="p-2 hover:bg-red-50 rounded-lg text-red-600 transition-colors"
                      title="Delete review"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-3">{review.comment}</p>

                {/* Owner Reply */}
                {review.reply && (
                  <div className="ml-4 mt-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                    <p className="text-xs font-semibold text-blue-900 mb-1">Reply from {kos.user?.name || "Owner"}</p>
                    <p className="text-sm text-blue-800">{review.reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
