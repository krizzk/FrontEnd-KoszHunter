"use client"

import { useState } from "react"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import PurchaseForm from "./booking-form"

interface PurchaseButtonProps {
  motorcycleId: number
  motorcycleName: string
  motorcyclePrice: number
}

export default function PurchaseButton({ motorcycleId, motorcycleName, motorcyclePrice }: PurchaseButtonProps) {
  const [showPurchaseForm, setShowPurchaseForm] = useState(false)

  const handlePurchaseClick = () => {
    setShowPurchaseForm(true)
  }

  const handleClosePurchaseForm = () => {
    setShowPurchaseForm(false)
  }

  const checkout = async () => {
    const data = {
      id: motorcycleId,
      motorcycleName: motorcycleName,
      price: motorcyclePrice,
      quantity: 1,
    }
  }

  return (
    <>
      <Button
        onClick={handlePurchaseClick}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center transition-colors shadow-md hover:shadow-lg"
      >
        <ShoppingCart className="h-5 w-5 mr-2" />
        <span>Purchase Now</span>
      </Button>

      {showPurchaseForm && (
        <PurchaseForm
          isOpen={showPurchaseForm}
          onClose={handleClosePurchaseForm}
          motorcycleId={motorcycleId}
          motorcycleName={motorcycleName}
          motorcyclePrice={motorcyclePrice}
        />
      )}
    </>
  )
}
