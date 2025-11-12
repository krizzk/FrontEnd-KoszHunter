import type React from "react"
import OwnerTemplate from "@/components/ownerTemplate"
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
    <OwnerTemplate title="Profile" id="profile" menuList={MenuList}>
      {children}
    </OwnerTemplate>
  )
}

export default ProfileLayout
