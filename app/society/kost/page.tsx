import type { IKos } from "@/app/types"
import { getCookies } from "@/lib/server-cookies"
import { BASE_API_URL, BASE_IMAGE_KOST } from "@/global"
import { get } from "@/lib/api-bridge"
import Image from "next/image"
import Link from "next/link"
import { Building2, MapPin, Users, Star } from "lucide-react"
import { formatPrice, formatGender, calculateAverageStars } from "@/lib/utils"

const getKosListings = async (search: string): Promise<IKos[]> => {
  try {
    const TOKEN = await getCookies("token")
    const url = `${BASE_API_URL}/kos`
    const { data } = await get(url, TOKEN)
    let result: IKos[] = []
    if (data?.status && Array.isArray(data.data)) {
      result = [...data.data]
    }

    if (search) {
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(search.toLowerCase()) ||
          item.address.toLowerCase().includes(search.toLowerCase()),
      )
    }

    return result
  } catch (error) {
    console.log(error)
    return []
  }
}

const KosPage = async ({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) => {
  const search = searchParams.search ? searchParams.search.toString() : ""
  const kosList: IKos[] = await getKosListings(search)

  return (
    <div>
      <div className="p-4 md:p-6">
        {/* Hero Section */}
        <div className="relative bg-gradient-to-r from-teal-500 via-blue-500 to-blue-600 rounded-2xl overflow-hidden mb-8 shadow-xl">
          <div className="absolute inset-0 opacity-10">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1440 320"
              className="absolute bottom-0 left-0 w-full"
              preserveAspectRatio="none"
            >
              <path
                fill="white"
                fillOpacity="1"
                d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,202.7C672,203,768,181,864,186.7C960,192,1056,224,1152,218.7C1248,213,1344,171,1392,149.3L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
              ></path>
            </svg>
          </div>

          <div className="relative z-10 px-6 md:px-8 py-12 md:py-16 flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0 flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Discover Your Perfect Boarding House</h1>
              <p className="text-blue-100 max-w-lg">
                Explore our collection of quality boarding houses. Find the perfect home that matches your needs and
                budget.
              </p>
              <div className="flex items-center mt-4 text-blue-100 flex-wrap gap-4">
                <div className="flex items-center">
                  <Building2 className="h-5 w-5 mr-2" />
                  <span>{kosList.length} Listings</span>
                </div>
                <div className="flex items-center">
                  <Star className="h-5 w-5 mr-2" />
                  <span>Verified Properties</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-xl p-4 md:p-6 shadow-md mb-8">
          <form action="/society/kost" method="GET">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-500">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.3-4.3"></path>
                </svg>
              </div>
              <input
                type="text"
                id="search"
                name="search"
                defaultValue={search}
                className="text-black pl-12 text-sm w-full rounded-lg p-3 bg-white border border-gray-200 focus:border-blue-500 focus:outline-none transition-all duration-300"
                placeholder="Search by name or location..."
              />
              {search && (
                <Link
                  href="/society/kost"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6 6 18"></path>
                    <path d="m6 6 12 12"></path>
                  </svg>
                </Link>
              )}
            </div>
          </form>
        </div>

        {/* Kos Grid */}
        {kosList.length === 0 ? (
          <div className="bg-white rounded-xl p-8 shadow-md text-center">
            <div className="max-w-md mx-auto">
              <div className="bg-blue-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <Building2 className="h-12 w-12 text-blue-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No Boarding Houses Found</h3>
              <p className="text-gray-600">
                {search
                  ? "No boarding houses match your search. Try adjusting your keywords."
                  : "No boarding houses available at the moment. Check back soon!"}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {kosList.map((kos, index) => (
              <Link
                key={`kos-${kos.id}-${index}`}
                href={`/society/kost/${kos.id}`}
                className="group bg-white rounded-xl overflow-hidden border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col h-full"
              >
                {/* Image Container */}
                <div className="relative h-96 bg-gray-200 overflow-hidden">
                  {kos.images && kos.images.length > 0 && kos.images[0].file ? (
                  <img
                    src={`${BASE_IMAGE_KOST}${kos.images[0].file}`}
                    className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700"
                    alt={kos.name || "Boarding house"}
                    loading="lazy"
                  />
                  ) : (
                  <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-100 to-gray-200">
                    <Building2 className="h-16 w-16 text-gray-400" />
                  </div>
                  )}
                  <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <span className="bg-gradient-to-r from-blue-600 to-blue-500 text-white text-xs font-medium px-3 py-1 rounded-full shadow-sm">
                    {formatGender(kos.gender)}
                  </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="mb-2">
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
                      {kos.name}
                    </h3>
                    <p className="text-sm text-gray-600 flex items-start gap-1">
                      <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-gray-400" />
                      <span className="line-clamp-2">{kos.address}</span>
                    </p>
                  </div>

                  {/* Facilities */}
                  {kos.facilities && kos.facilities.length > 0 && (
                    <div className="my-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                      <p className="text-xs text-gray-600 font-medium mb-1">Facilities:</p>
                      <p className="text-xs text-gray-700 line-clamp-2">{kos.facilities[0].facility}</p>
                    </div>
                  )}

                  {/* Owner Info */}
                  {kos.user && (
                    <div className="flex items-center gap-2 py-3 border-t border-gray-100">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <Users className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-gray-900 truncate">{kos.user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{kos.user.phone}</p>
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="mt-auto pt-4 border-t border-gray-100 flex justify-between items-center">
                    <div>
                      <p className="text-xs text-gray-500">Monthly Rate</p>
                      <p className="text-xl font-bold text-blue-600">{formatPrice(kos.price_per_month)}</p>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1 mb-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < Math.floor(calculateAverageStars(kos.reviews || []))
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-gray-500">
                        {kos.reviews && kos.reviews.length > 0
                          ? `${kos.reviews.length} review${kos.reviews.length > 1 ? "s" : ""}`
                          : "No reviews"}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default KosPage
