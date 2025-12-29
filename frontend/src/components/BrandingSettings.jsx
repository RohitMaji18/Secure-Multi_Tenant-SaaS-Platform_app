"use client"

import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import { useBranding } from "../context/BrandingContext"

const BrandingSettings = () => {
  const { getHeaders, API_URL } = useAuth()
  const { branding } = useBranding()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")
  const [primaryColor, setPrimaryColor] = useState(branding.primaryColor)
  const [logoFile, setLogoFile] = useState(null)

  const handleColorChange = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/branding`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ primaryColor }),
      })

      if (response.ok) {
        setSuccess("Color updated successfully!")
        setTimeout(() => window.location.reload(), 1000)
      }
    } catch (error) {
      console.error("Failed to update color:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogoUpload = async (e) => {
    e.preventDefault()
    if (!logoFile) return

    setLoading(true)

    const formData = new FormData()
    formData.append("logo", logoFile)

    try {
      const response = await fetch(`${API_URL}/branding/logo`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          "x-tenant-id": localStorage.getItem("tenantId"),
        },
        body: formData,
      })

      if (response.ok) {
        setSuccess("Logo uploaded successfully!")
        setLogoFile(null)
        setTimeout(() => window.location.reload(), 1000)
      }
    } catch (error) {
      console.error("Failed to upload logo:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {success && (
        <div className="bg-green-50 border border-green-200 rounded p-4">
          <p className="text-green-800">{success}</p>
        </div>
      )}

      <div className="bg-gray-50 p-6 rounded">
        <h3 className="text-lg font-semibold mb-4">Brand Color</h3>
        <form onSubmit={handleColorChange} className="space-y-4">
          <div className="flex items-center space-x-4">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="h-12 w-20 border border-gray-300 rounded cursor-pointer"
            />
            <input
              type="text"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded font-mono"
              placeholder="#0066cc"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            {loading ? "Updating..." : "Update Color"}
          </button>
        </form>
      </div>

      <div className="bg-gray-50 p-6 rounded">
        <h3 className="text-lg font-semibold mb-4">Company Logo</h3>
        <form onSubmit={handleLogoUpload} className="space-y-4">
          <div className="flex items-center space-x-4">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
              className="px-3 py-2 border border-gray-300 rounded flex-1"
            />
            <button
              type="submit"
              disabled={loading || !logoFile}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default BrandingSettings
