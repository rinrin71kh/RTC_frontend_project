import { useAuthStore } from '@/stores/Authentication/authStore.js'

// Route guard to check authentication
export const requireAuth = (to, from, next) => {
  const authStore = useAuthStore()
  
  if (!authStore.isAuthenticated) {
    // Redirect to login page with current language
    const lang = to.params.lang || 'en'
    next(`/${lang}/login`)
  } else {
    next()
  }
}

// Route guard to check specific role
export const requireRole = (role) => {
  return (to, from, next) => {
    const authStore = useAuthStore()
    
    if (!authStore.isAuthenticated) {
      const lang = to.params.lang || 'en'
      next(`/${lang}/login`)
    } else if (authStore.userRole !== role && !authStore.canAccess(role)) {
      // Redirect to appropriate dashboard if user doesn't have required role
      const lang = to.params.lang || 'en'
      next(`/${lang}/dashboard`)
    } else {
      next()
    }
  }
}

// Route guard to check permission
export const requirePermission = (permission) => {
  return (to, from, next) => {
    const authStore = useAuthStore()
    
    if (!authStore.isAuthenticated) {
      const lang = to.params.lang || 'en'
      next(`/${lang}/login`)
    } else if (!authStore.hasPermission(permission)) {
      // Redirect to dashboard if user doesn't have required permission
      const lang = to.params.lang || 'en'
      next(`/${lang}/dashboard`)
    } else {
      next()
    }
  }
}

// Route guard to check multiple permissions
export const requireAnyPermission = (permissions) => {
  return (to, from, next) => {
    const authStore = useAuthStore()
    
    if (!authStore.isAuthenticated) {
      const lang = to.params.lang || 'en'
      next(`/${lang}/login`)
    } else if (!authStore.hasAnyPermission(permissions)) {
      // Redirect to dashboard if user doesn't have any of the required permissions
      const lang = to.params.lang || 'en'
      next(`/${lang}/dashboard`)
    } else {
      next()
    }
  }
}

// Route guard to prevent authenticated users from accessing login page
export const redirectIfAuthenticated = (to, from, next) => {
  const authStore = useAuthStore()
  
  if (authStore.isAuthenticated) {
    const lang = to.params.lang || 'en'
    // Redirect to appropriate dashboard based on user role
    switch (authStore.userRole) {
      case authStore.USER_ROLES.ADMIN:
        next(`/${lang}/admin/dashboard`)
        break
      case authStore.USER_ROLES.HEAD_OF_DEPARTMENT:
        next(`/${lang}/hod/dashboard`)
        break
      case authStore.USER_ROLES.TEACHER:
        next(`/${lang}/teacher/dashboard`)
        break
      case authStore.USER_ROLES.STUDENT:
        next(`/${lang}/student/dashboard`)
        break
      default:
        next(`/${lang}/dashboard`)
    }
  } else {
    next()
  }
}
