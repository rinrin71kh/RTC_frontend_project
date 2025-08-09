import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import Cookies from 'js-cookie'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref(null)
  const token = ref(getStoredToken())
  const isLoading = ref(false)
  const error = ref(null)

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

  // User roles enum
  const USER_ROLES = {
    ADMIN: 'admin',
    HEAD_OF_DEPARTMENT: 'head_of_department',
    TEACHER: 'teacher', 
    STUDENT: 'student'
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

      // Simulate API call - replace with your actual API
      const response = await mockLoginAPI(credentials)
      
      if (response.success) {
        // Set user data
        user.value = {
          id: response.user.id,
          email: response.user.email,
          name: response.user.name,
          role: response.user.role,
          permissions: ROLE_PERMISSIONS[response.user.role] || [],
          profile: response.user.profile || {}
        }
        
        // Set token
        token.value = response.token
        
        // Store token based on remember me preference
        if (rememberMe) {
          // Store in localStorage for persistent login (30 days)
          localStorage.setItem('auth_token', response.token)
          localStorage.setItem('remember_me', 'true')
          localStorage.setItem('remember_me_preference', 'true') // Store preference in localStorage
          localStorage.setItem('user_data', JSON.stringify(user.value)) // Store user data in localStorage too
          localStorage.setItem('saved_email', credentials.email) // Save email for auto-fill
          localStorage.setItem('saved_password', credentials.password) // Save password for auto-fill
        } else {
          // Store in sessionStorage for session-only login
          sessionStorage.setItem('auth_token', response.token)
          sessionStorage.setItem('user_data', JSON.stringify(user.value))
          localStorage.removeItem('remember_me')
          // Don't remove the preference, just the current session remember state
        }
        
        return { success: true, user: user.value }
      } else {
        throw new Error(response.message || 'Login failed')
      }
    } catch (err) {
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
      // Simulate API call to verify token - replace with your actual API
      const response = await mockVerifyTokenAPI(token.value)
      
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

  // Mock API functions - replace with your actual API calls
  const mockLoginAPI = async (credentials) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    try {
      // Import login data from JSON file
      const loginData = await import('@/db/login.json')
      const mockUsers = loginData.default || loginData
      
      // Convert array to object for easy lookup
      const usersLookup = {}
      mockUsers.forEach(user => {
        usersLookup[user.email] = {
          id: mockUsers.indexOf(user) + 1,
          email: user.email,
          name: user.name,
          role: user.role,
          profile: user.profile || {}
        }
      })

      const user = usersLookup[credentials.email]
      const matchingUser = mockUsers.find(u => u.email === credentials.email)
      
      if (user && matchingUser && matchingUser.password === credentials.password) {
        return {
          success: true,
          user: user,
          token: `mock_token_${user.id}_${Date.now()}`
        }
      } else {
        return {
          success: false,
          message: 'Invalid email or password'
        }
      }
    } catch (error) {
      console.error('Error loading login data:', error)
      return {
        success: false,
        message: 'Login system error'
      }
    }
  }

  const mockVerifyTokenAPI = async (token) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Simple token validation (in real app, this would be server-side)
    if (token.startsWith('mock_token_')) {
      const userId = token.split('_')[2]
      
      try {
        // Import login data from JSON file
        const loginData = await import('@/db/login.json')
        const mockUsers = loginData.default || loginData
        
        // Convert array to object for easy lookup by index
        const usersLookup = {}
        mockUsers.forEach((user, index) => {
          usersLookup[index + 1] = {
            id: index + 1,
            email: user.email,
            name: user.name,
            role: user.role,
            profile: user.profile || {}
          }
        })
        
        return {
          success: true,
          user: usersLookup[userId]
        }
      } catch (error) {
        console.error('Error loading user data for verification:', error)
        return { success: false }
      }
    }
    
    return { success: false }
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
