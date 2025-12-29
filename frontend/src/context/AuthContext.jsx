"use client"

import React, { createContext, useState, useCallback, useEffect } from "react"

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem("authToken"))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api"

  // Determine tenant from subdomain or header
  const getTenantId = () => {
    const subdomainMatch = window.location.hostname.split(".")[0]
    const isSubdomain =
      subdomainMatch && !["www", "localhost"].includes(subdomainMatch) && window.location.hostname.includes(".")
    return isSubdomain ? subdomainMatch : localStorage.getItem("tenantId")
  }

  const tenantId = getTenantId()

  // Get headers with tenant identification
  const getHeaders = () => {
    const headers = {
      "Content-Type": "application/json",
      "x-tenant-id": tenantId,
    }
    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }
    return headers
  }

  // Login
  const login = useCallback(
    async (email, password) => {
      try {
        setError(null)
        const response = await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({ email, password }),
        })

        if (!response.ok) {
          throw new Error("Login failed")
        }

        const data = await response.json()
        setToken(data.token)
        setUser(data.user)
        localStorage.setItem("authToken", data.token)
        localStorage.setItem("tenantId", tenantId)

        return data
      } catch (err) {
        setError(err.message)
        throw err
      }
    },
    [API_URL, tenantId, token],
  )

  // Register
  const register = useCallback(
    async (email, password, firstName, lastName) => {
      try {
        setError(null)
        const response = await fetch(`${API_URL}/auth/register`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({ email, password, firstName, lastName }),
        })

        if (!response.ok) {
          throw new Error("Registration failed")
        }

        const data = await response.json()
        return data
      } catch (err) {
        setError(err.message)
        throw err
      }
    },
    [API_URL, tenantId],
  )

  // Logout
  const logout = useCallback(async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: getHeaders(),
      })
    } catch (err) {
      console.error("Logout error:", err)
    } finally {
      setToken(null)
      setUser(null)
      localStorage.removeItem("authToken")
    }
  }, [API_URL, tenantId, token])

  // Fetch current user
  const fetchUser = useCallback(async () => {
    if (!token) {
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: getHeaders(),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch user")
      }

      const data = await response.json()
      setUser(data)
      setError(null)
    } catch (err) {
      console.error("Fetch user error:", err)
      setToken(null)
      localStorage.removeItem("authToken")
    } finally {
      setLoading(false)
    }
  }, [API_URL, tenantId, token])

  // Initialize user on mount
  useEffect(() => {
    fetchUser()
  }, [token])

  const value = {
    user,
    token,
    loading,
    error,
    tenantId,
    login,
    register,
    logout,
    getHeaders,
    API_URL,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
