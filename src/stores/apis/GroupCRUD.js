import axios from 'axios'

// Base API configuration
const API_BASE_URL = 'http://localhost:3000'
const GROUPS_ENDPOINT = '/groups' // Groups endpoint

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
 * Group CRUD Operations API
 */
export const GroupCRUD = {

  /**
   * GET ALL GROUPS
   * Fetches all groups from the database
   * @param {Object} params - Query parameters for filtering, sorting, pagination
   * @returns {Promise<Array>} Array of group objects
   */
  async getAllGroups(params = {}) {
    try {
      const response = await apiClient.get(GROUPS_ENDPOINT, { params })
      return {
        success: true,
        data: response.data,
        total: response.data.length,
        message: 'Groups fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: 'Failed to fetch groups'
      }
    }
  },

  /**
   * GET GROUP BY ID
   * Fetches a single group by its ID
   * @param {string} groupId - The group's ID
   * @returns {Promise<Object>} Group object
   */
  async getGroupById(groupId) {
    try {
      const response = await apiClient.get(`${GROUPS_ENDPOINT}/${groupId}`)
      return {
        success: true,
        data: response.data,
        message: 'Group fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to fetch group with ID: ${groupId}`
      }
    }
  },

  /**
   * CREATE NEW GROUP
   * Creates a new group record
   * @param {Object} groupData - Group data object
   * @returns {Promise<Object>} Created group object
   */
  async createGroup(groupData) {
    try {
      // Generate new ID (you might want to implement a better ID generation strategy)
      const existingGroups = await GroupCRUD.getAllGroups()
      const maxId = existingGroups.data.reduce((max, group) => {
        const currentId = parseInt(group.id.replace('G', ''))
        return currentId > max ? currentId : max
      }, 0)
      
      const newGroup = {
        ...groupData,
        id: `G${String(maxId + 1).padStart(3, '0')}`,
        status: 'Active',
        student_ids: groupData.student_ids || [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const response = await apiClient.post(GROUPS_ENDPOINT, newGroup)
      return {
        success: true,
        data: response.data,
        message: 'Group created successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to create group'
      }
    }
  },

  /**
   * CREATE GROUP WITH STUDENTS
   * Creates a new group and adds students to it
   * @param {Object} groupData - Group data with students
   * @returns {Promise<Object>} Created group object
   */
  async createGroupWithStudents(groupData) {
    try {
      // Extract student IDs from students array
      const studentIds = groupData.students ? groupData.students.map(student => student.id) : []
      
      // Prepare group data
      const groupToCreate = {
        name: groupData.name,
        program: groupData.program,
        department: groupData.department,
        section: groupData.section,
        shift: groupData.shift,
        description: groupData.description || '',
        academic_year: groupData.academic_year || '2024-2025',
        student_ids: studentIds
      }

      // Create the group
      const result = await GroupCRUD.createGroup(groupToCreate)
      
      if (result.success) {
        // Update students to add group reference
        await GroupCRUD.updateStudentsGroup(studentIds, result.data.id)
      }

      return result
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to create group with students'
      }
    }
  },

  /**
   * UPDATE GROUP
   * Updates an existing group record
   * @param {string} groupId - The group's ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated group object
   */
  async updateGroup(groupId, updateData) {
    try {
      const response = await apiClient.put(`${GROUPS_ENDPOINT}/${groupId}`, {
        ...updateData,
        updated_at: new Date().toISOString()
      })
      return {
        success: true,
        data: response.data,
        message: 'Group updated successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to update group with ID: ${groupId}`
      }
    }
  },

  /**
   * ADD STUDENTS TO GROUP
   * Adds students to an existing group
   * @param {string} groupId - The group's ID
   * @param {Array<string>} studentIds - Array of student IDs to add
   * @returns {Promise<Object>} Updated group object
   */
  async addStudentsToGroup(groupId, studentIds) {
    try {
      // First get the current group
      const groupResult = await GroupCRUD.getGroupById(groupId)
      if (!groupResult.success) {
        return groupResult
      }

      const currentGroup = groupResult.data
      const updatedStudentIds = [...new Set([...currentGroup.student_ids, ...studentIds])] // Remove duplicates

      // Update the group with new student IDs
      const response = await apiClient.patch(`${GROUPS_ENDPOINT}/${groupId}`, {
        student_ids: updatedStudentIds,
        updated_at: new Date().toISOString()
      })

      // Update students to add group reference
      await GroupCRUD.updateStudentsGroup(studentIds, groupId)

      return {
        success: true,
        data: response.data,
        message: 'Students added to group successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to add students to group: ${groupId}`
      }
    }
  },

  /**
   * REMOVE STUDENTS FROM GROUP
   * Removes students from a group
   * @param {string} groupId - The group's ID
   * @param {Array<string>} studentIds - Array of student IDs to remove
   * @returns {Promise<Object>} Updated group object
   */
  async removeStudentsFromGroup(groupId, studentIds) {
    try {
      // First get the current group
      const groupResult = await GroupCRUD.getGroupById(groupId)
      if (!groupResult.success) {
        return groupResult
      }

      const currentGroup = groupResult.data
      const updatedStudentIds = currentGroup.student_ids.filter(id => !studentIds.includes(id))

      // Update the group
      const response = await apiClient.patch(`${GROUPS_ENDPOINT}/${groupId}`, {
        student_ids: updatedStudentIds,
        updated_at: new Date().toISOString()
      })

      // Update students to remove group reference
      await GroupCRUD.updateStudentsGroup(studentIds, null)

      return {
        success: true,
        data: response.data,
        message: 'Students removed from group successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to remove students from group: ${groupId}`
      }
    }
  },

  /**
   * UPDATE STUDENTS GROUP REFERENCE
   * Helper function to update students' group field
   * @param {Array<string>} studentIds - Array of student IDs
   * @param {string|null} groupId - Group ID to assign (or null to remove)
   * @returns {Promise<void>}
   */
  async updateStudentsGroup(studentIds, groupId) {
    try {
      const promises = studentIds.map(studentId => 
        axios.patch(`${API_BASE_URL}/users/${studentId}`, {
          group: groupId,
          updated_at: new Date().toISOString()
        })
      )
      
      await Promise.all(promises)
      console.log(`Updated ${studentIds.length} students with group: ${groupId}`)
    } catch (error) {
      console.error('Failed to update students group reference:', error)
    }
  },

  /**
   * DELETE GROUP
   * Deletes a group record
   * @param {string} groupId - The group's ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deleteGroup(groupId) {
    try {
      // First remove group reference from all students in this group
      const groupResult = await GroupCRUD.getGroupById(groupId)
      if (groupResult.success && groupResult.data.student_ids.length > 0) {
        await GroupCRUD.updateStudentsGroup(groupResult.data.student_ids, null)
      }

      await apiClient.delete(`${GROUPS_ENDPOINT}/${groupId}`)
      return {
        success: true,
        data: null,
        message: 'Group deleted successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to delete group with ID: ${groupId}`
      }
    }
  },

  /**
   * SEARCH GROUPS
   * Searches groups by various criteria
   * @param {Object} searchCriteria - Search parameters
   * @returns {Promise<Array>} Array of matching groups
   */
  async searchGroups(searchCriteria) {
    try {
      const params = {}
      
      // Build query parameters for json-server
      if (searchCriteria.q) {
        params.q = searchCriteria.q // Full-text search
      }
      if (searchCriteria.department) {
        params.department = searchCriteria.department
      }
      if (searchCriteria.program) {
        params.program = searchCriteria.program
      }
      if (searchCriteria.section) {
        params.section = searchCriteria.section
      }
      if (searchCriteria.shift) {
        params.shift = searchCriteria.shift
      }
      if (searchCriteria.academic_year) {
        params.academic_year = searchCriteria.academic_year
      }
      if (searchCriteria.status) {
        params.status = searchCriteria.status
      }

      const response = await apiClient.get(GROUPS_ENDPOINT, { params })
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
   * GET GROUPS BY DEPARTMENT
   * Fetches groups filtered by department
   * @param {string} department - Department name
   * @returns {Promise<Array>} Array of groups in the department
   */
  async getGroupsByDepartment(department) {
    try {
      const response = await apiClient.get(GROUPS_ENDPOINT, {
        params: { department }
      })
      return {
        success: true,
        data: response.data,
        total: response.data.length,
        message: `Groups from ${department} department fetched successfully`
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: `Failed to fetch groups from ${department} department`
      }
    }
  }
}

// Export individual functions for convenience
export const {
  getAllGroups,
  getGroupById,
  createGroup,
  createGroupWithStudents,
  updateGroup,
  addStudentsToGroup,
  removeStudentsFromGroup,
  deleteGroup,
  searchGroups,
  getGroupsByDepartment
} = GroupCRUD

// Export default
export default GroupCRUD
