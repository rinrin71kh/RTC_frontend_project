import api from './axios.js'

// Use the backend API endpoint for teachers (adjust as needed for your backend)
const TEACHERS_ENDPOINT = '/teachers';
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

const normBool = (v) => v === true || v === 1 || v === '1' || v === 'true';

/**
 * Map the UI form model (newTeacher) to the backend /auth/register schema.
 * Anything your UI doesn't collect is set to null / sensible defaults.
 */
function buildTeacherRegisterPayload(t) {
  // Ensure required fields have proper defaults
  const payload = {
    // collected by UI - ensure non-null strings
    name: String(t?.latin_name || t?.name || '').trim() || null,
    latin_name: String(t?.latin_name || '').trim() || null,
    khmer_name: String(t?.khmer_name || '').trim() || null,
    full_name: String(t?.full_name || t?.khmer_name || t?.latin_name || '').trim() || null,
    gender: String(t?.gender || '').trim() || null,
    date_of_birth: t?.date_of_birth || null,
    email: String(t?.email || '').trim() || null,
    phone_number: String(t?.phone || t?.phone_number || '').trim() || null,
    
    // IDs as numbers or null
    department_id: t?.department_id ? Number(t.department_id) : null,
    
    // media (handle file separately in createTeacher)
    file: t?.file || null,
    profile_picture: t?.photo_url || t?.profile_picture || null,

    // professional/academic info
    degree: String(t?.degree || '').trim() || null,
    graduate_from: String(t?.graduate_from || '').trim() || null,
    join_rtc: t?.join_rtc || null,
    start_year: t?.start_year || null,
    end_year: t?.end_year || null,
    experience_years: t?.experience_years ? Number(t.experience_years) : 0,
    position: String(t?.position || '').trim() || null,
    department: String(t?.department || '').trim() || null,
    academic_year: String(t?.academic_year || '2024-2025').trim(),

    // required by backend but not always in UI → safe defaults with proper types
    password: randomTempPassword(),
    address: String(t?.current_address || t?.address || '').trim() || null,
    current_address: String(t?.current_address || t?.address || '').trim() || null,
    permanent_address: String(t?.permanent_address || '').trim() || null,
    origin: String(t?.origin || '').trim() || null,
    bio: String(t?.bio || '').trim() || null,
    place_of_birth: String(t?.place_of_birth || '').trim() || null,
    
    // teacher specific fields
    hire_date: t?.join_rtc || new Date().toISOString().split('T')[0],
    status: 'Active',

    // booleans
    is_radie: Boolean(t?.radie || t?.is_radie || false),
    is_active: t?.active === undefined ? true : Boolean(t.active),

    // fixed keys expected by backend
    id_prefix: 't', // teacher prefix
    role_key: 'Teacher',
  }
  
  // Validate required fields for teachers
  if (!payload.name) {
    throw new Error('Name (latin_name) is required')
  }
  if (!payload.email) {
    throw new Error('Email is required')
  }
  if (!payload.phone_number) {
    throw new Error('Phone number is required')
  }
  if (!payload.gender) {
    throw new Error('Gender is required')
  }
  // if (!payload.join_rtc) {
  //   throw new Error('Join RTC date is required')
  // }
  // if (!payload.graduate_from) {
  //   throw new Error('Graduate from is required')
  // }
  
  return payload
}

/**
 * Teacher CRUD Operations API
 */
