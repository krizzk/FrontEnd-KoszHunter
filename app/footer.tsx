import Image from "next/image"
import Link from "next/link"
import { Facebook, Instagram, Twitter, Linkedin, MapPin, Phone, Mail } from "lucide-react"

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-blue-900 to-blue-800 text-white mt-12 py-12 px-6 footer">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo and Social Media */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <Image
                src="/image/Logo_Horizon.png"
                alt="HORIZON Logo"
                width={50}
                height={50}
                className="bg-white rounded-full p-1"
              />
              <h2 className="text-3xl font-bold tracking-wider">HORIZON</h2>
            </div>

            <p className="text-blue-200 max-w-xs">
              Your premier destination for quality motorcycles and exceptional service.
            </p>

            <div className="pt-2">
              <h3 className="text-lg font-semibold mb-3">Connect With Us</h3>
              <div className="flex space-x-4">
                <Link href="#" className="bg-blue-700 hover:bg-blue-600 p-2 rounded-full transition-colors">
                  <Facebook size={20} />
                  <span className="sr-only">Facebook</span>
                </Link>
                <Link href="#" className="bg-blue-700 hover:bg-blue-600 p-2 rounded-full transition-colors">
                  <Instagram size={20} />
                  <span className="sr-only">Instagram</span>
                </Link>
                <Link href="#" className="bg-blue-700 hover:bg-blue-600 p-2 rounded-full transition-colors">
                  <Twitter size={20} />
                  <span className="sr-only">Twitter</span>
                </Link>
                <Link href="#" className="bg-blue-700 hover:bg-blue-600 p-2 rounded-full transition-colors">
                  <Linkedin size={20} />
                  <span className="sr-only">LinkedIn</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4 border-b border-blue-700 pb-2">About HORIZON</h3>
            <ul className="space-y-2">
              <li>
                <Link href="#" className="text-blue-200 hover:text-white transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="#" className="text-blue-200 hover:text-white transition-colors">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="#" className="text-blue-200 hover:text-white transition-colors">
                  HORIZON Dealers
                </Link>
              </li>
              {/* <li>
                <Link href="#" className="text-blue-200 hover:text-white transition-colors">
                  Partnerships
                </Link>
              </li>
              <li>
                <Link href="#" className="text-blue-200 hover:text-white transition-colors">
                  Sustainability
                </Link>
              </li> */}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold mb-4 border-b border-blue-700 pb-2">Customer Services</h3>
            <ul className="space-y-2">
              <li>
                <Link href="#" className="text-blue-200 hover:text-white transition-colors">
                  Support Center
                </Link>
              </li>
              <li>
                <Link href="#" className="text-blue-200 hover:text-white transition-colors">
                  Financing and Warranty Information
                </Link>
              </li>
              {/* <li>
                <Link href="#" className="text-blue-200 hover:text-white transition-colors">
                  Warranty Information
                </Link>
              </li> */}
              {/* <li>
                <Link href="#" className="text-blue-200 hover:text-white transition-colors">
                  Service Booking
                </Link>
              </li> */}
              <li>
                <Link href="https://wa.me/62881036733173" className="text-blue-200 hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold mb-4 border-b border-blue-700 pb-2">Contact Information</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <MapPin className="mr-3 h-5 w-5 text-blue-300 flex-shrink-0 mt-0.5" />
                <span className="text-blue-200">Horizon Motorcycle venue, Malang, Indonesia</span>
              </li>
              <li className="flex items-center">
                <Phone className="mr-3 h-5 w-5 text-blue-300 flex-shrink-0" />
                <span className="text-blue-200">+62 8810 3673 3173</span>
              </li>
              <li className="flex items-center">
                <Mail className="mr-3 h-5 w-5 text-blue-300 flex-shrink-0" />
                <span className="text-blue-200">horizon@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-blue-700 flex flex-col md:flex-row justify-between items-center">
          <p className="text-blue-300 text-sm mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} HORIZON Motors. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-blue-300">
            <Link href="#" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="#" className="hover:text-white transition-colors">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
