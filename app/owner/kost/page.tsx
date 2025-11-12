"use client"
import { useEffect, useState } from "react"
import { BASE_API_URL, BASE_IMAGE_KOST } from "@/global"
import { getCookie } from "@/lib/client-cookie"
import { get } from "@/lib/api-bridge"
import { formatPrice, calculateAverageStars } from "@/lib/utils"
import { Building2, Plus, MapPin, Star, Images, Zap } from "lucide-react"
import Link from "next/link"
import AddKostModal from "./add-kost-modal"
import EditKostModal from "./edit-kost-modal"
import DeleteKostModal from "./delete-kost-modal"

interface Kos {
  id: number
  user_id: number
  name: string
  address: string
  price_per_month: number
  gender: string
  images: Array<{ id: number; file: string }>
  facilities: Array<{ id: number; facility: string }>
  reviews: Array<{ bintang: number }>
  createdAt: string
  updatedAt: string
}

interface IMenu {
  id: number
  user_id: number
  name: string
  address: string
  price_per_month: number
  gender: string
  images: Array<{ id: number; file: string }>
  facilities: Array<{ id: number; facility: string }>
  reviews: Array<{ bintang: number }>
  createdAt: string
  updatedAt: string
}

const getMenu = async (search: string, sort = "", classFilter = ""): Promise<IMenu[]> => {
  try {
    const TOKEN = getCookie("token") || "" // Fallback to an empty string if TOKEN is null
    const url = `${BASE_API_URL}/M?search=${search}`
    const { data } = await get(url, TOKEN)
    let result: IMenu[] = []
    if (data?.status) result = [...data.data]

    // Apply class filtering if specified
    if (classFilter && classFilter !== "all") {
      result = result.filter((item) => item.gender === classFilter)
    }

    // Apply sorting
    if (sort) {
      switch (sort) {
        case "newest":
          result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          break
        case "oldest":
          result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
          break
        case "price-high":
          result.sort((a, b) => b.price_per_month - a.price_per_month)
          break
        case "price-low":
          result.sort((a, b) => a.price_per_month - b.price_per_month)
          break
      }
    }

    return result
  } catch (error) {
    console.log(error)
    return []
  }
}

