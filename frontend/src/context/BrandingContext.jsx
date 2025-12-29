"use client"

import React, { createContext, useState, useEffect } from "react"
import { useAuth } from "./AuthContext"

export const BrandingContext = createContext()

export const BrandingProvider = ({ children }) => {
  const { tenantId, API_URL, getHeaders } = useAuth()
  const [branding, setBranding] = useState({
    primaryColor: "#0066cc",
    secondaryColor: "#f0f0f0",
    logoUrl: null,
    fonts: { primary: "Inter", secondary: "Inter" },
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBranding = async () => {
      try {
        const response = await fetch(`${API_URL}/tenants/branding`, {
          headers: getHeaders(),
        })

        if (response.ok) {
          const data = await response.json()
          setBranding(data)
        }
      } catch (error) {
        console.error("Failed to fetch branding:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchBranding()
  }, [tenantId])

  useEffect(() => {
    // Apply CSS variables for dynamic theming
    document.documentElement.style.setProperty("--primary-color", branding.primaryColor)
    document.documentElement.style.setProperty("--secondary-color", branding.secondaryColor)
  }, [branding])

  return <BrandingContext.Provider value={{ branding, loading }}>{children}</BrandingContext.Provider>
}

export const useBranding = () => {
  const context = React.useContext(BrandingContext)
  if (!context) {
    throw new Error("useBranding must be used within BrandingProvider")
  }
  return context
}
