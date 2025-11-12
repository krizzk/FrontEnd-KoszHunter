"use client"
import { type ReactNode, useState, useEffect } from "react"
import type React from "react"
import Link from "next/link"
import { removeCookie, getCookie } from "@/lib/client-cookie"
import { useRouter, usePathname } from "next/navigation"
import type { IUser } from "@/app/types"
import { Menu, LogOut, User } from "lucide-react"
import { cn } from "@/lib/utils"
import DefaultMenuList from "@/app/society/menuList"
import { motion, AnimatePresence } from "framer-motion"
import { BASE_IMAGE_PROFILE } from "@/global"

type MenuType = {
  id: string
  icon: ReactNode
  path: string
  label: string
}

type UserProp = {
  children: ReactNode
  id: string
  user?: IUser | null
  title: string
  menuList?: MenuType[]
}

const UserTemplate = ({ children, id, title, user, menuList }: UserProp) => {
  const [userName, setUserName] = useState<string>("")
  const [profilePicture, setProfilePicture] = useState<string | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const [forceUpdate, setForceUpdate] = useState<number>(Date.now())

  const menuItems = menuList || DefaultMenuList

  useEffect(() => {
    setForceUpdate(Date.now())
  }, [])

  useEffect(() => {
    const name = getCookie("name")
    const picture = getCookie("profile_picture")

    if (name) {
      setUserName(name)
    }
    if (picture) {
      setProfilePicture(picture)
    }

    const checkIsMobile = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
    }

    checkIsMobile()
    window.addEventListener("resize", checkIsMobile)
    return () => window.removeEventListener("resize", checkIsMobile)
  }, [])

  useEffect(() => {
    const handleProfileUpdate = () => {
      setForceUpdate(Date.now())
    }

    window.addEventListener("profile-updated", handleProfileUpdate)
    return () => {
      window.removeEventListener("profile-updated", handleProfileUpdate)
    }
  }, [])

  const handleLogout = () => {
    removeCookie("token")
    removeCookie("id")
    removeCookie("name")
    removeCookie("role")
    removeCookie("cart")
    removeCookie("phone_number")
    removeCookie("profile_picture")
    router.replace(`/login`)
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-blue-600 to-teal-500 text-white px-4 py-3 shadow-md">
        <div className="flex items-center justify-between">
          <Link href="/society/dashboard" className="flex items-center space-x-2">
            <Building2Icon className="h-8 w-8" />
            <span className="font-bold text-xl hidden sm:inline">KosFinder</span>
          </Link>

          <div className="flex items-center">
            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-1 mr-6">
              {menuItems.map((menu, index) => (
                <Link
                  key={`desktop-menu-${index}`}
                  href={menu.path}
                  className={cn(
                    "text-white hover:text-blue-100 transition-colors py-2 px-3 rounded-md text-sm font-medium",
                    pathname.includes(menu.id) ? "bg-white/20" : "",
                  )}
                >
                  <span>{menu.label}</span>
                </Link>
              ))}
            </div>

            {/* Profile and Logout */}
            <div className="flex items-center gap-2 md:gap-4">
              <Link
                href="/society/profile"
                className="hidden sm:flex items-center gap-2 px-3 py-2 text-white hover:bg-white/20 rounded-md transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border-2 border-white">
                  {profilePicture ? (
                    <img
                      src={`${BASE_IMAGE_PROFILE}${profilePicture}`}
                      alt="Profile"
                      className="w-full h-full object-cover rounded-full"
                      onError={() => setProfilePicture(null)}
                    />
                  ) : (
                    <User className="h-5 w-5 text-white" />
                  )}
                </div>
                <span className="text-sm">{userName || "Profile"}</span>
              </Link>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 text-white hover:bg-white/20 rounded-md transition-colors text-sm"
              >
                <LogOut className="h-5 w-5" />
                <span className="hidden md:inline">Logout</span>
              </motion.button>

              {/* Mobile Menu Button */}
              <button className="md:hidden p-2 rounded-md hover:bg-white/20 transition-colors" onClick={toggleMenu}>
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden mt-4 pb-2 border-t border-white/20"
            >
              <div className="pt-2 space-y-1">
                {menuItems.map((menu, index) => (
                  <Link
                    key={`mobile-menu-${index}`}
                    href={menu.path}
                    className={cn(
                      "flex items-center space-x-3 px-4 py-2 rounded-lg transition-all duration-200",
                      pathname.includes(menu.id) ? "bg-white/20 text-white" : "text-blue-100 hover:bg-white/20",
                    )}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span className="text-xl">{menu.icon}</span>
                    <span>{menu.label}</span>
                  </Link>
                ))}
                <Link
                  href="/society/profile"
                  className="flex items-center space-x-3 px-4 py-2 rounded-lg text-blue-100 hover:bg-white/20 transition-all md:hidden"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <User className="h-5 w-5" />
                  <span>My Profile</span>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="bg-gray-50">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

function Building2Icon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 21v-8.25M15.75 21H3.75a2.25 2.25 0 0 1-2.25-2.25V5.25a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 5.25v13.5A2.25 2.25 0 0 1 15.75 21ZM10 5.25a.75.75 0 0 0-.75.75v6c0 .414.336.75.75.75h4a.75.75 0 0 0 .75-.75v-6a.75.75 0 0 0-.75-.75H10Z"
      />
    </svg>
  )
}

export default UserTemplate
