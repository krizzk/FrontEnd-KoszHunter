export interface IUser {
  id: number
  uuid: string
  name: string
  email: string
  password: string
  profile_picture: string
  phone_number: number
  role: string
  createdAt: string
  updatedAt: string
}

export interface IKos {
  id: number
  user_id: number
  name: string
  address: string
  price_per_month: number
  gender: string
  createdAt: string
  updatedAt: string
  images: Array<{
    id: number
    kos_id: number
    file: string
    createdAt: string
    updatedAt: string
  }>
  facilities: Array<{
    id: number
    kos_id: number
    facility: string
    createdAt: string
    updatedAt: string
  }>
  reviews: Array<any>
  user: {
    id: number
    name: string
    email: string
    phone: string
  }
}

export interface ICart {
  menuId: number
  name: string
  price: number
  quantity: number
  note: string
  picture: string
}

export interface IOrderList {
  id: number
  uuid: string
  orderId: number
  menuId: number
  quantity: number
  note: string
  menu: {
    id: number
    name: string
    price: number
    picture?: string
  }
}

export interface IOrder {
  id: number
  uuid: string
  name: string
  total_price: number
  payment_method: string
  address: string
  status: string
  createdAt: string
  updatedAt: string
  userId: number
  orderList: IOrderList[]
  User?: {
    id: number
    uuid: string
    name: string
    email: string
    profile_picture: string
    role: string
    phone_number: string
    createdAt: string
    updatedAt: string
  }
}

export interface ITableStatus {
  table_number: string
  status: string
}

export interface IOrderPayload {
  customer: string
  table_number: string
  payment_method: "CASH" | "QRIS"
  status: "NEW" | "PAID" | "DONE"
  orderlists: {
    menuId: number
    quantity: number
    note: string
  }[]
}

export interface FavoriteMenuResponse {
  menuId: number
  count: number
}

export interface FavoriteMenu {
  id: number
  name: string
  price: number
  motorbike_picture: string
  description?: string
  orderCount: number
  brand: string
  Class: string
  tax: string
  kilometer: string
  BPKB: string
  STNK: string
  createdAt: string
  updatedAt: string
}