export default function OwnerKostPage({
  searchParams,
}: { searchParams: { [key: string]: string | string[] | undefined } }) {
  const [kosList, setKosList] = useState<Kos[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<{ id: number } | null>(null)
  const [selectedKost, setSelectedKost] = useState<Kos | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const token = getCookie("token")
        if (!token) return

        // Get current user profile
        const profileResponse = await get(`${BASE_API_URL}/users/profile`, token)
        if (profileResponse.status && profileResponse.data?.data) {
          setCurrentUser({ id: profileResponse.data.data.id })
        }

        // Get all kos
        const kosResponse = await get(`${BASE_API_URL}/kos`, token)
        if (kosResponse.status && kosResponse.data?.data) {
          setKosList(kosResponse.data.data)
        }
      } catch (error) {
        console.error("Error fetching kos:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const refreshKosList = async () => {
    try {
      const token = getCookie("token") ?? ""
      const response = await get(`${BASE_API_URL}/kos`, token)
      if (response.status && response.data?.data) {
        setKosList(response.data.data)
      }
    } catch (error) {
      console.error("Error refreshing kos list:", error)
    }
  }

  const handleAddKost = () => {
    setSelectedKost(null)
    setIsAddModalOpen(true)
  }

  const handleEditKost = (kos: Kos) => {
    if (currentUser && kos.user_id === currentUser.id) {
      setSelectedKost(kos)
      setIsEditModalOpen(true)
    }
  }

  const handleDeleteKost = (kos: Kos) => {
    if (currentUser && kos.user_id === currentUser.id) {
      setSelectedKost(kos)
      setIsDeleteModalOpen(true)
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const ownedKos = kosList.filter((kos) => currentUser && kos.user_id === currentUser.id)
  const otherKos = kosList.filter((kos) => currentUser && kos.user_id !== currentUser.id)

  return (
    <div className="flex flex-col min-h-full">
      <div className="flex-1 p-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Boarding Houses</h1>
              <p className="text-gray-600 mt-2">Manage your kos listings and properties</p>
            </div>
            <button
              onClick={handleAddKost}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:shadow-lg transition-all"
            >
              <Plus className="h-5 w-5" />
              Add New Kos
            </button>
          </div>
        </div>

        {/* Owned Kos Grid */}
        {ownedKos.length === 0 && otherKos.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">No boarding houses yet</h3>
            <p className="text-gray-600 mt-2">Create your first listing to get started</p>
          </div>
        ) : (
          <>
            {/* Your Properties Section */}
            {ownedKos.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Properties</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {ownedKos.map((kos) => {
                    const avgStars = calculateAverageStars(kos.reviews || [])

                    return (
                      <div
                        key={kos.id}
                        className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all"
                      >
                        {/* Image */}
                        <Link
                          href={`/owner/kost/${kos.id}`}
                          className="block relative h-56 bg-gray-200 overflow-hidden group"
                        >
                          {kos.images && kos.images.length > 0 ? (
                            <img
                              src={`${BASE_IMAGE_KOST}${kos.images[0].file}`}
                              alt={kos.name}
                              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-300">
                              <Building2 className="h-12 w-12 text-gray-500" />
                            </div>
                          )}
                          <div className="absolute top-3 right-3 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                            Your Property
                          </div>
                        </Link>

                        {/* Content */}
                        <div className="p-4">
                          <h3 className="text-lg font-bold text-gray-900 mb-2">{kos.name}</h3>

                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                            <MapPin className="h-4 w-4" />
                            <span className="truncate">{kos.address}</span>
                          </div>

                          <div className="flex items-center justify-between mb-4">
                            <span className="text-lg font-bold text-blue-600">
                              {formatPrice(kos.price_per_month)}/mo
                            </span>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                              <span className="text-sm font-semibold">{avgStars.toFixed(1)}</span>
                            </div>
                          </div>

                          {/* Gender Badge */}
                          <div className="mb-4">
                            <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">
                              {kos.gender === "ALL" ? "All Gender" : kos.gender}
                            </span>
                          </div>

                          <div className="flex gap-2 pt-4 border-t border-gray-200">
                            <Link
                              href={`/owner/kost/${kos.id}`}
                              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                            >
                              <Images className="h-4 w-4" />
                              <span className="text-sm font-medium">Manage</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Other Properties Section */}
            {otherKos.length > 0 && (
              <div>
                {/* Divider */}
                <div className="flex items-center gap-4 my-8">
                  <div className="flex-1 h-px bg-gray-300"></div>
                  <span className="px-4 py-2 bg-yellow-50 text-yellow-700 font-semibold rounded-lg border border-yellow-300">
                    Other Properties
                  </span>
                  <div className="flex-1 h-px bg-gray-300"></div>
                </div>

                <h2 className="text-2xl font-bold text-gray-900 mb-4">Browse Other Boarding Houses</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {otherKos.map((kos) => {
                    const avgStars = calculateAverageStars(kos.reviews || [])

                    return (
                      <div
                        key={kos.id}
                        className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all opacity-75 ring-2 ring-yellow-300"
                      >
                        {/* Banner for other owner */}
                        <div className="bg-gradient-to-r from-yellow-400 to-yellow-300 text-gray-900 px-3 py-2 text-sm font-semibold flex items-center gap-2">
                          <Zap className="h-4 w-4" />
                          Other Owner
                        </div>

                        {/* Image */}
                        <div className="relative h-56 bg-gray-200 overflow-hidden group">
                          {kos.images && kos.images.length > 0 ? (
                            <img
                              src={`${BASE_IMAGE_KOST}${kos.images[0].file}`}
                              alt={kos.name}
                              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-300">
                              <Building2 className="h-12 w-12 text-gray-500" />
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="p-4">
                          <h3 className="text-lg font-bold text-gray-900 mb-2">{kos.name}</h3>

                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                            <MapPin className="h-4 w-4" />
                            <span className="truncate">{kos.address}</span>
                          </div>

                          <div className="flex items-center justify-between mb-4">
                            <span className="text-lg font-bold text-blue-600">
                              {formatPrice(kos.price_per_month)}/mo
                            </span>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                              <span className="text-sm font-semibold">{avgStars.toFixed(1)}</span>
                            </div>
                          </div>

                          {/* Gender Badge */}
                          <div className="mb-4">
                            <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">
                              {kos.gender === "ALL" ? "All Gender" : kos.gender}
                            </span>
                          </div>

                          <div className="pt-4 border-t border-gray-200">
                            <p className="text-xs text-gray-500 text-center">This property belongs to another owner</p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* Modals */}
        {isAddModalOpen && (
          <AddKostModal
            onClose={() => setIsAddModalOpen(false)}
            onSuccess={() => {
              setIsAddModalOpen(false)
              refreshKosList()
            }}
          />
        )}
        {isEditModalOpen && selectedKost && (
          <EditKostModal
            kos={selectedKost}
            onClose={() => setIsEditModalOpen(false)}
            onSuccess={() => {
              setIsEditModalOpen(false)
              refreshKosList()
            }}
          />
        )}
        {isDeleteModalOpen && selectedKost && (
          <DeleteKostModal
            kos={selectedKost}
            onClose={() => setIsDeleteModalOpen(false)}
            onSuccess={() => {
              setIsDeleteModalOpen(false)
              refreshKosList()
            }}
          />
        )}
      </div>
    </div>
  )
}
