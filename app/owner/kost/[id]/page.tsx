"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { BASE_API_URL, BASE_IMAGE_KOST } from "@/global"
import { getCookie } from "@/lib/client-cookie"
import { formatPrice, calculateAverageStars } from "@/lib/utils"
import { ChevronLeft, Edit2, Trash2, Plus, X, Check, AlertCircle, Loader, Star } from "lucide-react"
import type { IKos } from "@/app/types"
import { put, post, drop } from "@/lib/api-bridge"

interface EditFormData {
  name: string
  address: string
  price_per_month: number
  gender: string
}

interface FacilityData {
  id?: number
  facility: string
}

export default function OwnerKostDetailPage() {
  const params = useParams()
  const router = useRouter()
  const kosId = params.id as string
  const [kos, setKos] = useState<IKos | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<{ id: number } | null>(null)
  const [isOwner, setIsOwner] = useState(false)
  const token = getCookie("token") || ""

  // Edit Kost States
  const [isEditingKost, setIsEditingKost] = useState(false)
  const [editFormData, setEditFormData] = useState<EditFormData>({
    name: "",
    address: "",
    price_per_month: 0,
    gender: "ALL",
  })
  const [editLoading, setEditLoading] = useState(false)

  // Image Management States
  const [showImageUpload, setShowImageUpload] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null)

  // Facility States
  const [showAddFacility, setShowAddFacility] = useState(false)
  const [facilities, setFacilities] = useState<FacilityData[]>([])
  const [newFacility, setNewFacility] = useState("")
  const [editingFacility, setEditingFacility] = useState<FacilityData | null>(null)
  const [facilityLoading, setFacilityLoading] = useState(false)

  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        // Get current user
        const profileResponse = await fetch(`${BASE_API_URL}/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const profileResult = await profileResponse.json()
        if (profileResult.status && profileResult.data) {
          setCurrentUser({ id: profileResult.data.id })
        }

        // Get kos detail
        const kosResponse = await fetch(`${BASE_API_URL}/kos/${kosId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const kosResult = await kosResponse.json()
        if (kosResult.status && kosResult.data) {
          setKos(kosResult.data)
          setEditFormData({
            name: kosResult.data.name,
            address: kosResult.data.address,
            price_per_month: kosResult.data.price_per_month,
            gender: kosResult.data.gender,
          })
          setFacilities(kosResult.data.facilities || [])

          // Check if current user is owner
          if (profileResult.data?.id === kosResult.data.user_id) {
            setIsOwner(true)
          }
        }
      } catch (error) {
        console.error("[v0] Error fetching data:", error)
        setMessage({ type: "error", text: "Failed to load property details" })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [kosId, token])

  // Handle Edit Kost
  const handleEditKost = async () => {
    if (!editFormData.name || !editFormData.address || !editFormData.price_per_month) {
      setMessage({ type: "error", text: "Please fill in all fields" })
      return
    }

    try {
      setEditLoading(true)
      const response = await put(`${BASE_API_URL}/kos/update/${kosId}`, JSON.stringify(editFormData), token)

      if (response.status) {
        setMessage({ type: "success", text: "Property updated successfully!" })
        setIsEditingKost(false)
        // Refresh kos data
        const kosResponse = await fetch(`${BASE_API_URL}/kos/${kosId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const kosResult = await kosResponse.json()
        if (kosResult.status && kosResult.data) {
          setKos(kosResult.data)
        }
      } else {
        setMessage({ type: "error", text: response.data?.message || "Failed to update property" })
      }
    } catch (error) {
      console.error("[v0] Error updating kost:", error)
      setMessage({ type: "error", text: "Failed to update property" })
    } finally {
      setEditLoading(false)
    }
  }

  // Handle Image Upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUploadImage = async () => {
    if (!imageFile) {
      setMessage({ type: "error", text: "Please select an image" })
      return
    }

    try {
      setUploadingImage(true)
      const formData = new FormData()
      formData.append("file", imageFile)

      const response = await fetch(`${BASE_API_URL}/kos/image/${kosId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })

      const result = await response.json()
      if (result.status) {
        setMessage({ type: "success", text: "Image uploaded successfully!" })
        setShowImageUpload(false)
        setImageFile(null)
        setImagePreview("")

        // Refresh kos data
        const kosResponse = await fetch(`${BASE_API_URL}/kos/${kosId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const kosResult = await kosResponse.json()
        if (kosResult.status && kosResult.data) {
          setKos(kosResult.data)
        }
      } else {
        setMessage({ type: "error", text: result.message || "Failed to upload image" })
      }
    } catch (error) {
      console.error("[v0] Error uploading image:", error)
      setMessage({ type: "error", text: "Failed to upload image" })
    } finally {
      setUploadingImage(false)
    }
  }

  const handleDeleteImage = async (imageId: number) => {
    if (!confirm("Are you sure you want to delete this image?")) return

    try {
      setDeletingImageId(imageId)
      const response = await drop(`${BASE_API_URL}/kos/delete_image/${imageId}`, token)

      if (response.status) {
        setMessage({ type: "success", text: "Image deleted successfully!" })

        // Refresh kos data
        const kosResponse = await fetch(`${BASE_API_URL}/kos/${kosId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const kosResult = await kosResponse.json()
        if (kosResult.status && kosResult.data) {
          setKos(kosResult.data)
        }
      } else {
        setMessage({ type: "error", text: "Failed to delete image" })
      }
    } catch (error) {
      console.error("[v0] Error deleting image:", error)
      setMessage({ type: "error", text: "Failed to delete image" })
    } finally {
      setDeletingImageId(null)
    }
  }

  // Handle Facilities
  const handleAddFacility = async () => {
    if (!newFacility.trim()) {
      setMessage({ type: "error", text: "Please enter a facility name" })
      return
    }

    try {
      setFacilityLoading(true)
      const response = await post(
        `${BASE_API_URL}/facilities/${kosId}`,
        JSON.stringify({ facility: newFacility }),
        token,
      )

      if (response.status) {
        setMessage({ type: "success", text: "Facility added successfully!" })
        setNewFacility("")
        setShowAddFacility(false)

        // Refresh kos data
        const kosResponse = await fetch(`${BASE_API_URL}/kos/${kosId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const kosResult = await kosResponse.json()
        if (kosResult.status && kosResult.data) {
          setKos(kosResult.data)
          setFacilities(kosResult.data.facilities || [])
        }
      }
    } catch (error) {
      console.error("[v0] Error adding facility:", error)
      setMessage({ type: "error", text: "Failed to add facility" })
    } finally {
      setFacilityLoading(false)
    }
  }

  const handleUpdateFacility = async () => {
    if (!editingFacility || !editingFacility.facility.trim()) {
      setMessage({ type: "error", text: "Please enter a facility name" })
      return
    }

    try {
      setFacilityLoading(true)
      const response = await put(
        `${BASE_API_URL}/facilities/${editingFacility.id}`,
        JSON.stringify({ facility: editingFacility.facility }),
        token,
      )

      if (response.status) {
        setMessage({ type: "success", text: "Facility updated successfully!" })
        setEditingFacility(null)

        // Refresh kos data
        const kosResponse = await fetch(`${BASE_API_URL}/kos/${kosId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const kosResult = await kosResponse.json()
        if (kosResult.status && kosResult.data) {
          setKos(kosResult.data)
          setFacilities(kosResult.data.facilities || [])
        }
      }
    } catch (error) {
      console.error("[v0] Error updating facility:", error)
      setMessage({ type: "error", text: "Failed to update facility" })
    } finally {
      setFacilityLoading(false)
    }
  }

  const handleDeleteFacility = async (facilityId: number) => {
    if (!confirm("Are you sure you want to delete this facility?")) return

    try {
      setFacilityLoading(true)
      const response = await drop(`${BASE_API_URL}/facilities/delete/${facilityId}`, token)

      if (response.status) {
        setMessage({ type: "success", text: "Facility deleted successfully!" })

        // Refresh kos data
        const kosResponse = await fetch(`${BASE_API_URL}/kos/${kosId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const kosResult = await kosResponse.json()
        if (kosResult.status && kosResult.data) {
          setKos(kosResult.data)
          setFacilities(kosResult.data.facilities || [])
        }
      }
    } catch (error) {
      console.error("[v0] Error deleting facility:", error)
      setMessage({ type: "error", text: "Failed to delete facility" })
    } finally {
      setFacilityLoading(false)
    }
  }

  const handleAddReply = async (reviewId: number, reply: string) => {
    try {
      const response = await put(
        `${BASE_API_URL}/reviews/${reviewId}/reply`,
        JSON.stringify({ reply: reply }),
        token,
      )

      if (response.status) {
        setMessage({ type: "success", text: "Reply added successfully!" })

        // Refresh kos data
        const kosResponse = await fetch(`${BASE_API_URL}/kos/${kosId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const kosResult = await kosResponse.json()
        if (kosResult.status && kosResult.data) {
          setKos(kosResult.data)
        }
      } else {
        setMessage({ type: "error", text: response.data?.message || "Failed to add reply" })
      }
    } catch (error) {
      console.error("[v0] Error adding reply:", error)
      setMessage({ type: "error", text: "Failed to add reply" })
    }
  }

  if (loading) {
    return (
      <div className="p-4 md:p-6">
        <div className="animate-pulse space-y-4">
          <div className="bg-gray-200 h-96 rounded-xl" />
          <div className="bg-gray-200 h-20 rounded-lg" />
        </div>
      </div>
    )
  }

  if (!kos) {
    return (
      <div className="p-4 md:p-6">
        <div className="bg-white rounded-xl p-8 text-center">
          <p className="text-gray-600">Property not found</p>
        </div>
      </div>
    )
  }

  if (!isOwner) {
    return (
      <div className="p-4 md:p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <p className="text-red-800 font-semibold">You don't have permission to manage this property</p>
        </div>
      </div>
    )
  }

  const images = kos.images || []

  return (
    <div className="p-4 md:p-6">
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
      >
        <ChevronLeft className="h-5 w-5" />
        Back
      </button>

      {/* Message Alert */}
      {message && (
        <div
          className={`mb-4 flex items-center gap-3 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-50 border border-green-200 text-green-800"
              : "bg-red-50 border border-red-200 text-red-800"
          }`}
        >
          {message.type === "success" ? <Check className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <p>{message.text}</p>
          <button onClick={() => setMessage(null)} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="space-y-6">
        {/* Main Content */}
        <div className="space-y-6">
          {/* Property Info */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-start justify-between mb-6">
              <div>
                {!isEditingKost ? (
                  <>
                    <h1 className="text-3xl font-bold text-gray-900">{kos.name}</h1>
                    <p className="text-gray-600 mt-2">{kos.address}</p>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Property Name</label>
                      <input
                        type="text"
                        value={editFormData.name}
                        onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                      <input
                        type="text"
                        value={editFormData.address}
                        onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Price per Month</label>
                        <input
                          type="number"
                          value={editFormData.price_per_month}
                          onChange={(e) =>
                            setEditFormData({ ...editFormData, price_per_month: Number.parseInt(e.target.value) })
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                        <select
                          value={editFormData.gender}
                          onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="MALE">Male</option>
                          <option value="FEMALE">Female</option>
                          <option value="ALL">All</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  if (isEditingKost) {
                    handleEditKost()
                  } else {
                    setIsEditingKost(true)
                  }
                }}
                disabled={editLoading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <Edit2 className="h-4 w-4" />
                {isEditingKost ? (editLoading ? "Saving..." : "Save") : "Edit"}
              </button>
            </div>

            {!isEditingKost && (
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Monthly Rate</p>
                  <p className="text-2xl font-bold text-blue-600">{formatPrice(kos.price_per_month)}</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Gender</p>
                  <p className="text-2xl font-bold text-purple-600">{kos.gender}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Rating</p>
                  <p className="text-2xl font-bold text-green-600">
                    {calculateAverageStars(kos.reviews || []).toFixed(1)} ⭐
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Image Management */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Property Images</h2>
              <button
                onClick={() => setShowImageUpload(!showImageUpload)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Plus className="h-4 w-4" />
                Add Image
              </button>
            </div>

            {showImageUpload && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <input type="file" accept="image/*" onChange={handleImageChange} className="mb-4" />
                {imagePreview && (
                  <div className="mb-4 relative inline-block">
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="Preview"
                      className="h-32 w-32 object-cover rounded-lg"
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={handleUploadImage}
                    disabled={!imageFile || uploadingImage}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {uploadingImage ? "Uploading..." : "Upload"}
                  </button>
                  <button
                    onClick={() => {
                      setShowImageUpload(false)
                      setImageFile(null)
                      setImagePreview("")
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {images.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {images.map((img) => (
                  <div key={img.id} className="relative group">
                    <img
                      src={`${BASE_IMAGE_KOST}${img.file}`}
                      alt="Kos"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => handleDeleteImage(img.id)}
                      disabled={deletingImageId === img.id}
                      className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                    >
                      {deletingImageId === img.id ? (
                        <Loader className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No images yet. Add your first image!</p>
            )}
          </div>

          {/* Facilities Management */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Facilities</h2>
              <button
                onClick={() => setShowAddFacility(!showAddFacility)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Plus className="h-4 w-4" />
                Add Facility
              </button>
            </div>

            {showAddFacility && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <input
                  type="text"
                  value={newFacility}
                  onChange={(e) => setNewFacility(e.target.value)}
                  placeholder="Enter facility name (e.g., WiFi, Bed, Study Desk)"
                  className="w-full text-black px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mb-4"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleAddFacility}
                    disabled={facilityLoading || !newFacility.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {facilityLoading ? "Adding..." : "Add"}
                  </button>
                  <button
                    onClick={() => {
                      setShowAddFacility(false)
                      setNewFacility("")
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {facilities.length > 0 ? (
              <div className="space-y-2">
                {facilities.map((facility) => (
                  <div key={facility.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    {editingFacility?.id === facility.id ? (
                      <input
                        type="text"
                        value={editingFacility?.facility ?? ""}
                        onChange={(e) =>
                          setEditingFacility((prev) =>
                            prev ? { ...prev, facility: e.target.value } : { facility: e.target.value },
                          )
                        }
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <span className="text-gray-900">{facility.facility}</span>
                    )}
                    <div className="flex gap-2 ml-4">
                      {editingFacility?.id === facility.id ? (
                        <>
                          <button
                            onClick={handleUpdateFacility}
                            disabled={facilityLoading}
                            className="p-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setEditingFacility(null)}
                            className="p-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => setEditingFacility({ ...facility })}
                            className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteFacility(facility.id!)}
                            className="p-2 bg-red-600 text-white rounded hover:bg-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No facilities added yet. Add your first facility!</p>
            )}
          </div>

          {/* Customer Reviews */}
          {kos.reviews && kos.reviews.length > 0 && (
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Customer Reviews</h2>
              <div className="space-y-4">
                {kos.reviews.map((review: any) => (
                  <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">{review.user?.name || "Anonymous"}</span>
                          <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${i < review.bintang ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{review.comment}</p>
                      </div>
                    </div>

                    {review.reply && (
                      <div className="mt-4 ml-4 pl-4 border-l-4 border-blue-500 bg-blue-50 p-3 rounded">
                        <p className="text-sm font-semibold text-blue-900">Your Reply:</p>
                        <p className="text-sm text-blue-800 mt-1">{review.reply}</p>
                      </div>
                    )}

                    {!review.reply && (
                      <button
                        onClick={() => {
                          const reply = prompt("Enter your reply:")
                          if (reply) {
                            handleAddReply(review.id, reply)
                          }
                        }}
                        className="mt-3 text-sm px-3 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                      >
                        Reply
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
