
import api from './axios.js'

// Use the backend API endpoint for students (adjust as needed for your backend)
const STUDENTS_ENDPOINT = '/students';
const AUTH_ENDPOINT = '/auth';

// generate a temporary password if your backend requires it
function randomTempPassword() {
  return 'Temp@' + Math.random().toString(36).slice(2, 8)
}

// Small helper
function resolveUserId(target) {
  if (typeof target === 'object' && target !== null) {
    return target.user_id ?? target.id ?? null
  }
  return target ?? null
}


/**
 * Map the UI form model (newStudent) to the backend /auth/register schema.
 * Anything your UI doesn't collect is set to null / sensible defaults.
 */
function buildRegisterPayload(s) {
  return {
    // collected by UI
    name: s?.latin_name ?? null,             // alias for backend
    latin_name: s?.latin_name ?? null,
    khmer_name: s?.khmer_name ?? null,
    khmer_first_name: s?.khmer_first_name ?? null,
    khmer_last_name: s?.khmer_last_name ?? null,
    gender: s?.gender ?? null,
    date_of_birth: s?.date_of_birth ?? null,
    email: s?.email ?? null,
    phone_number: s?.phone_number ?? null,    // Changed from phone to phone_number
    department_id: s?.department_id ?? null,  // Changed from department
    sub_department_id: s?.sub_department_id ?? null, // Changed from section

    // academic
    degree: s?.program ?? null,
    program_id: s?.program_id ?? null,
    branch: s?.branch ?? null,
    academic_year: s?.academic_year ?? null,

    // media (handle file separately in createStudent)
    file: s?.file ?? null, // Keep file reference for FormData handling
    
    // required by backend but not in UI → safe defaults
    password: randomTempPassword(),
    address: s?.current_address ?? null,
    origin: s?.origin ?? null,
    special: false,
    bio: s?.bio ?? null,
    guardian: s?.guardian ?? null,
    high_school: s?.high_school ?? null,
    mcs_no: s?.mcs_no ?? null,
    can_id: s?.can_id ?? null,
    bac_grade: s?.bac_grade ?? null,
    bac_from: s?.bac_from ?? null,
    bac_program: s?.bac_program ?? null,
    option: null,
    history: s?.history ?? null,
    redoubles: Array.isArray(s?.redoubles) ? s.redoubles : [],
    scholarships: s?.scholarships ?? null,
    grade: s?.grade ?? null,
    is_radie: s?.is_radie ?? false,
    current_address: s?.current_address ?? null,
    father_name: s?.father_name ?? null,
    father_phone: s?.father_phone ?? null,
    mother_name: s?.mother_name ?? null,
    mother_phone: s?.mother_phone ?? null,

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
      const students = response.data.students || [];
      
      // Transform the data to match the table columns and flatten nested structure
      const transformedStudents = students.map(student => {
        // Handle nested user_detail structure
        const userDetail = student.user_detail || {};
        
        return {
          // Main user fields
          user_id: student.user_id,
          id: student.id,
          name: student.name,
          email: student.email,
          
          // Flattened user_detail fields
          id_card: userDetail.id_card || student.id_card,
          khmer_name: userDetail.khmer_name || student.khmer_name || `${userDetail.khmer_first_name || ''} ${userDetail.khmer_last_name || ''}`.trim(),
          latin_name: userDetail.latin_name || student.latin_name,
          gender: userDetail.gender || student.gender,
          date_of_birth: userDetail.date_of_birth || student.date_of_birth,
          phone_number: userDetail.phone_number || student.phone_number,
          department_id: userDetail.department_id || student.department_id,
          sub_department_id: userDetail.sub_department_id || student.sub_department_id,
          degree: userDetail.degree || student.degree,
          grade: userDetail.grade || student.grade,
          program_id: userDetail.program_id || student.program_id,
          is_active: userDetail.is_active || student.is_active,
          profile_picture: userDetail.profile_picture || student.profile_picture,
          
          // Keep the full nested structure for compatibility
          user_detail: userDetail,
          roles: student.roles || []
        };
      });

      return {
        success: true,
        data: transformedStudents,
        total: students.length,
        message: response.data.message || 'Students fetched successfully'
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
      const student = response.data.data || response.data;
      
      // Handle nested structure if present
      const userDetail = student.user_detail || {};
      
      const transformedStudent = {
        // Main user fields
        user_id: student.user_id,
        id: student.id,
        name: student.name,
        email: student.email,
        
        // Flattened user_detail fields
        id_card: userDetail.id_card || student.id_card,
        khmer_name: userDetail.khmer_name || student.khmer_name,
        latin_name: userDetail.latin_name || student.latin_name,
        gender: userDetail.gender || student.gender,
        date_of_birth: userDetail.date_of_birth || student.date_of_birth,
        phone_number: userDetail.phone_number || student.phone_number,
        department_id: userDetail.department_id || student.department_id,
        sub_department_id: userDetail.sub_department_id || student.sub_department_id,
        degree: userDetail.degree || student.degree,
        grade: userDetail.grade || student.grade,
        program_id: userDetail.program_id || student.program_id,
        is_active: userDetail.is_active || student.is_active,
        profile_picture: userDetail.profile_picture || student.profile_picture,
        
        // Additional fields from user_detail
        khmer_first_name: userDetail.khmer_first_name,
        khmer_last_name: userDetail.khmer_last_name,
        address: userDetail.address,
        origin: userDetail.origin,
        bio: userDetail.bio,
        guardian: userDetail.guardian,
        high_school: userDetail.high_school,
        mcs_no: userDetail.mcs_no,
        can_id: userDetail.can_id,
        bac_grade: userDetail.bac_grade,
        bac_from: userDetail.bac_from,
        bac_program: userDetail.bac_program,
        option: userDetail.option,
        history: userDetail.history,
        redoubles: userDetail.redoubles,
        scholarships: userDetail.scholarships,
        branch: userDetail.branch,
        file: userDetail.file,
        is_radie: userDetail.is_radie,
        current_address: userDetail.current_address,
        father_name: userDetail.father_name,
        father_phone: userDetail.father_phone,
        mother_name: userDetail.mother_name,
        mother_phone: userDetail.mother_phone,
        
        // Keep the full nested structure for compatibility
        user_detail: userDetail,
        roles: student.roles || []
      };
      
      return {
        success: true,
        data: transformedStudent,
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
      const payload = buildRegisterPayload(formModel)
      
      console.log('🚀 Sending payload to backend:', payload)
      console.log('  - department_id:', payload.department_id)
      console.log('  - sub_department_id:', payload.sub_department_id)
      console.log('  - program_id:', payload.program_id)
      console.log('  - name:', payload.name)
      console.log('  - email:', payload.email)
      console.log('  - phone_number:', payload.phone_number)
      console.log('  - has file:', !!payload.file)
      console.log('  - profile_picture:', payload.profile_picture)
      
      // If there's a file, use FormData for multipart upload
      if (payload.file && payload.file instanceof File) {
        console.log('📁 Creating FormData for file upload...')
        const formData = new FormData()
        
        // Add all fields to FormData
        Object.keys(payload).forEach(key => {
          if (key === 'file') {
            // Add file as profile_picture (backend expects this field name)
            console.log('Adding file as profile_picture:', payload.file.name)
            formData.append('profile_picture', payload.file)
          } else if (payload[key] !== null && payload[key] !== undefined && key !== 'profile_picture') {
            // Don't double-add profile_picture
            formData.append(key, payload[key])
          }
        })
        
        // Log FormData contents
        console.log('📝 FormData entries:')
        for (let pair of formData.entries()) {
          console.log(pair[0] + ':', pair[1] instanceof File ? `File(${pair[1].name}, ${pair[1].size} bytes)` : pair[1])
        }
        
        const response = await api.post(`${AUTH_ENDPOINT}/register`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        return {
          success: true,
          data: response.data,
          message: 'Student created successfully with photo'
        }
      } else {
        // No file, send JSON (remove file-related fields)
        const { file, profile_picture, ...jsonPayload } = payload
        console.log('📝 Sending JSON payload (no file)...', jsonPayload)
        
        const response = await api.post(`${AUTH_ENDPOINT}/register`, jsonPayload)
        
        return {
          success: true,
          data: response.data,
          message: 'Student created successfully'
        }
      }
    } catch (error) {
      console.error('❌ Create Student Error:', error.response?.data || error.message);
      console.error('❌ Full error response:', error.response);
      console.error('❌ Error status:', error.response?.status);
      console.error('❌ Error data details:', JSON.stringify(error.response?.data, null, 2));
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
   * @param {string|Object} studentTarget - The student's user_id, id, or student object
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated student object
   */
  async updateStudent(studentTarget, updateData) {
    let studentId;
    try {
      // Use the helper function to resolve the user ID
      studentId = resolveUserId(studentTarget);
      if (!studentId) {
        console.error('❌ No valid user ID found in:', studentTarget);
        return {
          success: false,
          data: null,
          error: 'Invalid student identifier provided',
          message: 'Could not resolve user ID from provided student data'
        };
      }

      console.log('🔄 UPDATE STUDENT CALLED');
      console.log('📋 Resolved User ID:', studentId);
      console.log('📝 Update data received:', JSON.stringify(updateData, null, 2));
      
      // Check if essential fields are present
      const essentialFields = ['name', 'latin_name', 'email'];
      const missingEssential = essentialFields.filter(field => !updateData[field]);
      if (missingEssential.length > 0) {
        console.warn('⚠️ Missing essential fields:', missingEssential);
      }
      
      // Build the update payload with all required fields
      const payload = {
        // Required fields that backend expects
        role_key: updateData.role_key || 'Student',
        id_prefix: updateData.id_prefix || 'e',
        name: updateData.name || updateData.latin_name || `${updateData.khmer_first_name || ''} ${updateData.khmer_last_name || ''}`.trim() || 'Unknown',
        email: updateData.email || '',
        
        // Student detail fields
        latin_name: updateData.latin_name || updateData.name || '',
        khmer_name: updateData.khmer_name || '',
        khmer_first_name: updateData.khmer_first_name || '',
        khmer_last_name: updateData.khmer_last_name || '',
        gender: updateData.gender || '',
        date_of_birth: updateData.date_of_birth || '',
        phone_number: updateData.phone_number || updateData.phone || '',
        department_id: updateData.department_id || updateData.department || '',
        sub_department_id: updateData.sub_department_id || updateData.section || '',
        program_id: updateData.program_id || '',
        degree: updateData.degree || updateData.program || '',
        academic_year: updateData.academic_year || '',
        
        // Additional fields that might be required
        address: updateData.address || updateData.current_address || '',
        origin: updateData.origin || '',
        bio: updateData.bio || '',
        guardian: updateData.guardian || '',
        high_school: updateData.high_school || '',
        mcs_no: updateData.mcs_no || '',
        can_id: updateData.can_id || '',
        bac_grade: updateData.bac_grade || '',
        bac_from: updateData.bac_from || '',
        bac_program: updateData.bac_program || '',
        option: updateData.option || '',
        history: updateData.history || '',
        scholarships: updateData.scholarships || '',
        branch: updateData.branch || '',
        grade: updateData.grade || '',
        is_radie: updateData.is_radie || false,
        current_address: updateData.current_address || updateData.address || '',
        father_name: updateData.father_name || '',
        father_phone: updateData.father_phone || '',
        mother_name: updateData.mother_name || '',
        mother_phone: updateData.mother_phone || '',
        special: updateData.special || false,
        is_active: updateData.is_active !== undefined ? updateData.is_active : true,
        redoubles: Array.isArray(updateData.redoubles) ? updateData.redoubles : []
      };

      // Validate critical fields
      if (!payload.name || payload.name.trim() === '' || payload.name === 'Unknown') {
        console.error('❌ Name field validation failed:', payload.name);
        return {
          success: false,
          data: null,
          error: 'Name field is required and cannot be empty',
          message: 'Name field is required and cannot be empty'
        };
      }

      console.log('✅ Prepared payload:', JSON.stringify(payload, null, 2));

      // Check if there's a file to upload
      if (updateData.file instanceof File || updateData.photo_url instanceof File) {
        console.log('Using FormData for file upload');
        const formData = new FormData();
        
        // Add all payload fields to FormData
        Object.keys(payload).forEach(key => {
          if (payload[key] !== null && payload[key] !== undefined) {
            if (Array.isArray(payload[key])) {
              formData.append(key, JSON.stringify(payload[key]));
            } else {
              formData.append(key, payload[key].toString());
            }
          }
        });
        
        // Add file
        const fileToUpload = updateData.file instanceof File ? updateData.file : updateData.photo_url;
        formData.append('profile_picture', fileToUpload);
        
        // Log FormData contents
        console.log('FormData entries:');
        for (let pair of formData.entries()) {
          console.log(pair[0] + ': ' + (pair[1] instanceof File ? `File(${pair[1].name})` : pair[1]));
        }

        const response = await api.put(`${AUTH_ENDPOINT}/update_user/${studentId}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });

        return {
          success: true,
          data: response.data,
          message: 'Student updated successfully with photo'
        };
      } else {
        // No file, send JSON
        console.log('Using JSON payload (no file)');
        const response = await api.put(`${AUTH_ENDPOINT}/update_user/${studentId}`, payload, {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        return {
          success: true,
          data: response.data,
          message: 'Student updated successfully'
        };
      }
    } catch (error) {
      console.error('Update error details:', {
        target: studentTarget,
        resolvedId: studentId,              // ✅ now available here
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      })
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
   * @param {string|Object} studentTarget - The student's user_id, id, or student object
   * @param {Object} patchData - Partial data to update
   * @returns {Promise<Object>} Updated student object
   */
  async patchStudent(studentTarget, patchData) {
    try {
      const studentId = resolveUserId(studentTarget);
      
      if (!studentId) {
        return {
          success: false,
          data: null,
          error: 'Invalid student identifier provided',
          message: 'Could not resolve user ID from provided student data'
        };
      }

      const response = await api.patch(`${AUTH_ENDPOINT}/update_user/${studentId}`, patchData)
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
        message: `Failed to update student`
      }
    }
  },

  /**
   * DELETE STUDENT
   * Deletes a student record
   * @param {string|Object} studentTarget - The student's user_id, id, or student object
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deleteStudent(studentTarget) {
    let studentId;
    try {
      studentId = resolveUserId(studentTarget);
      if (!studentId) {
        return {
          success: false,
          data: null,
          error: 'Invalid student identifier provided',
          message: 'Could not resolve user ID from provided student data'
        };
      }

      await api.delete(`users/remove_user/${studentId}`)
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
        message: `Failed to delete student`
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
      
      // Build query parameters matching API structure
      if (searchCriteria.q) {
        params.search = searchCriteria.q // Full-text search
      }
      if (searchCriteria.department_id) {
        params.department_id = searchCriteria.department_id
      }
      if (searchCriteria.sub_department_id) {
        params.sub_department_id = searchCriteria.sub_department_id
      }
      if (searchCriteria.gender) {
        params.gender = searchCriteria.gender
      }
      if (searchCriteria.grade) {
        params.grade = searchCriteria.grade
      }
      if (searchCriteria.academic_year) {
        params.academic_year = searchCriteria.academic_year
      }
      if (searchCriteria.is_active !== undefined) {
        params.is_active = searchCriteria.is_active
      }

      const response = await api.get('/students', { params })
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

      const response = await api.get('/students/paginate', { params })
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
      const response = await api.get('/students', {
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
      const response = await api.get('/students', {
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
  async bulkDeleteStudents(studentTargets) {
    try {
      const ids = studentTargets.map(t => resolveUserId(t)).filter(Boolean)   // ✅
      const deletePromises = ids.map(id => api.delete(`users/remove_user/${id}`))
      await Promise.all(deletePromises)
      return { success: true, data: null, deletedCount: ids.length, message: `Successfully deleted ${ids.length} students` }
    } catch (error) {
      return { success: false, data: null, error: error.response?.data || error.message, message: 'Failed to delete some or all students' }
    }
  },


  /**
   * UPDATE STUDENT STATUS
   * Updates student active status
   * @param {string|Object} studentTarget - The student's user_id, id, or student object
   * @param {boolean} active - Active status
   * @returns {Promise<Object>} Updated student object
   */
  async updateStudentStatus(studentTarget, active) {
    try {
      const studentId = resolveUserId(studentTarget);
      
      if (!studentId) {
        return {
          success: false,
          data: null,
          error: 'Invalid student identifier provided',
          message: 'Could not resolve user ID from provided student data'
        };
      }

      const response = await api.patch(`${AUTH_ENDPOINT}/update_user/${studentId}`, { is_active: active })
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