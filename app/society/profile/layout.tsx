import type React from "react"
import UserTemplate from "@/components/societyTemplate"
import MenuList from "../menuList"

export const metadata = {
  title: "Profile | KosFinder",
  description: "View and edit your profile",
}

type PropsLayout = {
  children: React.ReactNode
}

const ProfileLayout = ({ children }: PropsLayout) => {
  return (
    <UserTemplate title="Profile" id="profile" menuList={MenuList}>
      {children}
    </UserTemplate>
  )
}

export default ProfileLayout
