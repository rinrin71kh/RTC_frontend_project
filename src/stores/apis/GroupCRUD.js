
import api from './axios.js'

// Use the backend API endpoint for groups (adjust as needed for your backend)
const GROUPS_ENDPOINT = '/groups';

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
      const response = await api.get('/groups/get_all_groups', { params })
      return {
        success: true,
        data: response.data.groups.data,
        total: response.data.groups.total,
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
      const response = await api.get(`/groups/${groupId}`)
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
      const response = await api.post(GROUPS_ENDPOINT, groupData)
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
      const response = await api.put(`/groups/update_group/${groupId}`, updateData)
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
      const response = await api.patch(`/groups/assign_multiple_users/add_students/${groupId}`, { student_ids: studentIds })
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
      const response = await api.patch(`/groups/remove_multiple_from_group/remove_students/${groupId}`, { student_ids: studentIds })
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
  // No updateStudentsGroup needed; handled by backend endpoints

  /**
   * DELETE GROUP
   * Deletes a group record
   * @param {string} groupId - The group's ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deleteGroup(groupId) {
    try {
      await api.delete(`/groups/delete_group/${groupId}`)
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
      const response = await api.get('/groups/search_groups', { params: searchCriteria })
      return {
        success: true,
        data: response.data.groups.data,
        total: response.data.groups.total,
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
      const response = await api.get('/groups/filter_group_by_department', {
        params: { department }
      })
      return {
        success: true,
        data: response.data.groups,
        total: response.data.groups.length,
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
