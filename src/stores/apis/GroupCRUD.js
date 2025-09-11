
import api from './axios.js'

// Use the backend API endpoint for groups (adjust as needed for your backend)
const GROUPS_ENDPOINT = '/groups';

// Helper function to resolve user_id from student data (similar to StudentCRUD)
function resolveUserId(target) {
  if (typeof target === 'string' || typeof target === 'number') {
    return target; // Assume it's already a user_id
  }
  if (typeof target === 'object' && target !== null) {
    return target.user_id ?? target.id ?? null;
  }
  return null;
}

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
    let requestData = null; // Store request data for error logging
    try {
      console.log('Creating group with students:', groupData);
      
      // Extract student user_ids from students array using the helper function
      const studentUserIds = groupData.students ? groupData.students.map(resolveUserId).filter(id => id !== null) : []
      console.log('Extracted user IDs:', studentUserIds);
      
      // Prepare group data for creation
      const groupToCreate = {
        // Use backend expected field names
        group_name: groupData.name,           // Backend might expect 'group_name'
        name: groupData.name,                 // Also include 'name' as fallback
        program: groupData.program,
        program_name: groupData.program,      // Backend might expect 'program_name'
        department: groupData.department,
        department_name: groupData.department, // Backend might expect 'department_name'
        section: groupData.section,
        section_name: groupData.section,      // Backend might expect 'section_name'
        semester: groupData.semester,
        semester_id: groupData.semester,      // Backend expects semester_id
        description: groupData.description || '',
        academic_year: groupData.academic_year || new Date().getFullYear() + '-' + (new Date().getFullYear() + 1),
        
        // Include IDs for backend
        department_id: groupData.department_id,
        section_id: groupData.section_id || groupData.sub_department_id, // Try both field names
        sub_department_id: groupData.section_id || groupData.sub_department_id, // Backend might expect this
        program_id: groupData.program_id,
        
        // Include user_ids array directly in the request
        user_ids: studentUserIds
      }

      // Clean up undefined values (but keep empty strings for debugging)
      const cleanedData = { ...groupToCreate };
      Object.keys(cleanedData).forEach(key => {
        if (cleanedData[key] === undefined || cleanedData[key] === null) {
          delete cleanedData[key];
        }
        // Don't delete empty strings initially - let backend handle validation
      });

      // Store for error logging
      requestData = cleanedData;

      console.log('Prepared group data with user_ids:', cleanedData);
      console.log('Number of user_ids:', studentUserIds.length);
      
      // Validate required fields before sending
      if (!cleanedData.name && !cleanedData.group_name) {
        console.error('Missing group name field');
        return {
          success: false,
          data: null,
          error: 'Group name is required',
          message: 'Group name is required'
        };
      }

      if (!cleanedData.semester_id && !cleanedData.semester) {
        console.error('Missing semester field');
        return {
          success: false,
          data: null,
          error: 'Semester is required',
          message: 'Semester is required'
        };
      }

      // Create the group with students using the specific endpoint
      const response = await api.post('/groups/create_new_group_add_student', cleanedData)
      console.log('Group creation response:', response.data);

      return {
        success: true,
        data: response.data,
        message: studentUserIds.length > 0 
          ? `Group created successfully with ${studentUserIds.length} students` 
          : 'Group created successfully'
      }
    } catch (error) {
      console.error('Failed to create group with students:', error);
      console.error('Error details:', error.response?.data);
      console.error('Full error response:', error.response);
      console.error('Request data that was sent:', requestData);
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
   * Uses the assign_students endpoint to add students to a group
   * @param {string} groupId - The group's ID
   * @param {Array<string|Object>} students - Array of user/student IDs or student objects to assign
   * @returns {Promise<Object>} Assignment result
   */
  async assignMultipleUsers(groupId, students) {
    try {
      // Convert all students to user_ids using the helper function
      const userIds = students.map(resolveUserId).filter(id => id !== null);
      
      if (userIds.length === 0) {
        return {
          success: false,
          data: null,
          error: 'No valid user IDs found in provided student data',
          message: 'Could not resolve user IDs from provided student data'
        };
      }

      console.log('Assigning students to group:', { groupId, userIds });

      const response = await api.post('/groups/assign_multiple_users', {
        group_id: groupId,
        user_ids: userIds
      });
      
      return {
        success: true,
        data: response.data,
        message: `Successfully assigned ${userIds.length} students to group`
      }
    } catch (error) {
      console.error('Error assigning students to group:', error.response?.data || error.message);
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
   * @param {Array<string|Object>} students - Array of student IDs or student objects to add
   * @returns {Promise<Object>} Updated group object
   */
  async addStudentsToGroup(groupId, students) {
    try {
      // Use the assignMultipleUsers function with proper user ID resolution
      return await this.assignMultipleUsers(groupId, students);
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
   * Removes students from a group using user_id and group_id
   * @param {string} groupId - The group's ID
   * @param {Array<string|Object>} students - Array of student IDs, user_ids, or student objects to remove
   * @returns {Promise<Object>} Updated group object
   */
  async removeStudentsFromGroup(groupId, students) {
    try {
      // Helper function to resolve user_id from student data
      const resolveUserId = (student) => {
        if (typeof student === 'string' || typeof student === 'number') {
          return student; // Assume it's already a user_id
        }
        if (typeof student === 'object' && student !== null) {
          return student.user_id ?? student.id ?? null;
        }
        return null;
      };

      // Convert all students to user_ids
      const userIds = students.map(resolveUserId).filter(id => id !== null);
      
      if (userIds.length === 0) {
        return {
          success: false,
          data: null,
          error: 'No valid user IDs found in provided student data',
          message: 'Could not resolve user IDs from provided student data'
        };
      }

      console.log('Removing students from group:', { groupId, userIds });

      // Make individual API calls for each student (backend expects individual requests)
      const removePromises = userIds.map(userId => 
        api.delete('/groups/remove_student_from_group', {
          data: {
            user_id: userId,
            group_id: groupId
          }
        })
      );

      await Promise.all(removePromises);
      
      return {
        success: true,
        data: null,
        message: `Successfully removed ${userIds.length} student(s) from group`
      }
    } catch (error) {
      console.error('Error removing students from group:', error.response?.data || error.message);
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
