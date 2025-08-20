import axios from 'axios'

// Base API configuration
const API_BASE_URL = 'http://localhost:3000'
const HODS_ENDPOINT = '/head-of-departments' // HODs endpoint - fixed to match db.json structure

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
 * HOD CRUD Operations API
 */
export const HODCRUD = {

  /**
   * GET ALL HODS
   * Fetches all HODs from the database
   * @param {Object} params - Query parameters for filtering, sorting, pagination
   * @returns {Promise<Array>} Array of HOD objects
   */
  async getAllHODs(params = {}) {
    try {
      console.log('📋 Fetching all HODs...')
      const response = await apiClient.get(HODS_ENDPOINT, { params })
      
      if (response.data) {
        console.log(`✅ Successfully fetched ${response.data.length} HODs`)
        return {
          success: true,
          data: response.data,
          message: 'HODs fetched successfully'
        }
      }
      
      throw new Error('No data received from server')
    } catch (error) {
      console.error('💥 Error fetching HODs:', error)
      return {
        success: false,
        data: [],
        error: error.message
      }
    }
  },

  /**
   * GET HOD BY ID
   * Fetches a single HOD by their ID
   * @param {string} hodId - The HOD's ID
   * @returns {Promise<Object>} HOD object
   */
  async getHODById(hodId) {
    try {
      console.log(`👤 Fetching HOD with ID: ${hodId}`)
      const response = await apiClient.get(`${HODS_ENDPOINT}/${hodId}`)
      
      if (response.data) {
        console.log(`✅ Successfully fetched HOD: ${response.data.full_name}`)
        return {
          success: true,
          data: response.data,
          message: 'HOD fetched successfully'
        }
      }
      
      throw new Error('HOD not found')
    } catch (error) {
      console.error(`💥 Error fetching HOD ${hodId}:`, error)
      return {
        success: false,
        data: null,
        error: error.message
      }
    }
  },

  /**
   * CREATE NEW HOD
   * Creates a new HOD record
   * @param {Object} hodData - HOD data object
   * @returns {Promise<Object>} Created HOD object
   */
  async createHOD(hodData) {
    try {
      console.log('➕ Creating new HOD:', hodData.full_name || hodData.latin_name)
      
      // Add timestamps
      const newHODData = {
        ...hodData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      const response = await apiClient.post(HODS_ENDPOINT, newHODData)
      
      if (response.data) {
        console.log(`✅ Successfully created HOD: ${response.data.full_name}`)
        return {
          success: true,
          data: response.data,
          message: 'HOD created successfully'
        }
      }
      
      throw new Error('Failed to create HOD')
    } catch (error) {
      console.error('💥 Error creating HOD:', error)
      return {
        success: false,
        data: null,
        error: error.message
      }
    }
  },

  /**
   * UPDATE HOD (Full Update)
   * Updates a HOD record completely
   * @param {string} hodId - The HOD's ID
   * @param {Object} hodData - Complete HOD data object
   * @returns {Promise<Object>} Updated HOD object
   */
  async updateHOD(hodId, hodData) {
    try {
      console.log(`✏️ Updating HOD ${hodId}:`, hodData.full_name || hodData.latin_name)
      
      // Add update timestamp
      const updatedHODData = {
        ...hodData,
        updated_at: new Date().toISOString()
      }
      
      const response = await apiClient.put(`${HODS_ENDPOINT}/${hodId}`, updatedHODData)
      
      if (response.data) {
        console.log(`✅ Successfully updated HOD: ${response.data.full_name}`)
        return {
          success: true,
          data: response.data,
          message: 'HOD updated successfully'
        }
      }
      
      throw new Error('Failed to update HOD')
    } catch (error) {
      console.error(`💥 Error updating HOD ${hodId}:`, error)
      return {
        success: false,
        data: null,
        error: error.message
      }
    }
  },

  /**
   * PATCH HOD (Partial Update)
   * Updates specific fields of a HOD record
   * @param {string} hodId - The HOD's ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object>} Updated HOD object
   */
  async patchHOD(hodId, updates) {
    try {
      console.log(`🔧 Patching HOD ${hodId} with:`, Object.keys(updates))
      
      // Add update timestamp
      const patchData = {
        ...updates,
        updated_at: new Date().toISOString()
      }
      
      const response = await apiClient.patch(`${HODS_ENDPOINT}/${hodId}`, patchData)
      
      if (response.data) {
        console.log(`✅ Successfully patched HOD: ${response.data.full_name}`)
        return {
          success: true,
          data: response.data,
          message: 'HOD updated successfully'
        }
      }
      
      throw new Error('Failed to patch HOD')
    } catch (error) {
      console.error(`💥 Error patching HOD ${hodId}:`, error)
      return {
        success: false,
        data: null,
        error: error.message
      }
    }
  },

  /**
   * DELETE HOD
   * Deletes a HOD record
   * @param {string} hodId - The HOD's ID
   * @returns {Promise<Object>} Success confirmation
   */
  async deleteHOD(hodId) {
    try {
      console.log(`🗑️ Deleting HOD ${hodId}`)
      const response = await apiClient.delete(`${HODS_ENDPOINT}/${hodId}`)
      
      console.log(`✅ Successfully deleted HOD ${hodId}`)
      return {
        success: true,
        data: { id: hodId },
        message: 'HOD deleted successfully'
      }
    } catch (error) {
      console.error(`💥 Error deleting HOD ${hodId}:`, error)
      return {
        success: false,
        data: null,
        error: error.message
      }
    }
  },

  /**
   * SEARCH HODS
   * Searches HODs by various criteria
   * @param {string} query - Search query
   * @param {Object} filters - Additional filters
   * @returns {Promise<Array>} Array of matching HOD objects
   */
  async searchHODs(query, filters = {}) {
    try {
      console.log(`🔍 Searching HODs with query: "${query}"`)
      const params = {
        q: query,
        ...filters
      }
      
      const response = await apiClient.get(HODS_ENDPOINT, { params })
      
      if (response.data) {
        const results = response.data.filter(hod => {
          const searchFields = [
            hod.full_name,
            hod.latin_name,
            hod.khmer_name,
            hod.email,
            hod.employee_id,
            hod.department,
            hod.position
          ].filter(Boolean)
          
          return searchFields.some(field => 
            field.toLowerCase().includes(query.toLowerCase())
          )
        })
        
        console.log(`✅ Found ${results.length} HODs matching "${query}"`)
        return {
          success: true,
          data: results,
          message: `Found ${results.length} HODs`
        }
      }
      
      throw new Error('Search failed')
    } catch (error) {
      console.error('💥 Error searching HODs:', error)
      return {
        success: false,
        data: [],
        error: error.message
      }
    }
  },

  /**
   * GET HODS PAGINATED
   * Fetches HODs with pagination
   * @param {number} page - Page number (1-based)
   * @param {number} limit - Items per page
   * @param {Object} filters - Additional filters
   * @returns {Promise<Object>} Paginated HOD data
   */
  async getHODsPaginated(page = 1, limit = 25, filters = {}) {
    try {
      console.log(`📄 Fetching HODs page ${page} (limit: ${limit})`)
      const params = {
        _page: page,
        _limit: limit,
        ...filters
      }
      
      const response = await apiClient.get(HODS_ENDPOINT, { params })
      
      if (response.data) {
        const totalCount = parseInt(response.headers['x-total-count'] || response.data.length)
        const totalPages = Math.ceil(totalCount / limit)
        
        console.log(`✅ Fetched page ${page}/${totalPages} (${response.data.length} HODs)`)
        return {
          success: true,
          data: {
            hods: response.data,
            pagination: {
              currentPage: page,
              totalPages,
              totalCount,
              limit,
              hasNext: page < totalPages,
              hasPrev: page > 1
            }
          },
          message: 'HODs fetched successfully'
        }
      }
      
      throw new Error('Pagination failed')
    } catch (error) {
      console.error('💥 Error fetching paginated HODs:', error)
      return {
        success: false,
        data: { hods: [], pagination: null },
        error: error.message
      }
    }
  },

  /**
   * GET HODS BY DEPARTMENT
   * Fetches HODs filtered by department
   * @param {string} department - Department name
   * @returns {Promise<Array>} Array of HOD objects
   */
  async getHODsByDepartment(department) {
    try {
      console.log(`🏢 Fetching HODs for department: ${department}`)
      const params = { department }
      const response = await apiClient.get(HODS_ENDPOINT, { params })
      
      if (response.data) {
        console.log(`✅ Found ${response.data.length} HODs in ${department}`)
        return {
          success: true,
          data: response.data,
          message: `Found ${response.data.length} HODs in ${department}`
        }
      }
      
      throw new Error('Department filter failed')
    } catch (error) {
      console.error(`💥 Error fetching HODs for ${department}:`, error)
      return {
        success: false,
        data: [],
        error: error.message
      }
    }
  },

  /**
   * BULK DELETE HODS
   * Deletes multiple HODs at once
   * @param {Array} hodIds - Array of HOD IDs to delete
   * @returns {Promise<Object>} Bulk delete results
   */
  async bulkDeleteHODs(hodIds) {
    try {
      console.log(`🗑️ Bulk deleting ${hodIds.length} HODs`)
      const deletePromises = hodIds.map(id => this.deleteHOD(id))
      const results = await Promise.allSettled(deletePromises)
      
      const successful = results.filter(r => r.status === 'fulfilled' && r.value.success)
      const failed = results.filter(r => r.status === 'rejected' || !r.value.success)
      
      console.log(`✅ Bulk delete completed: ${successful.length} successful, ${failed.length} failed`)
      return {
        success: failed.length === 0,
        data: {
          successful: successful.length,
          failed: failed.length,
          deletedIds: hodIds.slice(0, successful.length)
        },
        message: `Deleted ${successful.length}/${hodIds.length} HODs`
      }
    } catch (error) {
      console.error('💥 Error in bulk delete:', error)
      return {
        success: false,
        data: { successful: 0, failed: hodIds.length },
        error: error.message
      }
    }
  },

  /**
   * UPDATE HOD STATUS
   * Updates HOD status (Active/Inactive/etc.)
   * @param {string} hodId - The HOD's ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated HOD object
   */
  async updateHODStatus(hodId, status) {
    try {
      console.log(`🔄 Updating HOD ${hodId} status to: ${status}`)
      return await this.patchHOD(hodId, { status })
    } catch (error) {
      console.error(`💥 Error updating HOD ${hodId} status:`, error)
      return {
        success: false,
        data: null,
        error: error.message
      }
    }
  }
}

// Export individual functions for convenience
export const {
  getAllHODs,
  getHODById,
  createHOD,
  updateHOD,
  patchHOD,
  deleteHOD,
  searchHODs,
  getHODsPaginated,
  getHODsByDepartment,
  bulkDeleteHODs,
  updateHODStatus
} = HODCRUD

// Export default
export default HODCRUD
