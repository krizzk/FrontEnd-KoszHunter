"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { BASE_API_URL, BASE_IMAGE_KOST } from "@/global"
import { getCookie } from "@/lib/client-cookie"
import { get } from "@/lib/api-bridge"
import { formatPrice, calculateAverageStars } from "@/lib/utils"
import { Building2, MapPin, Star, TrendingUp, DoorOpen, Calendar } from "lucide-react"
import { Pie } from "react-chartjs-2"
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js"

ChartJS.register(ArcElement, Tooltip, Legend)

interface Booking {
  id: number
  kos_id: number
  start_date: string
  end_date: string
  status: string
}

interface Kos {
  id: number
  name: string
  price_per_month: number
  images: Array<{ file: string }>
  reviews: Array<{ bintang: number }>
  address: string
}

const Dashboard = () => {
  const [myKosList, setMyKosList] = useState<Kos[]>([])
  const [myBookings, setMyBookings] = useState<Booking[]>([])
  const [bookingCount, setBookingCount] = useState(0)
  const [currentUser, setCurrentUser] = useState<{ id: number } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const token = getCookie("token") ?? ""
        if (!token) return

        // Get current user profile
        const profileResponse = await get(`${BASE_API_URL}/users/profile`, token)
        if (profileResponse.status && profileResponse.data?.data) {
          setCurrentUser({ id: profileResponse.data.data.id })
        }

        // Get all kos
        const kosResponse = await get(`${BASE_API_URL}/kos`, token)
        if (kosResponse.status && kosResponse.data?.data) {
          const allKos = kosResponse.data.data as Kos[]
          // Filter only kos owned by current user
          const ownedKos = allKos.filter((kos: any) => kos.user_id === profileResponse.data.data.id)
          setMyKosList(ownedKos)
        }

        // Get owner bookings
        const bookingsResponse = await get(`${BASE_API_URL}/bookings/owner`, token)
        if (bookingsResponse.status && bookingsResponse.data?.data) {
          setMyBookings(bookingsResponse.data.data)
          setBookingCount(bookingsResponse.data.data.length)
        }
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const avgPrice =
    myKosList.length > 0
      ? Math.round(myKosList.reduce((sum, kos) => sum + (kos.price_per_month || 0), 0) / myKosList.length)
      : 0

  const chartData = {
    labels: myKosList.slice(0, 5).map((kos) => kos.name || "Unknown"),
    datasets: [
      {
        label: "Price Range",
        data: myKosList.slice(0, 5).map((kos) => kos.price_per_month || 0),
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
            <h1 className="text-3xl font-bold mb-2">Welcome to Owner Dashboard</h1>
            <p className="text-blue-100">Manage your boarding houses and bookings</p>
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
                <p className="text-sm font-bold text-blue-100">My Kos</p>
                <p className="text-2xl font-semibold">{myKosList.length}</p>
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
                <Calendar size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-blue-100">Bookings</p>
                <p className="text-2xl font-semibold">{bookingCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h3 className="text-lg font-medium mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/owner/kost"
              className="flex items-center px-6 py-3 bg-white text-blue-600 font-medium rounded-lg shadow-md hover:bg-blue-50 transition-colors"
            >
              <Building2 className="mr-2 h-5 w-5" />
              Manage Kos
            </Link>
            <Link
              href="/owner/bookings"
              className="flex items-center px-6 py-3 bg-blue-500 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors"
            >
              <Calendar className="mr-2 h-5 w-5" />
              View Bookings
            </Link>
          </div>
        </div>
      </div>

      {/* My Kos Section */}
      <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">My Boarding Houses</h2>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : myKosList.length === 0 ? (
          <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-xl">
            <Building2 className="mx-auto h-12 w-12 text-gray-400 mb-3" />
            <p className="text-lg font-medium">No boarding houses yet</p>
            <p className="text-sm mt-2">Create your first listing to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Chart */}
            <div className="bg-gray-50 rounded-xl p-6 shadow-md border border-gray-100">
              <div className="h-64 flex items-center justify-center">
                {myKosList.length > 0 && chartData.datasets[0].data.length > 0 ? (
                  <Pie data={chartData} options={{ responsive: true, maintainAspectRatio: true }} />
                ) : (
                  <p className="text-gray-500">No data available</p>
                )}
              </div>
            </div>

            {/* Top Kos List */}
            <div className="bg-gray-50 rounded-xl p-6 shadow-md border border-gray-100">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Your Listings</h3>
              <div className="space-y-4">
                {myKosList.slice(0, 3).map((kos, index) => {
                  const avgStars = calculateAverageStars(kos.reviews || [])
                  return (
                    <Link
                      key={`kos-${kos.id}-${index}`}
                      href={`/owner/kost/${kos.id}`}
                      className="flex items-start p-4 border border-gray-200 rounded-xl hover:bg-blue-50 transition-all duration-200 hover:border-blue-300"
                    >
                      <div className="relative w-16 h-16 bg-gray-200 rounded-lg overflow-hidden mr-4 flex-shrink-0 shadow-md">
                        {kos.images && kos.images.length > 0 && kos.images[0].file ? (
                          <img
                            src={`${BASE_IMAGE_KOST}${kos.images[0].file}`}
                            alt={kos.name || "Kos image"}
                            className="object-cover w-full h-full"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-300">
                            <Building2 size={24} className="text-gray-500" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 truncate">{kos.name}</h4>
                        <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                          <MapPin className="h-4 w-4" />
                          <span className="truncate">{kos.address}</span>
                        </p>
                        <p className="text-lg font-bold text-blue-600 mt-2">{formatPrice(kos.price_per_month)}/month</p>
                      </div>
                      <div className="flex items-center ml-2">
                        <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm text-black font-semibold ml-1">{avgStars.toFixed(1)}</span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
