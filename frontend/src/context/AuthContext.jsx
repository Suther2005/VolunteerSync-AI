import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(false)

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('volunteer_user')
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser)
        setUser(userData)
        setRole(userData.role)
        setUserProfile({
          uid: userData.uid,
          name: userData.displayName,
          email: userData.email,
          phone: '',
          skills: [],
          availability: 'Flexible',
          language: 'en'
        })
      } catch (error) {
        console.error('Failed to load user from storage:', error)
      }
    }
    setLoading(false)
  }, [])

  const setMockUser = (userData) => {
    setUser(userData)
    setRole(userData.role)
    setUserProfile({
      uid: userData.uid,
      name: userData.displayName,
      email: userData.email,
      phone: '',
      skills: [],
      availability: 'Flexible',
      language: 'en'
    })
    // Save to localStorage
    localStorage.setItem('volunteer_user', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    setRole(null)
    setUserProfile(null)
    localStorage.removeItem('volunteer_user')
  }

  const value = {
    user,
    userProfile,
    role,
    loading,
    isOrganizer: role === 'organizer',
    isVolunteer: role === 'volunteer',
    isSuperAdmin: role === 'superadmin',
    isCoordinator: role === 'coordinator',
    setMockUser,
    logout,
    refreshProfile: async () => {}
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    return {
      user: null,
      userProfile: null,
      role: null,
      loading: false,
      isOrganizer: false,
      isVolunteer: false,
      isSuperAdmin: false,
      isCoordinator: false,
      setMockUser: () => {},
      logout: () => {},
      refreshProfile: async () => {}
    }
  }
  return context
}

