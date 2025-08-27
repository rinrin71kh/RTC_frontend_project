
import api from './axios.js'

// Use the backend API endpoint for students (adjust as needed for your backend)
const STUDENTS_ENDPOINT = '/students';
const AUTH_ENDPOINT = '/auth'

// generate a temporary password if your backend requires it
function randomTempPassword() {
  return 'Temp@' + Math.random().toString(36).slice(2, 8)
}


/**
 * Map the UI form model (newStudent) to the backend /auth/register schema.
 * Anything your UI doesn't collect is set to null / sensible defaults.
 */
function buildRegisterPayload(s) {
  return {
    // collected by UI
    name: s?.latin_name || null,
    latin_name: s?.latin_name || null,
    khmer_name: s?.khmer_name || null,
    gender: s?.gender || null,
    date_of_birth: s?.date_of_birth || null,
    email: s?.email || null,
    phone_number: s?.phone || null,

    // academic
    // degree: s?.program || null,
    // branch: s?.section || null,
    // academic_year: s?.academic_year || null,
    // department_id: null,
    // sub_department_id: null,

    department_id: department || null,
    sub_department_id: section || null,
    

    // media
    profile_picture: s?.photo_url || null,
    file: null, // you're not uploading a file yet

    // required by backend but not in UI
    password: randomTempPassword(),
    khmer_first_name: null,
    khmer_last_name: null,
    address: null,
    origin: null,
    special: false,
    bio: null,
    guardian: null,
    high_school: null,
    mcs_no: null,
    can_id: null,
    bac_grade: null,
    bac_from: null,
    bac_program: null,
    option: null,
    history: null,
    redoubles: [],
    scholarships: null,
    grade: null,
    is_radie: false,
    current_address: null,
    father_name: null,
    father_phone: null,
    mother_name: null,
    mother_phone: null,

    // fixed keys expected by backend
    id_prefix: 'e',
    role_key: 'Student',
  }
}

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
      const response = await api.get('/students', { params })
      return {
        success: true,
        data: response.data.students,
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
      const response = await api.get(`/students/user/${studentId}`)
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
  async createStudent(formModel) {
    try {
      // Generate new ID (you might want to implement a better ID generation strategy)
      // Backend should handle ID generation, so just send studentData
      const payload = buildRegisterPayload(formModel)
      // const response = await api.post(`/auth/register`, studentData)
      const response = await api.post(`${AUTH_ENDPOINT}/register`, payload)
      return {
        success: true,
        data: response.data,
        message: 'Student created successfully'
      }
    } catch (error) {
      console.error('Create Student Error:', error.response?.data || error.message);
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
  const response = await api.put(`/auth/update_user/${studentId}`, updateData)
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
  const response = await api.patch(`/auth/update_user/${studentId}`, patchData)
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
  await api.delete(`/users/remove_user_role/${studentId}`)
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

  const response = await api.get(STUDENTS_ENDPOINT, { params })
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

  const response = await api.get(`/students/paginate`, { params })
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
      const response = await api.get(STUDENTS_ENDPOINT, {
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
      const response = await api.get(STUDENTS_ENDPOINT, {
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
        api.delete(`${STUDENTS_ENDPOINT}/${id}`)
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
  const response = await api.patch(`${STUDENTS_ENDPOINT}/${studentId}`, { active })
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
