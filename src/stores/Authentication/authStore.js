import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import api from '@/stores/apis/axios.js'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref(null)
  const token = ref(getStoredToken())
  const isLoading = ref(false)
  const error = ref(null)

  // Use API from .env via axios instance
  console.log('🌐 Auth Store using API from .env:', import.meta.env.VITE_API_BASE_URL)
  console.log('🌐 Auth Store using API target from .env:', import.meta.env.VITE_API_TARGET_URL)

  // Helper function to get token from storage
  function getStoredToken() {
    // Check localStorage first (remember me)
    let storedToken = localStorage.getItem('auth_token')
    if (storedToken) return storedToken
    
    // Check sessionStorage (session only)
    storedToken = sessionStorage.getItem('auth_token')
    if (storedToken) return storedToken
    
    return null
  }

  // User roles enum - Updated to match API response
  const USER_ROLES = {
    ADMIN: 'Admin',
    HEAD_OF_DEPARTMENT: 'Head_Department',  // Updated to match API response
    TEACHER: 'Teacher',
    STUDENT: 'Student'
  }

  // Permissions for each role
  const ROLE_PERMISSIONS = {
    [USER_ROLES.ADMIN]: [
      'manage_users',
      'manage_courses',
      'view_reports',
      'manage_system',
      'edit_content',
      'delete_content',
      'view_all_data',
      'manage_departments',
      'approve_budgets'
    ],
    [USER_ROLES.HEAD_OF_DEPARTMENT]: [
      'manage_department_courses',
      'manage_department_teachers',
      'view_department_reports',
      'edit_department_content',
      'approve_department_requests',
      'view_department_data',
      'schedule_classes'
    ],
    [USER_ROLES.TEACHER]: [
      'manage_courses',
      'edit_content',
      'view_students',
      'grade_assignments',
      'create_assignments'
    ],
    [USER_ROLES.STUDENT]: [
      'view_courses',
      'submit_assignments',
      'view_grades',
      'view_profile'
    ]
  }

  // Computed properties
  const isAuthenticated = computed(() => !!token.value && !!user.value)
  
  const userRole = computed(() => user.value?.role || USER_ROLES.STUDENT)
  
  const userPermissions = computed(() => ROLE_PERMISSIONS[userRole.value] || [])
  
  const isAdmin = computed(() => userRole.value === USER_ROLES.ADMIN)
  
  const isHeadOfDepartment = computed(() => userRole.value === USER_ROLES.HEAD_OF_DEPARTMENT)
  
  const isTeacher = computed(() => userRole.value === USER_ROLES.TEACHER)
  
  const isStudent = computed(() => userRole.value === USER_ROLES.STUDENT)

  // Actions
  const login = async (credentials, rememberMe = false) => {
    try {
      isLoading.value = true
      error.value = null

      // Call real API
      const response = await loginAPI(credentials)
      
      if (response.success) {
        // Better role handling - handle different possible role formats
        let userRole = USER_ROLES.STUDENT // Default to student
        
        if (response.roles && response.roles.length > 0) {
          const apiRole = response.roles[0] // Get the exact role from API
          
          // Add specific teacher debugging
          if (credentials.email.includes('teacher')) {
            console.log('🧑‍🏫 TEACHER LOGIN DEBUG:')
            console.log('🧑‍🏫 Full API response:', response)
            console.log('🧑‍🏫 Roles array:', response.roles)
            console.log('🧑‍🏫 First role:', apiRole)
            console.log('🧑‍🏫 Role type:', typeof apiRole)
            console.log('🧑‍🏫 Role exact string:', JSON.stringify(apiRole))
          }
          
          console.log('🔍 Processing API role:', apiRole)
          console.log('🔍 API role type:', typeof apiRole)
          console.log('🔍 API role length:', apiRole?.length)
          
          // Map API roles to our internal roles (exact match first)
          if (apiRole === 'Admin') userRole = USER_ROLES.ADMIN
          else if (apiRole === 'Teacher') userRole = USER_ROLES.TEACHER
          else if (apiRole === 'Head_Department') userRole = USER_ROLES.HEAD_OF_DEPARTMENT
          else if (apiRole === 'Student') userRole = USER_ROLES.STUDENT
          else {
            // Fallback for case-insensitive and variation matching
            const lowerApiRole = apiRole.toLowerCase().trim()
            console.log('🔍 Checking lowercase role:', lowerApiRole)
            
            if (lowerApiRole === 'admin' || lowerApiRole === 'administrator') userRole = USER_ROLES.ADMIN
            else if (lowerApiRole === 'teacher' || lowerApiRole === 'teachers' || lowerApiRole === 'instructor') userRole = USER_ROLES.TEACHER
            else if (lowerApiRole.includes('head') || lowerApiRole.includes('department') || lowerApiRole === 'hod') userRole = USER_ROLES.HEAD_OF_DEPARTMENT
            else if (lowerApiRole === 'student' || lowerApiRole === 'students' || lowerApiRole === 'learner') userRole = USER_ROLES.STUDENT
            else {
              console.warn('⚠️ Unknown role variation:', apiRole)
              // Force teacher role if email contains teacher and role doesn't match
              if (credentials.email.includes('teacher')) {
                console.log('🧑‍🏫 Forcing teacher role due to email pattern')
                userRole = USER_ROLES.TEACHER
              }
            }
          }
          
          console.log('🎯 Mapped role from', apiRole, 'to', userRole)
        }
        
        // Set user data based on actual API response structure
        user.value = {
          id: response.user?.id || Math.random().toString(36).substr(2, 9),
          email: credentials.email,
          name: response.user?.name || response.user?.full_name || 'User',
          role: userRole,
          permissions: ROLE_PERMISSIONS[userRole] || [],
          profile: response.user?.profile || {},
          rawRoles: response.roles // Keep original roles for debugging
        }
        
        console.log('✅ User object created:', user.value)
        console.log('✅ Final mapped role:', userRole)
        console.log('✅ Is teacher role?', userRole === USER_ROLES.TEACHER)
        
        // Additional teacher verification
        if (credentials.email.includes('teacher')) {
          console.log('🧑‍🏫 TEACHER VERIFICATION:')
          console.log('🧑‍🏫 Expected role constant:', USER_ROLES.TEACHER)
          console.log('🧑‍🏫 Actual role assigned:', userRole)
          console.log('🧑‍🏫 Strict equality check:', userRole === USER_ROLES.TEACHER)
          console.log('🧑‍🏫 Type comparison:', typeof userRole, 'vs', typeof USER_ROLES.TEACHER)
          
          // Force role to teacher if email indicates teacher
          if (userRole !== USER_ROLES.TEACHER) {
            console.log('🚨 FORCING TEACHER ROLE - Email indicates teacher but role mismatch!')
            user.value.role = USER_ROLES.TEACHER
            userRole = USER_ROLES.TEACHER
          }
        }
        
        // Set token from API response
        token.value = response.token
        
        // Store token based on remember me preference
        if (rememberMe) {
          localStorage.setItem('auth_token', response.token)
          localStorage.setItem('remember_me', 'true')
          localStorage.setItem('remember_me_preference', 'true')
          localStorage.setItem('user_data', JSON.stringify(user.value))
          localStorage.setItem('saved_email', credentials.email)
          localStorage.setItem('saved_password', credentials.password)
        } else {
          sessionStorage.setItem('auth_token', response.token)
          sessionStorage.setItem('user_data', JSON.stringify(user.value))
          localStorage.removeItem('remember_me')
        }
        
        console.log('Login successful:', {
          email: credentials.email,
          apiRoles: response.roles,
          mappedRole: userRole,
          user: user.value
        })
        
        return { success: true, user: user.value }
      } else {
        throw new Error(response.message || 'Login failed')
      }
    } catch (err) {
      console.error('Login error:', err)
      error.value = err.message
      return { success: false, error: err.message }
    } finally {
      isLoading.value = false
    }
  }

  const logout = () => {
    user.value = null
    token.value = null
    error.value = null
    
    // Clear auth tokens and session data (but keep remember me preference and saved email)
    localStorage.removeItem('auth_token')
    localStorage.removeItem('remember_me')
    localStorage.removeItem('user_data')
    sessionStorage.removeItem('auth_token')
    sessionStorage.removeItem('user_data')
    
    // Note: We keep 'remember_me_preference' and 'saved_email' in localStorage so they persist after logout
  }

  const checkAuth = async () => {
    if (!token.value) {
      return false
    }

    try {
      isLoading.value = true
      // Call real API to verify token
      const response = await verifyTokenAPI(token.value)
      
      if (response.success) {
        user.value = response.user
        return true
      } else {
        logout()
        return false
      }
    } catch (err) {
      logout()
      return false
    } finally {
      isLoading.value = false
    }
  }

  const hasPermission = (permission) => {
    return userPermissions.value.includes(permission)
  }

  const hasAnyPermission = (permissions) => {
    return permissions.some(permission => userPermissions.value.includes(permission))
  }

  const hasAllPermissions = (permissions) => {
    return permissions.every(permission => userPermissions.value.includes(permission))
  }

  const canAccess = (requiredRole) => {
    const roleHierarchy = {
      [USER_ROLES.STUDENT]: 1,
      [USER_ROLES.TEACHER]: 2,
      [USER_ROLES.HEAD_OF_DEPARTMENT]: 3,
      [USER_ROLES.ADMIN]: 4
    }
    
    return roleHierarchy[userRole.value] >= roleHierarchy[requiredRole]
  }

  const updateUserProfile = (profileData) => {
    if (user.value) {
      user.value.profile = { ...user.value.profile, ...profileData }
      
      // Update user data in storage based on remember me preference
      if (isRememberMeEnabled()) {
        localStorage.setItem('user_data', JSON.stringify(user.value))
      } else {
        sessionStorage.setItem('user_data', JSON.stringify(user.value))
      }
    }
  }

  // Load user data from localStorage or sessionStorage
  const loadUserFromStorage = () => {
    // Try localStorage first (remember me)
    let userData = localStorage.getItem('user_data')
    if (userData) {
      try {
        user.value = JSON.parse(userData)
        return true
      } catch (err) {
        console.error('Error parsing user data from localStorage:', err)
      }
    }
    
    // Try sessionStorage
    userData = sessionStorage.getItem('user_data')
    if (userData) {
      try {
        user.value = JSON.parse(userData)
        return true
      } catch (err) {
        console.error('Error parsing user data from sessionStorage:', err)
      }
    }
    
    return false
  }

  // Helper function to check if remember me is enabled
  const isRememberMeEnabled = () => {
    // Check localStorage preference (more reliable than cookies in development)
    const localPreference = localStorage.getItem('remember_me_preference')
    if (localPreference === 'true') return true
    
    // Fallback to current session remember state
    return localStorage.getItem('remember_me') === 'true'
  }

  // Helper function to clear remember me preference
  const clearRememberMePreference = () => {
    localStorage.removeItem('remember_me')
    localStorage.removeItem('remember_me_preference')
    localStorage.removeItem('saved_email')
    localStorage.removeItem('saved_password')
  }

  // Helper function to get saved email
  const getSavedEmail = () => {
    return localStorage.getItem('saved_email') || ''
  }

  // Helper function to get saved password
  const getSavedPassword = () => {
    return localStorage.getItem('saved_password') || ''
  }

  // Initialize user data from storage on store creation
  if (token.value && !user.value) {
    loadUserFromStorage()
  }

  // Real API functions - Enhanced with debugging for the real API
  const loginAPI = async (credentials) => {
    try {
      console.log('🚀 Attempting login with:', { email: credentials.email })
      
      // Use axios instead of fetch
      const response = await api.post('/auth/login', {
        email: credentials.email,
        password: credentials.password,
      })

      const data = response.data
      
      console.log('📡 API Response Status:', response.status)
      console.log('📡 API Response Data:', data)

      if (response.status === 200 && data.message === "Login successful") {
        console.log('✅ Login successful for:', credentials.email)
        console.log('🎭 Roles returned by API:', data.roles)
        return {
          success: true,
          user: data.user || {},
          token: data.token,
          roles: data.roles || [],
          message: data.message
        }
      } else {
        console.log('❌ Login failed for:', credentials.email)
        console.log('❌ Error message:', data.message)
        return {
          success: false,
          message: data.message || 'Login failed'
        }
      }
    } catch (error) {
      console.error('🔥 Login API error:', error)
      
      // Handle axios error response
      if (error.response) {
        console.log('❌ Error response:', error.response.data)
        return {
          success: false,
          message: error.response.data?.message || 'Login failed'
        }
      }
      
      return {
        success: false,
        message: 'Network error. Please check your connection and try again.'
      }
    }
  }

  const verifyTokenAPI = async (token) => {
    try {
      // Use axios instead of fetch
      const response = await api.get('/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = response.data

      if (response.status === 200) {
        return {
          success: true,
          user: data.user || data.data?.user
        }
      } else {
        return {
          success: false,
          message: data.message || 'Token verification failed'
        }
      }
    } catch (error) {
      console.error('Token verification error:', error)
      return {
        success: false,
        message: 'Network error during token verification'
      }
    }
  }

  return {
    // State
    user,
    token,
    isLoading,
    error,
    USER_ROLES,
    ROLE_PERMISSIONS,
    
    // Computed
    isAuthenticated,
    userRole,
    userPermissions,
    isAdmin,
    isHeadOfDepartment,
    isTeacher,
    isStudent,
    
    // Constants
    USER_ROLES,
    
    // Actions
    login,
    logout,
    checkAuth,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccess,
    updateUserProfile,
    isRememberMeEnabled,
    clearRememberMePreference,
    getSavedEmail,
    getSavedPassword,
    loadUserFromStorage
  }
})
