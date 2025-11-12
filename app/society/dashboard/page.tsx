"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { BASE_API_URL, BASE_IMAGE_KOST } from "@/global"
import { getCookie } from "@/lib/client-cookie"
import { get } from "@/lib/api-bridge"
import { formatPrice, calculateAverageStars } from "@/lib/utils"
import { Building2, Users, MapPin, Star, TrendingUp, DoorOpen } from "lucide-react"
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js"

ChartJS.register(ArcElement, Tooltip, Legend)

const getKosCount = async () => {
  try {
    const TOKEN = getCookie("token") ?? ""
    const url = `${BASE_API_URL}/kos`
    const { data } = await get(url, TOKEN)
    if (data?.status && Array.isArray(data.data)) {
      return data.data.length
    }
    return 0
  } catch (error) {
    console.error("Error fetching kos data:", error)
    return 0
  }
}

const getAllKos = async () => {
  try {
    const TOKEN = getCookie("token") ?? ""
    const url = `${BASE_API_URL}/kos`
    const { data } = await get(url, TOKEN)
    if (data?.status && Array.isArray(data.data)) {
      return data.data
    }
    return []
  } catch (error) {
    console.error("Error fetching kos data:", error)
    return []
  }
}

const getUserBookingsCount = async () => {
  try {
    const TOKEN = getCookie("token") ?? ""
    const response = await fetch(`${BASE_API_URL}/users/profile`, {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
      },
    })
    const profileResult = await response.json()

    if (profileResult.status && profileResult.data?.id) {
      const bookingsResponse = await fetch(`${BASE_API_URL}/bookings/user/${profileResult.data.id}`, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      })
      const bookingsResult = await bookingsResponse.json()

      if (bookingsResult.status && Array.isArray(bookingsResult.data)) {
        return bookingsResult.data.length
      }
    }
    return 0
  } catch (error) {
    console.error("Error fetching bookings count:", error)
    return 0
  }
}

const Dashboard = () => {
  const [kosCount, setKosCount] = useState(0)
  const [kosList, setKosList] = useState<any[]>([])
  const [bookingsCount, setBookingsCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const kosCountData = await getKosCount()
        const kosListData = await getAllKos()
        const bookingsCountData = await getUserBookingsCount()
        setKosCount(kosCountData)
        setKosList(kosListData)
        setBookingsCount(bookingsCountData)
      } catch (error) {
        console.error("Error in fetchData:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const avgPrice =
    kosList.length > 0
      ? Math.round(kosList.reduce((sum, kos) => sum + (kos.price_per_month || 0), 0) / kosList.length)
      : 0

  const chartData = {
    labels: kosList.slice(0, 5).map((kos) => kos.name || "Unknown"),
    datasets: [
      {
        label: "Price Range",
        data: kosList.slice(0, 5).map((kos) => kos.price_per_month || 0),
        backgroundColor: [
          "rgba(59, 130, 246, 0.7)",
          "rgba(34, 197, 94, 0.7)",
          "rgba(168, 85, 247, 0.7)",
          "rgba(236, 72, 153, 0.7)",
          "rgba(14, 165, 233, 0.7)",
        ],
        borderColor: [
          "rgba(59, 130, 246, 1)",
          "rgba(34, 197, 94, 1)",
          "rgba(168, 85, 247, 1)",
          "rgba(236, 72, 153, 1)",
          "rgba(14, 165, 233, 1)",
        ],
        borderWidth: 1,
      },
    ],
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <div className="rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 p-8 shadow-lg mb-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome Back!</h1>
            <p className="text-blue-100">Discover amazing boarding houses that match your lifestyle and budget</p>
          </div>
          <Building2 className="h-16 w-16 opacity-30" />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20 shadow-lg hover:transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="p-3 mr-4 bg-blue-500 text-white rounded-full shadow-md">
                <DoorOpen size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-blue-100">Total Kos</p>
                <p className="text-2xl font-semibold">{kosCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20 shadow-lg hover:transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="p-3 mr-4 bg-green-500 text-white rounded-full shadow-md">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-blue-100">Avg Price</p>
                <p className="text-2xl font-semibold">{formatPrice(avgPrice)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20 shadow-lg hover:transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="p-3 mr-4 bg-purple-500 text-white rounded-full shadow-md">
                <Users size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-blue-100">Bookings</p>
                <p className="text-2xl font-semibold">{bookingsCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h3 className="text-lg font-medium mb-4">Ready to find your home?</h3>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/society/kost"
              className="flex items-center px-6 py-3 bg-white text-blue-600 font-medium rounded-lg shadow-md hover:bg-blue-50 transition-colors"
            >
              <Building2 className="mr-2 h-5 w-5" />
              Explore Kos
            </Link>
            <Link
              href="/society/bookings"
              className="flex items-center px-6 py-3 bg-blue-500 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors"
            >
              <Users className="mr-2 h-5 w-5" />
              My Bookings
            </Link>
          </div>
        </div>
      </div>

      {/* Recommended Kos Section */}
      <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Recommended for You</h2>
        <p className="text-gray-600 mb-6">Handpicked boarding houses based on current trends and ratings</p>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : kosList.length === 0 ? (
          <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-xl">
            <Building2 className="mx-auto h-12 w-12 text-gray-400 mb-3" />
            <p className="text-lg font-medium">No boarding houses available yet</p>
            <p className="text-sm mt-2">Check back soon for more listings</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {kosList.slice(0, Math.min(7, kosList.length)).map((kos, index) => {
              const avgStars = calculateAverageStars(kos.reviews || [])
              return (
                <Link
                  key={`kos-${kos.id}-${index}`}
                  href={`/society/kost/${kos.id}`}
                  className="group bg-white rounded-lg overflow-hidden border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col h-full"
                >
                  {/* Image */}
                  <div className="relative h-40 bg-gray-200 overflow-hidden">
                    {kos.images && kos.images.length > 0 && kos.images[0].file ? (
                      <img
                        src={`${BASE_IMAGE_KOST}${kos.images[0].file}`}
                        alt={kos.name || "Kos image"}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                        <Building2 className="h-12 w-12 text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="text-base font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
                      {kos.name}
                    </h3>
                    <p className="text-xs text-gray-600 flex items-start gap-1 mb-3">
                      <MapPin className="h-3 w-3 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{kos.address}</span>
                    </p>

                    <div className="mt-auto">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-500">Monthly</p>
                          <p className="text-lg font-bold text-blue-600">{formatPrice(kos.price_per_month)}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < Math.floor(avgStars) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
