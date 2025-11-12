"use client"
import { BASE_API_URL } from "@/global"
import { storeCookie } from "@/lib/client-cookie"
import axios from "axios"
import { useRouter } from "next/navigation"
import { type FormEvent, useState, type ChangeEvent } from "react"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

const LoginPage = () => {
  // Form states
  const [email, setEmail] = useState<string>("")
  const [password, setPassword] = useState<string>("")
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)

  // Sign up form states
  const [name, setName] = useState<string>("")
  const [signupEmail, setSignupEmail] = useState<string>("")
  const [signupPassword, setSignupPassword] = useState<string>("")
  const [showSignupPassword, setShowSignupPassword] = useState<boolean>(false)
  const [phoneNumber, setPhoneNumber] = useState<string>("")
  const [isSignupLoading, setIsSignupLoading] = useState<boolean>(false)

  // Add a new state to track the current form mode
  const [isLoginForm, setIsLoginForm] = useState<boolean>(true)

  const router = useRouter()

  const handleSubmit = async (e: FormEvent) => {
    try {
      e.preventDefault()
      setIsLoading(true)

      const url = `${BASE_API_URL}/users/login`
      const payload = JSON.stringify({ email: email, password })
      const { data } = await axios.post(url, payload, {
        headers: { "Content-Type": "application/json" },
      })

      if (data.status === true) {
        toast(data.message, {
          hideProgressBar: true,
          containerId: `toastLogin`,
          type: "success",
          autoClose: 2000,
        })

        storeCookie("token", data.token)
        storeCookie("id", data.data.id)
        storeCookie("name", data.data.name)
        storeCookie("role", data.data.role)
        storeCookie("profile_picture", data.data.profile_picture)
        storeCookie("phone", data.data.phone)

        const role = data.data.role
        if (role === `OWNER`) setTimeout(() => router.replace(`/owner/dashboard`), 1000)
        else if (role === `SOCIETY`) setTimeout(() => router.replace(`/society/dashboard`), 1000)
        else if (role === `ADMIN`) setTimeout(() => router.replace(`/admin/dashboard`), 1000)
      } else {
        toast(data.message, {
          hideProgressBar: true,
          containerId: `toastLogin`,
          type: "warning",
        })
      }
    } catch (error: any) {
      console.log(error)
      const errorMessage = error.response?.status === 401 
        ? "Invalid email or password"
        : "Something went wrong"
      
      toast(errorMessage, {
        hideProgressBar: true,
        containerId: `toastLogin`,
        type: "error",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignup = async (e: FormEvent) => {
    try {
      e.preventDefault()
      setIsSignupLoading(true)

      const url = `${BASE_API_URL}/users/registerOwner`
      const payload = JSON.stringify({
        name,
        email: signupEmail,
        password: signupPassword,
        role: "OWNER",
        phone: phoneNumber,
      })

      const { data } = await axios.post(url, payload, {
        headers: { "Content-Type": "application/json" },
      })

      if (data.status === true) {
        toast(data.message || "Registration successful!", {
          hideProgressBar: true,
          containerId: `toastLogin`,
          type: "success",
          autoClose: 2000,
        })

        setIsLoginForm(true)
        setEmail(signupEmail)
      } else {
        toast(data.message || "Registration failed", {
          hideProgressBar: true,
          containerId: `toastLogin`,
          type: "warning",
        })
      }
    } catch (error) {
      console.log(error)
      toast(`Registration failed. Please try again.`, {
        hideProgressBar: true,
        containerId: `toastLogin`,
        type: "error",
      })
    } finally {
      setIsSignupLoading(false)
    }
  }

  const handlePhoneNumberChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value === "" || /^[0-9]+$/.test(value)) {
      setPhoneNumber(value)
    }
  }

  return (
    <div className="w-screen h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${isLoginForm ? "opacity-100" : "opacity-0"}`}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100"></div>
          <div
            className="absolute top-10 sm:top-20 left-5 sm:left-10 w-16 sm:w-24 h-16 sm:h-24 bg-emerald-200/20 rounded-full animate-pulse"
            style={{ animationDuration: "3s" }}
          ></div>
          <div
            className="absolute bottom-10 sm:bottom-20 right-10 sm:right-20 w-20 sm:w-32 h-20 sm:h-32 bg-teal-200/20 rounded-full animate-pulse"
            style={{ animationDuration: "4s", animationDelay: "1s" }}
          ></div>
        </div>

        <div
          className={`absolute inset-0 transition-opacity duration-700 ${isLoginForm ? "opacity-0" : "opacity-100"}`}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-gray-100 to-stone-100"></div>
          <div
            className="absolute top-10 sm:top-20 right-5 sm:right-10 w-20 sm:w-28 h-20 sm:h-28 bg-slate-300/20 rounded-full animate-pulse"
            style={{ animationDuration: "3s" }}
          ></div>
          <div
            className="absolute bottom-10 sm:bottom-20 left-10 sm:left-20 w-16 sm:w-24 h-16 sm:h-24 bg-gray-300/20 rounded-full animate-pulse"
            style={{ animationDuration: "4s", animationDelay: "1s" }}
          ></div>
        </div>

        <div className="absolute bottom-0 left-0 w-full h-10 sm:h-20 bg-gradient-to-t from-emerald-900/5 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-8 sm:w-16 h-8 sm:h-16 bg-emerald-800/10 rounded-t-lg"></div>
        <div className="absolute bottom-0 right-0 w-10 sm:w-20 h-10 sm:h-20 bg-teal-700/10 rounded-t-lg"></div>
      </div>

      <ToastContainer containerId={`toastLogin`} />

      <div className="relative w-full h-full flex">
        {/* Left side - Branding */}
        <div
          className={`hidden xl:block xl:w-1/2 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 text-white relative overflow-hidden transition-opacity duration-1000 ease-in-out ${
            isLoginForm ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex flex-col justify-between p-8 xl:p-12 h-full">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-10 left-10 w-6 h-6 border border-white rounded-full"></div>
              <div className="absolute bottom-20 right-20 w-8 h-8 bg-white/20 rounded-full"></div>
            </div>

            <div className="relative z-10">
              <div className="flex items-center mb-6 xl:mb-8">
                <div className="w-10 xl:w-12 h-10 xl:h-12 bg-white/20 rounded-xl flex items-center justify-center mr-3 xl:mr-4 backdrop-blur-sm">
                  <svg className="w-6 xl:w-7 h-6 xl:h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl xl:text-2xl font-bold">KoSzFinder</h1>
                  <p className="text-emerald-100 text-xs xl:text-sm">Find Your Perfect Home</p>
                </div>
                 <div className="ml-96">
                  <h1 className="text-xl xl:text-2xl font-bold">OWNER</h1>
                  <p className="ml-6 font-medium text-emerald-100 text-xs xl:text-sm">Login</p>
                </div>
              </div>

              <div className="space-y-4 xl:space-y-6">
                <div>
                  <h2 className="text-2xl xl:text-3xl font-bold mb-3 xl:mb-4 leading-tight">
                    Temukan Kost Impian Anda dengan Mudah
                  </h2>
                  <p className="text-emerald-100 text-base xl:text-lg leading-relaxed">
                    Platform terpercaya untuk mencari dan mengelola kost dengan fitur lengkap dan pengalaman terbaik.
                  </p>
                </div>

                <div className="space-y-3 xl:space-y-4">
                  {["Ribuan pilihan kost berkualitas", "Sistem booking yang aman", "Dukungan 24/7 untuk pengguna"].map(
                    (text, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className="w-7 xl:w-8 h-7 xl:h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                          <svg className="w-3 xl:w-4 h-3 xl:h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <span className="text-emerald-100 text-sm xl:text-base">{text}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>

            <div className="relative z-10">
              <p className="text-emerald-200 text-xs xl:text-sm">
                &copy; {new Date().getFullYear()} KoSzFinder. Semua hak dilindungi.
              </p>
            </div>
          </div>
        </div>

        {/* Form container - CONSISTENT SIZING WITH SCROLL */}
        <div
          className={`absolute top-0 right-0 w-full xl:w-1/2 h-full flex items-center justify-center p-4 sm:p-6 lg:p-8 xl:p-12 transition-transform duration-1000 ease-in-out z-20 ${
            isLoginForm ? "translate-x-0" : "xl:-translate-x-full"
          }`}
        >
          {/* Mobile header */}
          <div className="xl:hidden absolute top-4 sm:top-6 left-4 sm:left-6 right-4 sm:right-6 text-center z-10">
            <div className="flex items-center justify-center mb-4 sm:mb-6">
              <div className="w-10 sm:w-12 h-10 sm:h-12 bg-emerald-600 rounded-xl flex items-center justify-center mr-3">
                <svg className="w-6 sm:w-7 h-6 sm:h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800">KoSzFinder</h1>
                <p className="text-emerald-600 text-xs sm:text-sm">Find Your Perfect Home</p>
              </div>
            </div>
          </div>

          {/* Form container - FIXED HEIGHT */}
          <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-md mt-16 sm:mt-20 xl:mt-0">
            <div
              className="bg-white rounded-2xl shadow-2xl border border-gray-100 relative"
              style={{ height: "600px" }}
            >
              {/* Decorative elements */}
              <div
                className={`absolute top-0 right-0 w-16 sm:w-20 h-16 sm:h-20 rounded-full -translate-y-8 sm:-translate-y-10 translate-x-8 sm:translate-x-10 transition-colors duration-700 ${
                  isLoginForm
                    ? "bg-gradient-to-bl from-emerald-100 to-transparent"
                    : "bg-gradient-to-bl from-slate-100 to-transparent"
                }`}
              ></div>
              <div
                className={`absolute bottom-0 left-0 w-12 sm:w-16 h-12 sm:h-16 rounded-full translate-y-6 sm:translate-y-8 -translate-x-6 sm:-translate-x-8 transition-colors duration-700 ${
                  isLoginForm
                    ? "bg-gradient-to-tr from-teal-100 to-transparent"
                    : "bg-gradient-to-tr from-gray-100 to-transparent"
                }`}
              ></div>

              <div className="relative z-10 h-full flex flex-col p-4 sm:p-6 lg:p-8">
                {/* Form switcher */}
                <div className=" text-center">
                  <h1 className="text-xl xl:text-lg font-bold text-gray-800">THE OWNER</h1>
                  {/* <p className="ml-1 font-medium text-emerald-100 text-xs xl:text-sm">Registrastion</p> */}
                </div>
                <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
                  <button
                    type="button"
                    onClick={() => setIsLoginForm(true)}
                    className={`flex-1 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-medium transition-all duration-300 ${
                      isLoginForm ? "bg-white text-emerald-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Masuk
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsLoginForm(false)}
                    className={`flex-1 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-medium transition-all duration-300 ${
                      !isLoginForm ? "bg-white text-emerald-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Daftar
                  </button>
                </div>

                {/* Form content container with flex-1 to take remaining space */}
                <div className="flex-1 overflow-hidden">
                  {/* LOGIN FORM - CENTERED */}
                  {isLoginForm && (
                    <div className="h-full flex flex-col justify-start">
                      <div className="text-center mb-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Selamat Datang Kembali!</h2>
                        <p className="text-gray-600 text-sm sm:text-base">
                          Masuk ke akun Anda untuk melanjutkan pencarian kost
                        </p>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                            Email
                          </label>
                          <div className="relative">
                            <input
                              type="email"
                              id="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="Masukkan email Anda"
                              className="text-black w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors pl-12"
                              required
                            />
                            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                              <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                                <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                              </svg>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                            Password
                          </label>
                          <div className="relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              id="password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Masukkan password Anda"
                              className="text-black w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors pl-12 pr-12"
                              required
                            />
                            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                              <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                <path
                                  fillRule="evenodd"
                                  d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                              {showPassword ? (
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M3.53 2.47a.75.75 0 0 0-1.06 1.06l18 18a.75.75 0 1 0 1.06-1.06l-18-18ZM22.676 12.553a11.249 11.249 0 0 1-2.631 4.31l-3.099-3.099a5.25 5.25 0 0 0-6.71-6.71L7.759 4.577a11.217 11.217 0 0 1 4.242-.827c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113Z" />
                                  <path d="M15.75 12c0 .18-.013.357-.037.53l-4.244-4.243A3.75 3.75 0 0 1 15.75 12ZM12.53 15.713l-4.243-4.244a3.75 3.75 0 0 0 4.244 4.243Z" />
                                  <path d="M6.75 12c0-.619.107-1.213.304-1.764l-3.1-3.1a11.25 11.25 0 0 0-2.63 4.31c-.12.362-.12.752 0 1.114 1.489 4.467 5.704 7.69 10.675 7.69 1.5 0 2.933-.294 4.242-.827l-2.477-2.477A5.25 5.25 0 0 1 6.75 12Z" />
                                </svg>
                              ) : (
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
                                  <path
                                    fillRule="evenodd"
                                    d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 0 1 0-1.113ZM17.25 12a5.25 5.25 0 1 1-10.5 0 5.25 5.25 0 0 1 10.5 0Z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            className="text-sm text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
                          >
                            Lupa password?
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={isLoading}
                          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 px-4 rounded-xl font-medium hover:from-emerald-700 hover:to-teal-700 focus:ring-4 focus:ring-emerald-200 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isLoading ? (
                            <div className="flex items-center justify-center">
                              <svg
                                className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                ></circle>
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                ></path>
                              </svg>
                              Memproses...
                            </div>
                          ) : (
                            "Masuk"
                          )}
                        </button>
                      </form>
                    </div>
                  )}

                  {/* SIGNUP FORM - SCROLLABLE */}
                  {!isLoginForm && (
                    <div
                      className="h-full overflow-y-auto pr-2"
                      style={{
                      scrollbarWidth: "none",
                      msOverflowStyle: "none",
                      }}
                    >
                      <style jsx>{`
                      div::-webkit-scrollbar {
                        display: none;
                      }
                      `}</style>
                      <div className="pb-4">
                        <div className="text-center mb-6">
                          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Bergabung dengan Kami!</h2>
                          <p className="text-gray-600 text-sm sm:text-base">
                            Buat akun baru untuk mulai mencari kost impian Anda
                          </p>
                        </div>

                        <form onSubmit={handleSignup} className="space-y-4">
                          <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                              Nama Lengkap
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Masukkan nama lengkap Anda"
                                className="text-black w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors pl-12"
                                required
                              />
                              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                                <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                  <path
                                    fillRule="evenodd"
                                    d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </div>
                            </div>
                          </div>

                          <div>
                            <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700 mb-2">
                              Email
                            </label>
                            <div className="relative">
                              <input
                                type="email"
                                id="signup-email"
                                value={signupEmail}
                                onChange={(e) => setSignupEmail(e.target.value)}
                                placeholder="Masukkan email Anda"
                                className="text-black w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors pl-12"
                                required
                              />
                              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                                <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                                  <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          <div>
                            <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700 mb-2">
                              Password
                            </label>
                            <div className="relative">
                              <input
                                type={showSignupPassword ? "text" : "password"}
                                id="signup-password"
                                value={signupPassword}
                                onChange={(e) => setSignupPassword(e.target.value)}
                                placeholder="Buat password yang kuat"
                                className="text-black w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors pl-12 pr-12"
                                required
                              />
                              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                                <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                  <path
                                    fillRule="evenodd"
                                    d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </div>
                              <button
                                type="button"
                                onClick={() => setShowSignupPassword(!showSignupPassword)}
                                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                              >
                                {showSignupPassword ? (
                                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M3.53 2.47a.75.75 0 0 0-1.06 1.06l18 18a.75.75 0 1 0 1.06-1.06l-18-18ZM22.676 12.553a11.249 11.249 0 0 1-2.631 4.31l-3.099-3.099a5.25 5.25 0 0 0-6.71-6.71L7.759 4.577a11.217 11.217 0 0 1 4.242-.827c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113Z" />
                                    <path d="M15.75 12c0 .18-.013.357-.037.53l-4.244-4.243A3.75 3.75 0 0 1 15.75 12ZM12.53 15.713l-4.243-4.244a3.75 3.75 0 0 0 4.244 4.243Z" />
                                    <path d="M6.75 12c0-.619.107-1.213.304-1.764l-3.1-3.1a11.25 11.25 0 0 0-2.63 4.31c-.12.362-.12.752 0 1.114 1.489 4.467 5.704 7.69 10.675 7.69 1.5 0 2.933-.294 4.242-.827l-2.477-2.477A5.25 5.25 0 0 1 6.75 12Z" />
                                  </svg>
                                ) : (
                                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
                                    <path
                                      fillRule="evenodd"
                                      d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 0 1 0-1.113ZM17.25 12a5.25 5.25 0 1 1-10.5 0 5.25 5.25 0 0 1 10.5 0Z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                )}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                              Nomor Telepon
                            </label>
                            <div className="relative">
                              <input
                                type="tel"
                                id="phone"
                                value={phoneNumber}
                                onChange={handlePhoneNumberChange}
                                placeholder="Masukkan nomor telepon Anda"
                                pattern="[0-9]*"
                                inputMode="numeric"
                                className="text-black w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors pl-12"
                                required
                              />
                              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                                <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                  <path
                                    fillRule="evenodd"
                                    d="M1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 0 1-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 0 0 6.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 0 1 1.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 0 1-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5Z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </div>
                            </div>
                          </div>

                          

                          <button
                            type="submit"
                            disabled={isSignupLoading}
                            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 px-4 rounded-xl font-medium hover:from-emerald-700 hover:to-teal-700 focus:ring-4 focus:ring-emerald-200 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isSignupLoading ? (
                              <div className="flex items-center justify-center">
                                <svg
                                  className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                >
                                  <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                  ></circle>
                                  <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                  ></path>
                                </svg>
                                Memproses...
                              </div>
                            ) : (
                              "Daftar Sekarang"
                            )}
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Branding (signup) */}
        <div
          className={`hidden xl:block xl:w-1/2 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 text-white relative overflow-hidden transition-opacity duration-1000 ease-in-out ${
            !isLoginForm ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex flex-col justify-between p-8 xl:p-12 h-full">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-10 left-10 w-6 h-6 border border-white rounded-full"></div>
              <div className="absolute bottom-20 right-20 w-8 h-8 bg-white/20 rounded-full"></div>
            </div>

            <div className="relative z-10">
              <div className="flex items-center mb-6 xl:mb-8">
                <div className="w-10 xl:w-12 h-10 xl:h-12 bg-white/20 rounded-xl flex items-center justify-center mr-3 xl:mr-4 backdrop-blur-sm">
                  <svg className="w-6 xl:w-7 h-6 xl:h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl xl:text-2xl font-bold">KoSzFinder</h1>
                  <p className="text-emerald-100 text-xs xl:text-sm">Find Your Perfect Home</p>
                </div>
              </div>

              <div className="space-y-4 xl:space-y-6">
                <div>
                  <h2 className="text-2xl xl:text-3xl font-bold mb-3 xl:mb-4 leading-tight">
                    Temukan Kost Impian Anda dengan Mudah
                  </h2>
                  <p className="text-emerald-100 text-base xl:text-lg leading-relaxed">
                    Platform terpercaya untuk mencari dan mengelola kost dengan fitur lengkap dan pengalaman terbaik.
                  </p>
                </div>

                <div className="space-y-3 xl:space-y-4">
                  {["Ribuan pilihan kost berkualitas", "Sistem booking yang aman", "Dukungan 24/7 untuk pengguna"].map(
                    (text, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className="w-7 xl:w-8 h-7 xl:h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                          <svg className="w-3 xl:w-4 h-3 xl:h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <span className="text-emerald-100 text-sm xl:text-base">{text}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>

            <div className="relative z-10">
              <p className="text-emerald-200 text-xs xl:text-sm">
                &copy; {new Date().getFullYear()} KoSzFinder. Semua hak dilindungi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage

// "use client"
// import { BASE_API_URL } from "@/global"
// import { storeCookie } from "@/lib/client-cookie"
// import axios from "axios"
// import { useRouter } from "next/navigation"
// import { type FormEvent, useState, type ChangeEvent, Suspense } from "react"
// import { ToastContainer, toast } from "react-toastify"
// import "react-toastify/dist/ReactToastify.css"
// import dynamic from "next/dynamic"

// // Dynamically import the 3D component to avoid SSR issues
// const House3D = dynamic(() => import("@/components/3d/House3D"), {
//   ssr: false,
//   loading: () => (
//     <div className="flex items-center justify-center h-full bg-gradient-to-b from-sky-300 to-sky-500">
//       <div className="text-center">
//         <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-emerald-600 mx-auto mb-4"></div>
//         <p className="text-lg text-white font-medium">Loading Beautiful House...</p>
//       </div>
//     </div>
//   ),
// })

// const LoginPage = () => {
//   // Form states
//   const [email, setEmail] = useState<string>("")
//   const [password, setPassword] = useState<string>("")
//   const [showPassword, setShowPassword] = useState<boolean>(false)
//   const [isLoading, setIsLoading] = useState<boolean>(false)

//   // Sign up form states
//   const [name, setName] = useState<string>("")
//   const [signupEmail, setSignupEmail] = useState<string>("")
//   const [signupPassword, setSignupPassword] = useState<string>("")
//   const [showSignupPassword, setShowSignupPassword] = useState<boolean>(false)
//   const [phoneNumber, setPhoneNumber] = useState<string>("")
//   const [isSignupLoading, setIsSignupLoading] = useState<boolean>(false)

//   // Animation states
//   const [isLoginForm, setIsLoginForm] = useState<boolean>(true)
//   const [isEntering, setIsEntering] = useState<boolean>(false)
//   const [showWhiteLight, setShowWhiteLight] = useState<boolean>(false)

//   const router = useRouter()

//   const handleSubmit = async (e: FormEvent) => {
//     try {
//       e.preventDefault()
//       setIsLoading(true)

//       const url = `${BASE_API_URL}/users/login`
//       const payload = JSON.stringify({ email: email, password })
//       const { data } = await axios.post(url, payload, {
//         headers: { "Content-Type": "application/json" },
//       })

//       if (data.status === true) {
//         toast(data.message, {
//           hideProgressBar: true,
//           containerId: `toastLogin`,
//           type: "success",
//           autoClose: 2000,
//         })

//         storeCookie("token", data.token)
//         storeCookie("id", data.data.id)
//         storeCookie("name", data.data.name)
//         storeCookie("role", data.data.role)
//         storeCookie("profile_picture", data.data.profile_picture)
//         storeCookie("phone_number", data.data.phone_number)

//         // Start the 3D entrance animation
//         setIsEntering(true)
//       } else {
//         toast(data.message, {
//           hideProgressBar: true,
//           containerId: `toastLogin`,
//           type: "warning",
//         })
//       }
//     } catch (error) {
//       console.log(error)
//       toast(`Something wrong`, {
//         hideProgressBar: true,
//         containerId: `toastLogin`,
//         type: "error",
//       })
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   const handleSignup = async (e: FormEvent) => {
//     try {
//       e.preventDefault()
//       setIsSignupLoading(true)

//       const url = `${BASE_API_URL}/users/create`
//       const payload = JSON.stringify({
//         name,
//         email: signupEmail,
//         password: signupPassword,
//         role: "SOCIETY",
//         phone_number: phoneNumber,
//       })

//       const { data } = await axios.post(url, payload, {
//         headers: { "Content-Type": "application/json" },
//       })

//       if (data.status === true) {
//         toast(data.message || "Registration successful!", {
//           hideProgressBar: true,
//           containerId: `toastLogin`,
//           type: "success",
//           autoClose: 2000,
//         })

//         setIsLoginForm(true)
//         setEmail(signupEmail)
//       } else {
//         toast(data.message || "Registration failed", {
//           hideProgressBar: true,
//           containerId: `toastLogin`,
//           type: "warning",
//         })
//       }
//     } catch (error) {
//       console.log(error)
//       toast(`Registration failed. Please try again.`, {
//         hideProgressBar: true,
//         containerId: `toastLogin`,
//         type: "error",
//       })
//     } finally {
//       setIsSignupLoading(false)
//     }
//   }

//   const handlePhoneNumberChange = (e: ChangeEvent<HTMLInputElement>) => {
//     const value = e.target.value
//     if (value === "" || /^[0-9]+$/.test(value)) {
//       setPhoneNumber(value)
//     }
//   }

//   const handleAnimationComplete = () => {
//     setShowWhiteLight(true)

//     // Navigate to dashboard after white light
//     setTimeout(() => {
//       const role = typeof window !== "undefined" ? window.localStorage.getItem("role") : null
//       if (role === `OWNER`) router.replace(`/owner/dashboard`)
//       else if (role === `SOCIETY`) router.replace(`/user/dashboard`)
//     }, 1500)
//   }

//   return (
//     <div className="w-screen h-screen relative overflow-hidden bg-gradient-to-b from-sky-300 via-sky-400 to-sky-500">
//       <ToastContainer containerId={`toastLogin`} />

//       {/* White Light Overlay for Final Transition */}
//       <div
//         className={`fixed inset-0 bg-white z-50 transition-opacity duration-1500 ${
//           showWhiteLight ? "opacity-100" : "opacity-0 pointer-events-none"
//         }`}
//       >
//         <div className="flex items-center justify-center h-full">
//           <div className="text-center">
//             <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-emerald-600 mx-auto mb-6"></div>
//             <h2 className="text-3xl font-bold text-emerald-600 mb-2">🏠 Selamat Datang!</h2>
//             <p className="text-xl text-gray-600">Memasuki KoSzFinder...</p>
//             <div className="mt-4 flex justify-center space-x-2">
//               <div className="w-3 h-3 bg-emerald-600 rounded-full animate-bounce"></div>
//               <div
//                 className="w-3 h-3 bg-emerald-600 rounded-full animate-bounce"
//                 style={{ animationDelay: "0.1s" }}
//               ></div>
//               <div
//                 className="w-3 h-3 bg-emerald-600 rounded-full animate-bounce"
//                 style={{ animationDelay: "0.2s" }}
//               ></div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* 3D Scene with Form attached to door */}
//       <div className="absolute inset-0">
//         <Suspense
//           fallback={
//             <div className="flex items-center justify-center h-full bg-gradient-to-b from-sky-300 to-sky-500">
//               <div className="text-center">
//                 <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-emerald-600 mx-auto mb-4"></div>
//                 <p className="text-lg text-white font-medium">🏗️ Building Beautiful House...</p>
//               </div>
//             </div>
//           }
//         >
//           <House3D isEntering={isEntering} onAnimationComplete={handleAnimationComplete}>
//             {/* Perfect Door-Sized Login Form */}
//             <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-2xl p-4 w-full h-full border border-white/50 flex flex-col">
//               {/* Beautiful Brand Header */}
//               <div className="text-center mb-4">
//                 <div className="flex items-center justify-center mb-3">
//                   <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center mr-3 shadow-lg">
//                     <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
//                       <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
//                     </svg>
//                   </div>
//                   <div>
//                     <h1 className="text-xl font-bold text-gray-800">KoSzFinder</h1>
//                     <p className="text-emerald-600 text-sm">🏠 Perfect Home</p>
//                   </div>
//                 </div>

//                 {/* Interaction Hint */}
//                 <div className="bg-emerald-50 rounded-lg p-2 mb-3 border border-emerald-200">
//                   <p className="text-emerald-700 text-xs">🖱️ Drag to rotate the house</p>
//                 </div>
//               </div>

//               {/* Form switcher */}
//               <div className="flex bg-gray-100 rounded-xl p-1 mb-4">
//                 <button
//                   type="button"
//                   onClick={() => setIsLoginForm(true)}
//                   className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-300 ${
//                     isLoginForm ? "bg-white text-emerald-600 shadow-sm" : "text-gray-500"
//                   }`}
//                 >
//                   🚪 Masuk
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setIsLoginForm(false)}
//                   className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-300 ${
//                     !isLoginForm ? "bg-white text-emerald-600 shadow-sm" : "text-gray-500"
//                   }`}
//                 >
//                   🏠 Daftar
//                 </button>
//               </div>

//               {/* Form content */}
//               <div className="flex-1 overflow-y-auto">
//                 {/* LOGIN FORM */}
//                 {isLoginForm && (
//                   <div className="space-y-3">
//                     <div className="text-center mb-4">
//                       <h2 className="text-lg font-bold text-gray-800">🔑 Buka Pintu!</h2>
//                       <p className="text-gray-600 text-sm">Masuk ke rumah impian</p>
//                     </div>

//                     <form onSubmit={handleSubmit} className="space-y-3">
//                       <div>
//                         <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
//                           📧 Email
//                         </label>
//                         <input
//                           type="email"
//                           id="email"
//                           value={email}
//                           onChange={(e) => setEmail(e.target.value)}
//                           placeholder="Email Anda"
//                           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors bg-white text-sm"
//                           required
//                         />
//                       </div>

//                       <div>
//                         <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
//                           🔒 Password
//                         </label>
//                         <input
//                           type={showPassword ? "text" : "password"}
//                           id="password"
//                           value={password}
//                           onChange={(e) => setPassword(e.target.value)}
//                           placeholder="Password Anda"
//                           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors bg-white text-sm"
//                           required
//                         />
//                       </div>

//                       <button
//                         type="submit"
//                         disabled={isLoading}
//                         className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 px-4 rounded-xl font-medium hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-sm"
//                       >
//                         {isLoading ? (
//                           <div className="flex items-center justify-center">
//                             <svg
//                               className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
//                               xmlns="http://www.w3.org/2000/svg"
//                               fill="none"
//                               viewBox="0 0 24 24"
//                             >
//                               <circle
//                                 className="opacity-25"
//                                 cx="12"
//                                 cy="12"
//                                 r="10"
//                                 stroke="currentColor"
//                                 strokeWidth="4"
//                               ></circle>
//                               <path
//                                 className="opacity-75"
//                                 fill="currentColor"
//                                 d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                               ></path>
//                             </svg>
//                             Membuka Pintu...
//                           </div>
//                         ) : (
//                           "🚪 Buka Pintu & Masuk"
//                         )}
//                       </button>
//                     </form>
//                   </div>
//                 )}

//                 {/* SIGNUP FORM */}
//                 {!isLoginForm && (
//                   <div className="space-y-3">
//                     <div className="text-center mb-4">
//                       <h2 className="text-lg font-bold text-gray-800">🏗️ Bangun Rumah!</h2>
//                       <p className="text-gray-600 text-sm">Daftar sekarang</p>
//                     </div>

//                     <form onSubmit={handleSignup} className="space-y-3">
//                       <div>
//                         <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
//                           👤 Nama
//                         </label>
//                         <input
//                           type="text"
//                           id="name"
//                           value={name}
//                           onChange={(e) => setName(e.target.value)}
//                           placeholder="Nama lengkap"
//                           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors bg-white text-sm"
//                           required
//                         />
//                       </div>

//                       <div>
//                         <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700 mb-1">
//                           📧 Email
//                         </label>
//                         <input
//                           type="email"
//                           id="signup-email"
//                           value={signupEmail}
//                           onChange={(e) => setSignupEmail(e.target.value)}
//                           placeholder="Email"
//                           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors bg-white text-sm"
//                           required
//                         />
//                       </div>

//                       <div>
//                         <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700 mb-1">
//                           🔒 Password
//                         </label>
//                         <input
//                           type={showSignupPassword ? "text" : "password"}
//                           id="signup-password"
//                           value={signupPassword}
//                           onChange={(e) => setSignupPassword(e.target.value)}
//                           placeholder="Password"
//                           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors bg-white text-sm"
//                           required
//                         />
//                       </div>

//                       <div>
//                         <label htmlFor="phone-number" className="block text-sm font-medium text-gray-700 mb-1">
//                           📱 Telepon
//                         </label>
//                         <input
//                           type="tel"
//                           id="phone-number"
//                           value={phoneNumber}
//                           onChange={handlePhoneNumberChange}
//                           placeholder="Nomor telepon"
//                           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors bg-white text-sm"
//                           required
//                         />
//                       </div>

//                       <button
//                         type="submit"
//                         disabled={isSignupLoading}
//                         className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 px-4 rounded-xl font-medium hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-sm"
//                       >
//                         {isSignupLoading ? (
//                           <div className="flex items-center justify-center">
//                             <svg
//                               className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
//                               xmlns="http://www.w3.org/2000/svg"
//                               fill="none"
//                               viewBox="0 0 24 24"
//                             >
//                               <circle
//                                 className="opacity-25"
//                                 cx="12"
//                                 cy="12"
//                                 r="10"
//                                 stroke="currentColor"
//                                 strokeWidth="4"
//                               ></circle>
//                               <path
//                                 className="opacity-75"
//                                 fill="currentColor"
//                                 d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                               ></path>
//                             </svg>
//                             Membangun...
//                           </div>
//                         ) : (
//                           "🏠 Bangun Rumah Baru"
//                         )}
//                       </button>
//                     </form>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </House3D>
//         </Suspense>
//       </div>
//     </div>
//   )
// }

// export default LoginPage
