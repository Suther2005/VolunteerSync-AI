import React from 'react'
import {Navigate} from 'react-router-dom'
import {useAuth} from '../../context/AuthContext'
import LoadingScreen from './LoadingScreen'

export default function ProtectedRoute({children, requiredRole = null}) {
  const {user, role: userRole, loading} = useAuth()
  
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  if (requiredRole && userRole !== requiredRole && userRole !== 'superadmin') {
    return <Navigate to={userRole === 'organizer' ? '/organizer' : '/volunteer'} replace />
  }
  return children
}
