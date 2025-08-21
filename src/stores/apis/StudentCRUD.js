import axios from 'axios'

// Base API configuration
const API_BASE_URL = 'http://localhost:3000'
const STUDENTS_ENDPOINT = '/users' // Since your data is under "users" key in db.json

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for debugging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('❌ Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error('❌ Response Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

/**
 * Student CRUD Operations API
 */
export const StudentCRUD = {
  
  /**
   * GET ALL STUDENTS
   * Fetches all students from the database
   * @param {Object} params - Query parameters for filtering, sorting, pagination
   * @returns {Promise<Array>} Array of student objects
   */
  async getAllStudents(params = {}) {
    try {
      const response = await apiClient.get(STUDENTS_ENDPOINT, { params })
      return {
        success: true,
        data: response.data,
        total: response.data.length,
        message: 'Students fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: 'Failed to fetch students'
      }
    }
  },

  /**
   * GET STUDENT BY ID
   * Fetches a single student by their ID
   * @param {string} studentId - The student's ID
   * @returns {Promise<Object>} Student object
   */
  async getStudentById(studentId) {
    try {
      const response = await apiClient.get(`${STUDENTS_ENDPOINT}/${studentId}`)
      return {
        success: true,
        data: response.data,
        message: 'Student fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to fetch student with ID: ${studentId}`
      }
    }
  },

  /**
   * CREATE NEW STUDENT
   * Creates a new student record
   * @param {Object} studentData - Student data object
   * @returns {Promise<Object>} Created student object
   */
  async createStudent(studentData) {
    try {
      // Generate new ID (you might want to implement a better ID generation strategy)
      const existingStudents = await StudentCRUD.getAllStudents()
      const maxId = existingStudents.data.reduce((max, student) => {
        const currentId = parseInt(student.id)
        return currentId > max ? currentId : max
      }, 109842)
      
      const newStudent = {
        ...studentData,
        id: String(maxId + 1),
        idCard: `ID${String(maxId + 1).slice(-4)}`,
        active: true,
        isRadie: false
      }

      const response = await apiClient.post(STUDENTS_ENDPOINT, newStudent)
      return {
        success: true,
        data: response.data,
        message: 'Student created successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to create student'
      }
    }
  },

  /**
   * UPDATE STUDENT
   * Updates an existing student record
   * @param {string} studentId - The student's ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated student object
   */
  async updateStudent(studentId, updateData) {
    try {
      const response = await apiClient.put(`${STUDENTS_ENDPOINT}/${studentId}`, updateData)
      return {
        success: true,
        data: response.data,
        message: 'Student updated successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to update student with ID: ${studentId}`
      }
    }
  },

  /**
   * PATCH STUDENT
   * Partially updates a student record
   * @param {string} studentId - The student's ID
   * @param {Object} patchData - Partial data to update
   * @returns {Promise<Object>} Updated student object
   */
  async patchStudent(studentId, patchData) {
    try {
      const response = await apiClient.patch(`${STUDENTS_ENDPOINT}/${studentId}`, patchData)
      return {
        success: true,
        data: response.data,
        message: 'Student updated successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to update student with ID: ${studentId}`
      }
    }
  },

  /**
   * DELETE STUDENT
   * Deletes a student record
   * @param {string} studentId - The student's ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deleteStudent(studentId) {
    try {
      await apiClient.delete(`${STUDENTS_ENDPOINT}/${studentId}`)
      return {
        success: true,
        data: null,
        message: 'Student deleted successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to delete student with ID: ${studentId}`
      }
    }
  },

  /**
   * SEARCH STUDENTS
   * Searches students by various criteria
   * @param {Object} searchCriteria - Search parameters
   * @returns {Promise<Array>} Array of matching students
   */
  async searchStudents(searchCriteria) {
    try {
      const params = {}
      
      // Build query parameters for json-server
      if (searchCriteria.q) {
        params.q = searchCriteria.q // Full-text search
      }
      if (searchCriteria.department) {
        params.department = searchCriteria.department
      }
      if (searchCriteria.section) {
        params.section = searchCriteria.section
      }
      if (searchCriteria.gender) {
        params.gender = searchCriteria.gender
      }
      if (searchCriteria.grade) {
        params.grade = searchCriteria.grade
      }
      if (searchCriteria.academicYear) {
        params.academicYear = searchCriteria.academicYear
      }

      const response = await apiClient.get(STUDENTS_ENDPOINT, { params })
      return {
        success: true,
        data: response.data,
        total: response.data.length,
        message: 'Search completed successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: 'Search failed'
      }
    }
  },

  /**
   * GET STUDENTS WITH PAGINATION
   * Fetches students with pagination support
   * @param {number} page - Page number (1-based)
   * @param {number} limit - Number of items per page
   * @param {Object} filters - Additional filters
   * @returns {Promise<Object>} Paginated students data
   */
  async getStudentsPaginated(page = 1, limit = 25, filters = {}) {
    try {
      const params = {
        _page: page,
        _limit: limit,
        ...filters
      }

      const response = await apiClient.get(STUDENTS_ENDPOINT, { params })
      const totalCount = parseInt(response.headers['x-total-count'] || response.data.length)
      
      return {
        success: true,
        data: response.data,
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasNext: page < Math.ceil(totalCount / limit),
          hasPrev: page > 1
        },
        message: 'Students fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        pagination: null,
        error: error.response?.data || error.message,
        message: 'Failed to fetch paginated students'
      }
    }
  },

  /**
   * GET STUDENTS BY DEPARTMENT
   * Fetches students filtered by department
   * @param {string} department - Department name
   * @returns {Promise<Array>} Array of students in the department
   */
  async getStudentsByDepartment(department) {
    try {
      const response = await apiClient.get(STUDENTS_ENDPOINT, {
        params: { department }
      })
      return {
        success: true,
        data: response.data,
        total: response.data.length,
        message: `Students from ${department} department fetched successfully`
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: `Failed to fetch students from ${department} department`
      }
    }
  },

  /**
   * GET STUDENTS BY SECTION
   * Fetches students filtered by section
   * @param {string} section - Section name
   * @returns {Promise<Array>} Array of students in the section
   */
  async getStudentsBySection(section) {
    try {
      const response = await apiClient.get(STUDENTS_ENDPOINT, {
        params: { section }
      })
      return {
        success: true,
        data: response.data,
        total: response.data.length,
        message: `Students from ${section} section fetched successfully`
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: `Failed to fetch students from ${section} section`
      }
    }
  },

  /**
   * BULK DELETE STUDENTS
   * Deletes multiple students by their IDs
   * @param {Array<string>} studentIds - Array of student IDs
   * @returns {Promise<Object>} Bulk deletion result
   */
  async bulkDeleteStudents(studentIds) {
    try {
      const deletePromises = studentIds.map(id => 
        apiClient.delete(`${STUDENTS_ENDPOINT}/${id}`)
      )
      
      await Promise.all(deletePromises)
      
      return {
        success: true,
        data: null,
        deletedCount: studentIds.length,
        message: `Successfully deleted ${studentIds.length} students`
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to delete some or all students'
      }
    }
  },

  /**
   * UPDATE STUDENT STATUS
   * Updates student active status
   * @param {string} studentId - The student's ID
   * @param {boolean} active - Active status
   * @returns {Promise<Object>} Updated student object
   */
  async updateStudentStatus(studentId, active) {
    try {
      const response = await apiClient.patch(`${STUDENTS_ENDPOINT}/${studentId}`, { active })
      return {
        success: true,
        data: response.data,
        message: `Student status updated to ${active ? 'active' : 'inactive'}`
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to update student status'
      }
    }
  }
}

// Export individual functions for convenience
export const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent,
  searchStudents,
  getStudentsPaginated,
  getStudentsByDepartment,
  getStudentsBySection,
  bulkDeleteStudents,
  updateStudentStatus
} = StudentCRUD

// Export default
export default StudentCRUD