export const TeacherCRUD = {

  /**
   * GET ALL TEACHERS
   * Fetches all teachers from the database with complete information
   * @param {Object} params - Query parameters for filtering, sorting, pagination
   * @returns {Promise<Array>} Array of teacher objects with full details
   */
  async getAllTeachers(params = {}) {
    try {
      const response = await api.get('/users/get_all_users?role=staff', { params })
      
      // Extract users from the actual backend structure
      const usersData = response.data.users || {};
      const teachers = usersData.data || [];
      
      console.log('🎯 Backend response structure (teachers):', {
        hasUsers: !!response.data.users,
        hasData: !!usersData.data,
        teachersCount: teachers.length,
        firstTeacher: teachers[0]
      });
      
      // Transform the data to a rich "teacher" shape, staying resilient if backend lacks details
      const transformedTeachers = teachers.map((teacher) => {
        // Nested detail
        const userDetail = teacher.user_detail || {};
        
        // Extract role information for better display
        const teacherRole = teacher.roles?.find(role => role.role_key === 'Staff') || teacher.roles?.[0];
        
        return {
          // Core user fields
          user_id: teacher.user_id ?? teacher.id ?? userDetail.user_id ?? null,
          id: teacher.id,
          name: teacher.name || userDetail.name || "",
          email: teacher.email || "",
          created_at: teacher.created_at || userDetail.created_at || null,
          updated_at: teacher.updated_at || userDetail.updated_at || null,
          roles: teacher.roles || [],
          groups: teacher.groups || [],
          
          // Teacher identification
          id_card: userDetail.id_card || teacher.id_card || "",
          latin_name: userDetail.latin_name || teacher.latin_name || teacher.name || "",
          khmer_name: userDetail.khmer_name || teacher.khmer_name || `${userDetail.khmer_first_name || ""} ${userDetail.khmer_last_name || ""}`.trim(),
          khmer_first_name: userDetail.khmer_first_name || null,
          khmer_last_name: userDetail.khmer_last_name || null,
          full_name: userDetail.full_name || teacher.full_name || userDetail.khmer_name || userDetail.latin_name || teacher.name || "",
          
          // Personal info
          gender: userDetail.gender || teacher.gender || null,
          date_of_birth: userDetail.date_of_birth || teacher.date_of_birth || null,
          phone_number: userDetail.phone_number || teacher.phone_number || "",
          phone: userDetail.phone || teacher.phone || userDetail.phone_number || teacher.phone_number || "",
          
          // Professional info
          department_id: userDetail.department_id ?? teacher.department_id ?? null,
          sub_department_id: userDetail.sub_department_id ?? teacher.sub_department_id ?? null,
          department: userDetail.department || teacher.department || teacherRole?.name || 'Staff',
          section: userDetail.section || teacher.section || "",
          position: userDetail.position || teacher.position || teacherRole?.description || 'Teacher',
          degree: userDetail.degree || teacher.degree || "",
          graduate_from: userDetail.graduate_from || teacher.graduate_from || "",
          join_rtc: userDetail.join_rtc || teacher.join_rtc || userDetail.hire_date || teacher.hire_date || null,
          start_year: userDetail.start_year || teacher.start_year || null,
          end_year: userDetail.end_year || teacher.end_year || null,
          experience_years: userDetail.experience_years || teacher.experience_years || 0,
          academic_year: userDetail.academic_year || teacher.academic_year || "2024-2025",
          
          // Contact info
          address: userDetail.address || teacher.address || userDetail.current_address || teacher.current_address || "",
          current_address: userDetail.current_address || teacher.current_address || userDetail.address || teacher.address || "",
          permanent_address: userDetail.permanent_address || teacher.permanent_address || "",
          origin: userDetail.origin || teacher.origin || "",
          place_of_birth: userDetail.place_of_birth || teacher.place_of_birth || "",
          
          // Additional info
          bio: userDetail.bio || teacher.bio || "",
          
          // Status fields
          is_radie: userDetail.is_radie ?? teacher.is_radie ?? teacher.radie ?? false,
          radie: userDetail.is_radie ?? teacher.is_radie ?? teacher.radie ?? false,
          is_active: userDetail.is_active !== undefined ? userDetail.is_active
                  : (teacher.is_active !== undefined ? teacher.is_active : teacher.active !== undefined ? teacher.active : true),
          active: userDetail.is_active !== undefined ? userDetail.is_active
               : (teacher.is_active !== undefined ? teacher.is_active : teacher.active !== undefined ? teacher.active : true),
          status: teacher.status || (teacher.is_active || teacher.active ? 'Active' : 'Inactive'),
          
          // Media
          profile_picture: userDetail.profile_picture || teacher.profile_picture || teacher.photo_url || "",
          photo_url: userDetail.profile_picture || teacher.profile_picture || teacher.photo_url || "",
          file: userDetail.file || teacher.file || "",
          
          // Keep original nested structure for compatibility
          user_detail: userDetail,
        };
      });

      return {
        success: true,
        data: transformedTeachers,
        total: transformedTeachers.length,
        pagination: {
          current_page: usersData.current_page || 1,
          total: usersData.total ?? transformedTeachers.length,
          per_page: usersData.per_page ?? transformedTeachers.length,
          last_page: usersData.last_page ?? 1,
        },
        message: response.data.message || 'Teachers fetched successfully',
      };
    } catch (error) {
      console.error('❌ Get all teachers error:', error.response?.data || error.message);
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: 'Failed to fetch teachers'
      }
    }
  },

  /**
   * GET TEACHER BY ID
   * Fetches a single teacher by their ID with complete information
   * @param {string} teacherId - The teacher's ID
   * @returns {Promise<Object>} Teacher object with full details
   */
  async getTeacherById(teacherId) {
    try {
      const response = await api.get(`/users/get_user_by_id/${teacherId}`)

      // The API returns { user: { ... } }
      const teacher = response.data.user || response.data.data || response.data;

      // Nested detail
      const userDetail = teacher.user_detail || {};

      const transformedTeacher = {
        // Core user fields
        user_id: teacher.user_id ?? teacher.id ?? userDetail.user_id ?? null,
        id: teacher.id,
        name: teacher.name || userDetail.name || "",
        email: teacher.email || "",
        created_at: teacher.created_at || userDetail.created_at || null,
        updated_at: teacher.updated_at || userDetail.updated_at || null,
        roles: teacher.roles || [],
        groups: teacher.groups || [],
        
        // Teacher identification
        id_card: userDetail.id_card || teacher.id_card || "",
        latin_name: userDetail.latin_name || teacher.latin_name || teacher.name || "",
        khmer_name: userDetail.khmer_name || teacher.khmer_name || `${userDetail.khmer_first_name || ""} ${userDetail.khmer_last_name || ""}`.trim(),
        khmer_first_name: userDetail.khmer_first_name || null,
        khmer_last_name: userDetail.khmer_last_name || null,
        full_name: userDetail.full_name || teacher.full_name || userDetail.khmer_name || userDetail.latin_name || teacher.name || "",
        
        // Personal info
        gender: userDetail.gender || teacher.gender || null,
        date_of_birth: userDetail.date_of_birth || teacher.date_of_birth || null,
        phone_number: userDetail.phone_number || teacher.phone_number || "",
        phone: userDetail.phone || teacher.phone || userDetail.phone_number || teacher.phone_number || "",
        
        // Professional info
        department_id: userDetail.department_id ?? teacher.department_id ?? null,
        sub_department_id: userDetail.sub_department_id ?? teacher.sub_department_id ?? null,
        department: userDetail.department || teacher.department || "",
        section: userDetail.section || teacher.section || "",
        position: userDetail.position || teacher.position || "",
        degree: userDetail.degree || teacher.degree || "",
        graduate_from: userDetail.graduate_from || teacher.graduate_from || "",
        join_rtc: userDetail.join_rtc || teacher.join_rtc || userDetail.hire_date || teacher.hire_date || null,
        start_year: userDetail.start_year || teacher.start_year || null,
        end_year: userDetail.end_year || teacher.end_year || null,
        experience_years: userDetail.experience_years || teacher.experience_years || 0,
        academic_year: userDetail.academic_year || teacher.academic_year || "2024-2025",
        
        // Contact info
        address: userDetail.address || teacher.address || userDetail.current_address || teacher.current_address || "",
        current_address: userDetail.current_address || teacher.current_address || userDetail.address || teacher.address || "",
        permanent_address: userDetail.permanent_address || teacher.permanent_address || "",
        origin: userDetail.origin || teacher.origin || "",
        place_of_birth: userDetail.place_of_birth || teacher.place_of_birth || "",
        
        // Additional info
        bio: userDetail.bio || teacher.bio || "",
        
        // Status fields
        is_radie: userDetail.is_radie ?? teacher.is_radie ?? teacher.radie ?? false,
        radie: userDetail.is_radie ?? teacher.is_radie ?? teacher.radie ?? false,
        is_active: userDetail.is_active !== undefined ? userDetail.is_active
                : (teacher.is_active !== undefined ? teacher.is_active : teacher.active !== undefined ? teacher.active : true),
        active: userDetail.is_active !== undefined ? userDetail.is_active
             : (teacher.is_active !== undefined ? teacher.is_active : teacher.active !== undefined ? teacher.active : true),
        status: teacher.status || (teacher.is_active || teacher.active ? 'Active' : 'Inactive'),
        
        // Media
        profile_picture: userDetail.profile_picture || teacher.profile_picture || teacher.photo_url || "",
        photo_url: userDetail.profile_picture || teacher.profile_picture || teacher.photo_url || "",
        file: userDetail.file || teacher.file || "",
        
        // Keep original nested structure for compatibility
        user_detail: userDetail,
      };

      return {
        success: true,
        data: transformedTeacher,
        message: 'Teacher fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to fetch teacher with ID: ${teacherId}`
      }
    }
  },

  /**
   * CREATE NEW TEACHER
   * Creates a new teacher record
   * @param {Object} teacherData - Teacher data object
   * @returns {Promise<Object>} Created teacher object
   */
  async createTeacher(formModel) {
    try {
      console.log('📋 Input form model (Teacher):', formModel)
      
      const payload = buildTeacherRegisterPayload(formModel)
      
      console.log('🚀 Sending teacher payload to backend:', payload)
      console.log('  - name:', payload.name)
      console.log('  - email:', payload.email)
      console.log('  - phone_number:', payload.phone_number)
      console.log('  - gender:', payload.gender)
      console.log('  - department_id:', payload.department_id, typeof payload.department_id)
      console.log('  - join_rtc:', payload.join_rtc)
      console.log('  - graduate_from:', payload.graduate_from)
      console.log('  - role_key:', payload.role_key)
      console.log('  - has file:', !!payload.file)
      
      // If there's a file, use FormData for multipart upload
      if (payload.file && payload.file instanceof File) {
        console.log('📎 Creating FormData with file for teacher');
        const formData = new FormData();
        
        // Add all payload fields to FormData
        Object.keys(payload).forEach(key => {
          if (key === 'file') {
            formData.append('file', payload.file);
          } else if (payload[key] !== null && payload[key] !== undefined) {
            // Convert arrays and objects to JSON strings
            if (typeof payload[key] === 'object' && !Array.isArray(payload[key])) {
              formData.append(key, JSON.stringify(payload[key]));
            } else if (Array.isArray(payload[key])) {
              formData.append(key, JSON.stringify(payload[key]));
            } else {
              formData.append(key, String(payload[key]));
            }
          }
        });

        console.log('📎 FormData entries for teacher:', [...formData.entries()]);

        const response = await api.post(`${AUTH_ENDPOINT}/register`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        return {
          success: true,
          data: response.data.user || response.data,
          message: response.data.message || 'Teacher created successfully',
        };
      } else {
        console.log('📄 Creating teacher without file (JSON payload)');
        const response = await api.post(`${AUTH_ENDPOINT}/register`, payload);

        return {
          success: true,
          data: response.data.user || response.data,
          message: response.data.message || 'Teacher created successfully',
        };
      }
    } catch (error) {
      console.error('❌ Create Teacher Error:', error.response?.data || error.message);
      console.error('❌ Full error response:', error.response);
      console.error('❌ Error status:', error.response?.status);
      console.error('❌ Error data details:', JSON.stringify(error.response?.data, null, 2));

      const status = error.response?.status;
      const data = error.response?.data;

      let errorMessage = 'Failed to create teacher';
      let errorsOut = [];

      if (data) {
        if (typeof data === 'string') {
          errorMessage = data;
        } else if (data.message) {
          errorMessage = data.message;
        } else if (data.error) {
          errorMessage = data.error;
        }

        // Handle validation errors
        if (data.errors) {
          errorsOut = data.errors;
        } else if (data.validation) {
          errorsOut = data.validation;
        }
      }

      return {
        success: false,
        data: null,
        error: data || error.message,
        message: errorMessage,
        errors: errorsOut,
        validation: errorsOut,
        status
      };
    }
  },

  /**
   * UPDATE TEACHER
   * Updates an existing teacher record
   * @param {string|Object} teacherTarget - The teacher's user_id, id, or teacher object
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated teacher object
   */
  async updateTeacher(teacherTarget, updateData) {
    let teacherId;
    try {
      // Resolve user id
      const base = (typeof teacherTarget === 'object' && teacherTarget) ? teacherTarget : {};
      teacherId = resolveUserId(teacherTarget);
      if (!teacherId) {
        throw new Error('Teacher ID (user_id) is required for update');
      }

      console.log('🔄 Update teacher called:', {
        teacherId,
        hasFile: updateData?.file instanceof File,
        hasProfilePicture: !!updateData?.profile_picture,
        profilePictureType: typeof updateData?.profile_picture
      });

      const isFileLike = v => v && typeof v === 'object' && (v instanceof File || v instanceof Blob);
      const wantsFile = isFileLike(updateData?.file) || isFileLike(updateData?.profile_picture);

      // Build JSON payload (NO image fields here)
      const jsonPayload = {
        // Basic info
        latin_name: updateData?.latin_name || null,
        khmer_name: updateData?.khmer_name || null,
        full_name: updateData?.full_name || updateData?.khmer_name || updateData?.latin_name || null,
        gender: updateData?.gender || null,
        date_of_birth: updateData?.date_of_birth || null,
        phone_number: updateData?.phone_number || updateData?.phone || null,
        email: updateData?.email || null,
        
        // Professional info
        department_id: updateData?.department_id ? Number(updateData.department_id) : null,
        department: updateData?.department || null,
        position: updateData?.position || null,
        degree: updateData?.degree || null,
        graduate_from: updateData?.graduate_from || null,
        join_rtc: updateData?.join_rtc || null,
        start_year: updateData?.start_year || null,
        end_year: updateData?.end_year || null,
        experience_years: updateData?.experience_years ? Number(updateData.experience_years) : null,
        academic_year: updateData?.academic_year || null,
        
        // Contact info
        current_address: updateData?.current_address || updateData?.address || null,
        permanent_address: updateData?.permanent_address || null,
        origin: updateData?.origin || null,
        place_of_birth: updateData?.place_of_birth || null,
        
        // Additional info
        bio: updateData?.bio || null,
        
        // Status fields
        is_radie: updateData?.radie !== undefined ? Boolean(updateData.radie) : 
                 (updateData?.is_radie !== undefined ? Boolean(updateData.is_radie) : null),
        is_active: updateData?.active !== undefined ? Boolean(updateData.active) :
                  (updateData?.is_active !== undefined ? Boolean(updateData.is_active) : null),
      };

      // Clean null values
      Object.keys(jsonPayload).forEach(key => {
        if (jsonPayload[key] === null || jsonPayload[key] === undefined || jsonPayload[key] === '') {
          delete jsonPayload[key];
        }
      });

      console.log('📤 Teacher update JSON payload:', jsonPayload);

      if (wantsFile) {
        console.log('📎 Teacher update with file');
        const formData = new FormData();
        
        // Add JSON data
        Object.keys(jsonPayload).forEach(key => {
          if (jsonPayload[key] !== null && jsonPayload[key] !== undefined) {
            if (typeof jsonPayload[key] === 'object' && !Array.isArray(jsonPayload[key])) {
              formData.append(key, JSON.stringify(jsonPayload[key]));
            } else if (Array.isArray(jsonPayload[key])) {
              formData.append(key, JSON.stringify(jsonPayload[key]));
            } else {
              formData.append(key, String(jsonPayload[key]));
            }
          }
        });

        // Add file
        if (isFileLike(updateData?.file)) {
          formData.append('file', updateData.file);
        } else if (isFileLike(updateData?.profile_picture)) {
          formData.append('file', updateData.profile_picture);
        }

        const response = await api.put(`/teachers/user/${teacherId}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        return {
          success: true,
          data: response.data.user || response.data,
          message: response.data.message || 'Teacher updated successfully'
        };
      } else {
        console.log('📄 Teacher update without file (JSON only)');
        const response = await api.put(`/teachers/user/${teacherId}`, jsonPayload);

        return {
          success: true,
          data: response.data.user || response.data,
          message: response.data.message || 'Teacher updated successfully'
        };
      }

    } catch (error) {
      console.error('❌ Update Teacher Error:', error);
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to update teacher with ID: ${teacherId}`
      };
    }
  },

  /**
   * PATCH TEACHER
   * Partially updates a teacher record
   * @param {string|Object} teacherTarget - The teacher's user_id, id, or teacher object
   * @param {Object} patchData - Partial data to update
   * @returns {Promise<Object>} Updated teacher object
   */
  async patchTeacher(teacherTarget, patchData) {
    try {
      const teacherId = resolveUserId(teacherTarget);
      if (!teacherId) {
        throw new Error('Teacher ID (user_id) is required for patch');
      }

      const response = await api.patch(`/teachers/user/${teacherId}`, patchData)
      return {
        success: true,
        data: response.data.user || response.data,
        message: response.data.message || 'Teacher updated successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to update teacher with ID: ${teacherId}`
      }
    }
  },

  /**
   * DELETE TEACHER
   * Deletes a teacher record
   * @param {string|Object} teacherTarget - The teacher's user_id, id, or teacher object
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deleteTeacher(teacherTarget) {
    let teacherId;
    try {
      teacherId = resolveUserId(teacherTarget);
      if (!teacherId) {
        throw new Error('Teacher ID (user_id) is required for deletion');
      }

      await api.delete(`/teachers/user/${teacherId}`)
      return {
        success: true,
        data: null,
        message: 'Teacher deleted successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to delete teacher with ID: ${teacherId}`
      }
    }
  },

  /**
   * SEARCH TEACHERS
   * Searches teachers by various criteria - client-side filtering since API might not support query params
   * @param {Object} searchCriteria - Search parameters
   * @returns {Promise<Array>} Array of matching teachers
   */
  async searchTeachers(searchCriteria) {
    try {
      // Get all teachers first, then filter client-side
      const allTeachersResponse = await this.getAllTeachers()
      if (!allTeachersResponse.success) {
        return allTeachersResponse
      }
      
      const teachers = allTeachersResponse.data || []
      
      // Apply filters
      const filteredTeachers = teachers.filter(teacher => {
        const userDetail = teacher.user_detail || {}
        
        // Text search in name fields
        if (searchCriteria.q) {
          const searchTerm = searchCriteria.q.toLowerCase()
          const latinName = (userDetail.latin_name || teacher.latin_name || '').toLowerCase()
          const khmerName = (userDetail.khmer_name || teacher.khmer_name || '').toLowerCase()
          const username = (teacher.username || '').toLowerCase()
          const email = (teacher.email || '').toLowerCase()
          
          if (!(latinName.includes(searchTerm) || khmerName.includes(searchTerm) || 
                username.includes(searchTerm) || email.includes(searchTerm))) {
            return false
          }
        }
        
        // Department filter
        if (searchCriteria.department && 
            (userDetail.department || teacher.department) !== searchCriteria.department) {
          return false
        }
        
        // Program filter
        if (searchCriteria.program && 
            (userDetail.program || teacher.program) !== searchCriteria.program) {
          return false
        }
        
        // Gender filter
        if (searchCriteria.gender && 
            (userDetail.gender || teacher.gender) !== searchCriteria.gender) {
          return false
        }
        
        // Status filter
        if (searchCriteria.status) {
          const status = (userDetail.status || teacher.status || '').toLowerCase()
          if (status !== searchCriteria.status.toLowerCase()) {
            return false
          }
        }
        
        // Academic year filter
        if (searchCriteria.academic_year && 
            (userDetail.academic_year || teacher.academic_year) !== searchCriteria.academic_year) {
          return false
        }
        
        return true
      })

      return {
        success: true,
        data: filteredTeachers,
        total: filteredTeachers.length,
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
   * GET TEACHERS BY DEPARTMENT
   * Fetches teachers filtered by department using client-side filtering
   * @param {string} department - Department name
   * @returns {Promise<Array>} Array of teachers in the department
   */
  async getTeachersByDepartment(department) {
    try {
      // Use search functionality with department filter
      return await this.searchTeachers({ department })
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: `Failed to fetch teachers from ${department} department`
      }
    }
  },

  /**
   * BULK DELETE TEACHERS
   * Deletes multiple teachers by their IDs using real API
   * @param {Array<string>} teacherIds - Array of teacher user_ids
   * @returns {Promise<Object>} Bulk deletion result
   */
  async bulkDeleteTeachers(teacherIds) {
    try {
      // Use Promise.allSettled to handle partial failures gracefully
      const deletePromises = teacherIds.map(async (teacherId) => {
        try {
          await api.delete(`/teachers/user/${teacherId}`)
          return { success: true, teacherId }
        } catch (error) {
          return { success: false, teacherId, error: error.response?.data || error.message }
        }
      })
      
      const results = await Promise.allSettled(deletePromises)
      const successes = results.filter(result => result.status === 'fulfilled' && result.value.success)
      const failures = results.filter(result => result.status === 'rejected' || !result.value.success)
      
      return {
        success: failures.length === 0,
        data: {
          successful: successes.map(s => s.value.teacherId),
          failed: failures.map(f => ({
            teacherId: f.value?.teacherId || 'unknown',
            error: f.value?.error || f.reason
          }))
        },
        deletedCount: successes.length,
        message: failures.length === 0 
          ? `Successfully deleted ${successes.length} teachers`
          : `Deleted ${successes.length}/${teacherIds.length} teachers. ${failures.length} failed.`
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to delete some or all teachers'
      }
    }
  },

  /**
   * UPDATE TEACHER STATUS
   * Updates teacher active status using real API
   * @param {string|Object} teacherTarget - The teacher's user_id, id, or teacher object
   * @param {boolean} active - Active status
   * @returns {Promise<Object>} Updated teacher object
   */
  async updateTeacherStatus(teacherTarget, active) {
    try {
      const teacherId = resolveUserId(teacherTarget);
      if (!teacherId) {
        throw new Error('Teacher ID (user_id) is required for status update');
      }

      const response = await api.patch(`/teachers/user/${teacherId}`, { 
        is_active: active,
        active: active,
        status: active ? 'Active' : 'Inactive'
      })
      
      return {
        success: true,
        data: response.data.user || response.data,
        message: `Teacher status updated to ${active ? 'active' : 'inactive'}`
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to update teacher status'
      }
    }
  },

  /**
   * GET ACTIVE TEACHERS COUNT
   * Retrieves the count of active teachers using client-side filtering
   * @returns {Promise<number>} Count of active teachers
   */
  async getActiveTeachersCount() {
    try {
      // Get all teachers and filter active ones on client-side since API might not have specific count endpoint
      const teachers = await this.getAllTeachers()
      if (teachers.success && Array.isArray(teachers.data)) {
        return teachers.data.filter(teacher => {
          const userDetail = teacher.user_detail || {}
          const isActive = userDetail.is_active !== undefined ? userDetail.is_active
                         : (teacher.is_active !== undefined ? teacher.is_active 
                           : (teacher.active !== undefined ? teacher.active : true))
          return isActive
        }).length
      }
      return 0
    } catch (error) {
      console.error('Failed to get active teachers count:', error)
      return 0
    }
  }
}

// Export individual functions for convenience
export const {
  getAllTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  patchTeacher,
  deleteTeacher,
  searchTeachers,
  getTeachersPaginated,
  getTeachersByDepartment,
  bulkDeleteTeachers,
  updateTeacherStatus
} = TeacherCRUD

// Export default
export default TeacherCRUD
