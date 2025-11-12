import type { ReactNode } from "react"

interface IPropMenu {
  id: string
  path: string
  label: string
  icon: ReactNode
}

const MenuList: IPropMenu[] = [
  {
    id: `dashboard`,
    path: `/society/dashboard`,
    label: `Dashboard`,
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="black"
        className="size-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
        />
      </svg>
    ),
  },
  {
    id: `kost`,
    path: `/society/kost`,
    label: `Kos Listings`,
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="black"
        className="size-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 21v-8.25M15.75 21H3.75a2.25 2.25 0 0 1-2.25-2.25V5.25a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 5.25v13.5A2.25 2.25 0 0 1 15.75 21ZM10 5.25a.75.75 0 0 0-.75.75v6c0 .414.336.75.75.75h4a.75.75 0 0 0 .75-.75v-6a.75.75 0 0 0-.75-.75H10Z"
        />
      </svg>
    ),
  },
  {
    id: `bookings`,
    path: `/society/bookings`,
    label: `Bookings`,
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="black"
        className="size-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 21v-8.25M15.75 21H3.75a2.25 2.25 0 0 1-2.25-2.25V5.25a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 5.25v13.5A2.25 2.25 0 0 1 15.75 21ZM10 5.25a.75.75 0 0 0-.75.75v6c0 .414.336.75.75.75h4a.75.75 0 0 0 .75-.75v-6a.75.75 0 0 0-.75-.75H10Z"
        />
      </svg>
    ),
  },
]
export default MenuList
