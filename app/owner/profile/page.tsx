"use client"
import { useEffect, useState } from "react"
import type React from "react"
import { useRouter } from "next/navigation"
import { getCookie } from "@/lib/client-cookie"
import { get, put } from "@/lib/api-bridge"
import { BASE_API_URL, BASE_IMAGE_PROFILE } from "@/global"
import { Mail, Phone, MapPin, Edit2, Save, X, User, Upload } from "lucide-react"
import { triggerProfileUpdate } from "@/lib/utils"

interface ProfileData {
  id: number
  uuid: string
  name: string
  email: string
  password: string
  phone: string
  profile_picture: string
  role: string
  createdAt: string
  updatedAt: string
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<ProfileData>>({})
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [forceUpdate, setForceUpdate] = useState(0)
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>("")
  const router = useRouter()

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setIsLoading(true)
      const token = getCookie("token")
      if (!token) {
        router.push("/login")
        return
      }

      const { data } = await get(`${BASE_API_URL}/users/profile`, token)
      if (data?.status && data.data) {
        setProfile(data.data)
        setFormData(data.data)
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
      setMessage("Failed to load profile")
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setProfilePictureFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      const token = getCookie("token")
      const user_id = getCookie("id")
      if (!token || !user_id) {
        setMessage("Authentication required")
        return
      }

      const payload = new FormData()
      payload.append("name", formData.name || "")
      payload.append("email", formData.email || "")
      payload.append("phone", formData.phone || "")
      payload.append("password", formData.password || "")

      if (profilePictureFile) {
        payload.append("profile_picture", profilePictureFile)
      }

      const { status, data } = await put(`${BASE_API_URL}/users/profile/${user_id}`, payload, token)

      if (status && data?.status) {
        const updatedProfile = data.data || profile
        setProfile(updatedProfile as ProfileData)
        setFormData(updatedProfile)
        setIsEditing(false)
        setProfilePictureFile(null)
        setPreviewUrl("")
        setMessage("Profile updated successfully!")
        triggerProfileUpdate()
        setForceUpdate((prev) => prev + 1)
        setTimeout(() => setMessage(""), 3000)
      } else {
        setMessage(data?.message || "Failed to update profile")
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      setMessage("Error updating profile")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <User className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">Failed to load profile</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 md:px-0">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl p-6 md:p-8 mb-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold">My Profile</h1>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-colors font-medium"
            >
              <Edit2 className="h-4 w-4" />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`mb-4 p-4 rounded-lg ${message.includes("success") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}
        >
          {message}
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Profile Header Section */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-400 h-32 relative">
          <div className="absolute -bottom-16 left-6">
            <div className="relative h-32 w-32 rounded-full border-4 border-white overflow-hidden shadow-lg bg-gray-200">
              {previewUrl ? (
                <img
                  src={previewUrl || "/placeholder.svg"}
                  alt="Profile preview"
                  className="w-full h-full object-cover object-center"
                />
              ) : profile.profile_picture ? (
                <img
                  src={`${BASE_IMAGE_PROFILE}${profile.profile_picture}?v=${forceUpdate}`}
                  alt="Profile picture"
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-100">
                  <User className="h-16 w-16 text-blue-600" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="pt-20 px-6 pb-6">
          {isEditing ? (
            <div className="space-y-6">
              {/* Profile Picture Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Profile Picture</label>
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer">
                    <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors border border-blue-200">
                      <Upload className="h-4 w-4" />
                      <span className="text-sm font-medium">Choose Image</span>
                    </div>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                  {profilePictureFile && <p className="text-sm text-gray-600">{profilePictureFile.name}</p>}
                </div>
              </div>

              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                />
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                />
              </div>

              {/* Phone Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password (Optional)</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Leave empty to keep current password"
                  value={formData.password || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-6 border-t border-gray-200">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false)
                    setFormData(profile)
                    setProfilePictureFile(null)
                    setPreviewUrl("")
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Name */}
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-1">{profile.name}</h2>
                <p className="text-sm text-gray-500 capitalize">{profile.role}</p>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Email */}
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <Mail className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-500">Email Address</p>
                    <p className="font-medium text-gray-900">{profile.email}</p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <Phone className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-500">Phone Number</p>
                    <p className="font-medium text-gray-900">{profile.phone || "Not provided"}</p>
                  </div>
                </div>

                {/* Member ID */}
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <MapPin className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-500">Member ID</p>
                    <p className="font-medium text-gray-900 font-mono">{profile.id}</p>
                  </div>
                </div>

                {/* Account Created */}
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <User className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-500">Member Since</p>
                    <p className="font-medium text-gray-900">
                      {new Date(profile.createdAt).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
