import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Login Owner | KoSzFinder",
  description: "Platform Pencarian Kost Terpercaya",
}

type PropsLayout = {
  children: React.ReactNode
}

const LoginLayout = ({ children }: PropsLayout) => {
  return <div>{children}</div>
}

export default LoginLayout
