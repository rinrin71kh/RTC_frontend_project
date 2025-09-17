import { reactive, ref } from 'vue'

/**
 * Reusable form validation composable
 * Provides common validation rules and error handling
 */
export function useFormValidate() {
  // Reactive errors object
  const errors = reactive({})

  // Clear all errors
  const clearErrors = () => {
    for (const k of Object.keys(errors)) delete errors[k]
  }

  // Clear specific field error
  const clearError = (field) => {
    delete errors[field]
  }

  // Set error for a field
  const setError = (field, message) => {
    errors[field] = message
  }

  // Check if form has any errors
  const hasErrors = () => Object.keys(errors).length > 0

  // Individual validation rules
  const validationRules = {
    // Required field validation
    required: (value, fieldName = 'This field') => {
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        return `${fieldName} is required`
      }
      return null
    },

    // Email validation
    email: (value) => {
      if (!value) return null // Skip if empty (use required separately)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(value)) {
        return 'Please enter a valid email address'
      }
      return null
    },

    // Phone number validation (Cambodia format: starts with 0, 9-11 digits total)
    phone: (value) => {
      if (!value) return null // Skip if empty (use required separately)
      if (!/^0[0-9]{8,10}$/.test(value)) {
        return 'Phone number must start with 0 and contain 9-11 digits'
      }
      return null
    },

    // Khmer text validation (only Khmer unicode characters and spaces)
    khmer: (value) => {
      if (!value) return null // Skip if empty (use required separately)
      if (!/^[\u1780-\u17FF\s]+$/.test(value)) {
        return 'This field must contain Khmer characters only'
      }
      return null
    },

    // Latin text validation (no Khmer characters)
    latin: (value) => {
      if (!value) return null // Skip if empty (use required separately)
      if (/[\u1780-\u17FF]/.test(value)) {
        return 'This field should not contain Khmer characters'
      }
      return null
    },

    // Date of birth validation
    dateOfBirth: (value) => {
      if (!value) return null // Skip if empty (use required separately)
      
      const birthDate = new Date(value)
      const today = new Date()
      
      // Check if date is valid
      if (isNaN(birthDate.getTime())) {
        return 'Please enter a valid date'
      }
      
      // Check if date is in the future
      if (birthDate > today) {
        return 'Date of birth cannot be in the future'
      }
      
      // Calculate age
      const age = (today - birthDate) / (1000 * 60 * 60 * 24 * 365.25)
      
      // Check reasonable age range
      if (age < 16 || age > 100) {
        return 'Please enter a valid age (16-100 years)'
      }
      
      return null
    },

    // Generic string length validation
    minLength: (minLength) => (value) => {
      if (!value) return null // Skip if empty (use required separately)
      if (value.length < minLength) {
        return `This field must be at least ${minLength} characters long`
      }
      return null
    },

    maxLength: (maxLength) => (value) => {
      if (!value) return null // Skip if empty (use required separately)
      if (value.length > maxLength) {
        return `This field must not exceed ${maxLength} characters`
      }
      return null
    },

    // Custom regex validation
    pattern: (regex, message) => (value) => {
      if (!value) return null // Skip if empty (use required separately)
      if (!regex.test(value)) {
        return message || 'Invalid format'
      }
      return null
    },

    // Number range validation
    numberRange: (min, max) => (value) => {
      if (value === undefined || value === null || value === '') return null
      const num = Number(value)
      if (isNaN(num)) {
        return 'Please enter a valid number'
      }
      if (num < min || num > max) {
        return `Value must be between ${min} and ${max}`
      }
      return null
    }
  }

  /**
   * Validate multiple fields with their rules
   * @param {Object} formData - The form data object
   * @param {Object} validationSchema - Schema defining validation rules for each field
   * @returns {boolean} - True if valid, false if there are errors
   * 
   * Example validationSchema:
   * {
   *   email: ['required', 'email'],
   *   phone: ['required', 'phone'],
   *   name: ['required', { rule: 'minLength', params: [2] }]
   * }
   */
  const validateFields = (formData, validationSchema) => {
    clearErrors()

    for (const [fieldName, rules] of Object.entries(validationSchema)) {
      const value = formData[fieldName]
      
      for (const rule of rules) {
        let validationResult = null

        if (typeof rule === 'string') {
          // Simple rule name
          if (validationRules[rule]) {
            validationResult = validationRules[rule](value, fieldName)
          }
        } else if (typeof rule === 'object' && rule.rule) {
          // Rule with parameters
          if (validationRules[rule.rule]) {
            if (rule.params) {
              validationResult = validationRules[rule.rule](...rule.params)(value)
            } else {
              validationResult = validationRules[rule.rule](value, fieldName)
            }
          }
        } else if (typeof rule === 'function') {
          // Custom validation function
          validationResult = rule(value, fieldName, formData)
        }

        // If validation failed, set error and break to next field
        if (validationResult) {
          setError(fieldName, validationResult)
          break
        }
      }
    }

    return !hasErrors()
  }

  /**
   * Validate a single field
   * @param {string} fieldName - Name of the field
   * @param {any} value - Value to validate
   * @param {Array} rules - Array of validation rules
   * @returns {boolean} - True if valid, false if error
   */
  const validateField = (fieldName, value, rules) => {
    clearError(fieldName)

    for (const rule of rules) {
      let validationResult = null

      if (typeof rule === 'string') {
        if (validationRules[rule]) {
          validationResult = validationRules[rule](value, fieldName)
        }
      } else if (typeof rule === 'object' && rule.rule) {
        if (validationRules[rule.rule]) {
          if (rule.params) {
            validationResult = validationRules[rule.rule](...rule.params)(value)
          } else {
            validationResult = validationRules[rule.rule](value, fieldName)
          }
        }
      } else if (typeof rule === 'function') {
        validationResult = rule(value, fieldName)
      }

      if (validationResult) {
        setError(fieldName, validationResult)
        return false
      }
    }

    return true
  }

  /**
   * Student-specific validation schema
   * Pre-configured for student forms
   */
  const studentValidationSchema = {
    latin_name: ['required', 'latin'],
    khmer_name: ['required', 'khmer'],
    email: ['required', 'email'],
    phone_number: ['required', 'phone'],
    gender: ['required'],
    date_of_birth: ['required', 'dateOfBirth'],
    department_id: ['required'],
    program: ['required'],
    section: ['required']
  }

  /**
   * Teacher-specific validation schema
   * Pre-configured for teacher forms
   */
  const teacherValidationSchema = {
    latin_name: ['required', 'latin'],
    khmer_name: ['required', 'khmer'],
    email: ['required', 'email'],
    phone_number: ['required', 'phone'],
    gender: ['required'],
    date_of_birth: ['required', 'dateOfBirth'],
    department_id: ['required'],
    position: ['required']
  }

  /**
   * Parse server errors and map them to form fields
   * @param {Object} result - Server response result
   */
  const mapServerErrors = (result) => {
    clearErrors()

    const msgs = Array.isArray(result.errors) ? result.errors : []
    if (msgs.length) {
      for (const e of msgs) {
        if (typeof e === 'string') {
          const idx = e.indexOf(':')
          if (idx > -1) {
            const field = e.slice(0, idx).trim()
            const message = e.slice(idx + 1).trim()
            if (field) setError(field, message || 'Invalid value')
          } else {
            setError('global', e) // non-field message
          }
        }
      }
    } else {
      // Fallback if backend didn't provide array
      const fallbackMsg =
        (typeof result.message === 'string' && result.message.trim())
          ? result.message
          : (typeof result.error === 'string' ? result.error : 'Operation failed')

      if (/email/i.test(fallbackMsg)) {
        setError('email', fallbackMsg)
      } else {
        setError('global', fallbackMsg)
      }
    }
  }

  return {
    // State
    errors,
    
    // Methods
    clearErrors,
    clearError,
    setError,
    hasErrors,
    
    // Validation
    validateFields,
    validateField,
    validationRules,
    
    // Pre-configured schemas
    studentValidationSchema,
    teacherValidationSchema,
    
    // Server error handling
    mapServerErrors
  }
}

/**
 * Convenience hook for student form validation
 */
export function useStudentFormValidate() {
  const validation = useFormValidate()
  
  const validateStudent = (studentData) => {
    return validation.validateFields(studentData, validation.studentValidationSchema)
  }

  return {
    ...validation,
    validateStudent
  }
}

/**
 * Convenience hook for teacher form validation
 */
export function useTeacherFormValidate() {
  const validation = useFormValidate()
  
  const validateTeacher = (teacherData) => {
    return validation.validateFields(teacherData, validation.teacherValidationSchema)
  }

  return {
    ...validation,
    validateTeacher
  }
}
