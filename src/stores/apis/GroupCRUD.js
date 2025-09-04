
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
   * Fetches a single group by its ID with associated students
   * @param {string} groupId - The group's ID
   * @returns {Promise<Object>} Group object with students
   */
  async getGroupById(groupId) {
    try {
      const response = await api.get(`groups/get_group_by_id/${groupId}`)
      
      // Extract group data from response
      const groupData = response.data.group || response.data;
      
      // Process students data if available
      if (groupData.students && Array.isArray(groupData.students)) {
        // Create student_ids array for compatibility
        groupData.student_ids = groupData.students.map(student => student.id);
      }
      
      return {
        success: true,
        data: groupData,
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
   * GET GROUP STUDENTS
   * Fetches students for a specific group
   * @param {string} groupId - The group's ID
   * @returns {Promise<Array>} Array of students in the group
   */
  async getGroupStudents(groupId) {
    try {
      const response = await api.get(`groups/get_group_by_id/${groupId}`)
      const groupData = response.data.group || response.data;
      
      return {
        success: true,
        data: groupData.students || [],
        total: groupData.students ? groupData.students.length : 0,
        message: 'Group students fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: `Failed to fetch students for group ID: ${groupId}`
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
      console.log('Creating group with data:', groupData);
      
      // Clean up undefined values
      const cleanedData = { ...groupData };
      Object.keys(cleanedData).forEach(key => {
        if (cleanedData[key] === undefined || cleanedData[key] === null || cleanedData[key] === '') {
          delete cleanedData[key];
        }
      });
      
      console.log('Cleaned group data:', cleanedData);
      const response = await api.post('/groups/create_group', cleanedData)
      console.log('Group creation response:', response.data);
      return {
        success: true,
        data: response.data,
        message: 'Group created successfully'
      }
    } catch (error) {
      console.error('Group creation error:', error.response?.data || error.message);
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
      console.log('Creating group with students:', groupData);
      
      // Extract student IDs from students array
      const studentIds = groupData.students ? groupData.students.map(student => student.id) : []
      
      // Prepare group data for creation
      const groupToCreate = {
        name: groupData.name,
        program: groupData.program,
        department: groupData.department,
        section: groupData.section,
        semester: groupData.semester,
        description: groupData.description || '',
        academic_year: groupData.academic_year || new Date().getFullYear() + '-' + (new Date().getFullYear() + 1),
        
        // Include IDs for backend
        department_id: groupData.department_id,
        section_id: groupData.section_id || groupData.sub_department_id, // Try both field names
        program_id: groupData.program_id,
        
        // Remove any undefined or null values
      }

      // Clean up undefined values
      Object.keys(groupToCreate).forEach(key => {
        if (groupToCreate[key] === undefined || groupToCreate[key] === null || groupToCreate[key] === '') {
          delete groupToCreate[key];
        }
      });

      console.log('Prepared group data:', groupToCreate);

      // Create the group first
      const response = await api.post('/groups/create_group', groupToCreate)
      
      if (response.data && studentIds.length > 0) {
        // If group was created successfully and we have students, assign them
        const groupId = response.data.id || response.data.group?.id || response.data.data?.id;
        console.log('Group created with ID:', groupId, 'Now assigning students:', studentIds);
        
        if (groupId) {
          try {
            // Use the assign_multiple_users endpoint to add students
            await api.post(`/groups/assign_multiple_users`, {
              group_id: groupId,
              id: studentIds
            });
            console.log('Students assigned successfully');
          } catch (assignError) {
            console.warn('Group created but failed to assign students:', assignError);
            // Don't fail the whole operation if group was created
          }
        } else {
          console.warn('Group created but no ID found in response, cannot assign students');
        }
      }

      return {
        success: true,
        data: response.data,
        message: studentIds.length > 0 
          ? `Group created successfully with ${studentIds.length} students` 
          : 'Group created successfully'
      }
    } catch (error) {
      console.error('Failed to create group with students:', error);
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
   * ASSIGN MULTIPLE USERS TO GROUP
   * Uses the assign_multiple_users endpoint to add students to a group
   * @param {string} groupId - The group's ID
   * @param {Array<string>} userIds - Array of user/student IDs to assign
   * @returns {Promise<Object>} Assignment result
   */
  async assignMultipleUsers(groupId, userIds) {
    try {
      const response = await api.post('/groups/assign_students', {
        group_id: groupId,
        id: userIds
      });
      
      return {
        success: true,
        data: response.data,
        message: `Successfully assigned ${userIds.length} students to group`
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to assign students to group: ${groupId}`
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
      // Use the new assignMultipleUsers function
      return await this.assignMultipleUsers(groupId, studentIds);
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
      const response = await api.patch(`/groups/remove_student_from_group/${groupId}`, { student_ids: studentIds })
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
  getGroupStudents,
  createGroup,
  createGroupWithStudents,
  updateGroup,
  assignMultipleUsers,
  addStudentsToGroup,
  removeStudentsFromGroup,
  deleteGroup,
  searchGroups,
  getGroupsByDepartment
} = GroupCRUD

// Export default
export default GroupCRUD
