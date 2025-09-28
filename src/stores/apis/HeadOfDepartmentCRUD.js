import api from './axios.js';

// Use the backend API endpoint for HODs (adjust as needed for your backend)
const HODS_ENDPOINT = '/head-of-departments';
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

const normGender = (g) => {
  if (g === null || g === undefined) return null;
  const s = String(g).trim().toLowerCase();
  if (['m', 'male', '1'].includes(s)) return 'Male';
  if (['f', 'female', '0'].includes(s)) return 'Female';
  // default to a valid value instead of returning '' or unknown
  return null;
};

/**
 * Map the UI form model (newHOD) to the backend /auth/register schema.
 * Anything your UI doesn't collect is set to null / sensible defaults.
 */
function buildHODRegisterPayload(h) {
  // Ensure required fields have proper defaults
  const payload = {
    // collected by UI - ensure non-null strings
    // Basic info (include required `name`)
    name: (updateData?.name || '').trim()
      || (updateData?.latin_name || '').trim()
      || (updateData?.full_name || '').trim()
      || (updateData?.khmer_name || '').trim()
      || `${(updateData?.khmer_first_name || '').trim()} ${(updateData?.khmer_last_name || '').trim()}`.trim()
      || (base.name || base.latin_name || base.full_name || base.khmer_name || ''),

    latin_name: updateData?.latin_name || null,
    khmer_name: updateData?.khmer_name || null,
    full_name: updateData?.full_name || updateData?.khmer_name || updateData?.latin_name || null,

    gender: normGender(h?.gender),
    date_of_birth: h?.date_of_birth || null,
    email: String(h?.email || '').trim() || null,
    phone_number: String(h?.phone || h?.phone_number || '').trim() || null,
    
    // IDs as numbers or null
    department_id: h?.department_id ? Number(h.department_id) : null,
    
    // media (handle file separately in createHOD)
    file: h?.file || null,
    profile_picture: h?.photo_url || h?.profile_picture || null,

    // professional/academic info
    degree: String(h?.degree || '').trim() || null,
    graduate_from: String(h?.graduate_from || '').trim() || null,
    join_rtc: h?.join_rtc || null,
    join_at: h?.join_rtc || null,
    start_year: h?.start_year || null,
    end_year: h?.end_year || null,
    experience_years: h?.experience_years ? Number(h.experience_years) : 0,
    position: String(h?.position || 'Head of Department').trim(),
    department: String(h?.department || '').trim() || null,
    academic_year: String(h?.academic_year || '2024-2025').trim(),

    // required by backend but not always in UI → safe defaults with proper types
    password: randomTempPassword(),
    address: String(h?.current_address || h?.address || '').trim() || null,
    current_address: String(h?.current_address || h?.address || '').trim() || null,
    permanent_address: String(h?.permanent_address || '').trim() || null,
    origin: String(h?.origin || '').trim() || null,
    bio: String(h?.bio || '').trim() || null,
    place_of_birth: String(h?.place_of_birth || '').trim() || null,
    special: Boolean(t?.special || false),

    
    // HOD specific fields
    hire_date: h?.join_rtc || new Date().toISOString().split('T')[0],
    status: 'Active',

    // booleans
    is_radie: Boolean(h?.radie || h?.is_radie || false),
    is_active: h?.active === undefined ? true : Boolean(h.active),

    // fixed keys expected by backend
    id_prefix: 'h', // HOD prefix
    role_key: 'head department',
  }
  
  // Validate required fields for HODs
  if (!payload.latin_name) {
    throw new Error('Name (latin_name) is required')
  }
  if (!payload.khmer_name) {
    throw new Error('Name (khmer_name) is required')
  }
  if (!payload.phone_number) {
    throw new Error('Phone number is required')
  }
  if (!payload.gender) {
    throw new Error('Gender is required')
  }
  
  return payload
}

/**
 * HOD CRUD Operations API
 */
export const HODCRUD = {

  /**
   * GET ALL HODS
   * Fetches all HODs from the database with complete information
   * @param {Object} params - Query parameters for filtering, sorting, pagination
   * @returns {Promise<Array>} Array of HOD objects with full details
   */
  async getAllHODs(params = {}) {
    try {
      const response = await api.get('/users/get_all_users?role=headdepartment', { params })
      
      // Extract users from the actual backend structure
      const usersData = response.data.users || {};
      const allStaff = usersData.data || [];
      
      // Filter to only get HODs (staff with HOD position or department head role)
      const hods = allStaff.filter(staff => {
        const hasHODRole = staff.roles?.some(role => 
          role.role_key === 'HeadOfDepartment' || 
          role.name?.toLowerCase().includes('head') ||
          role.description?.toLowerCase().includes('head')
        );
        // Also check if position indicates HOD
        const hasHODPosition = staff.position?.toLowerCase().includes('head') ||
          staff.user_detail?.position?.toLowerCase().includes('head');
        
        return hasHODRole || hasHODPosition;
      });
      
      console.log('🎯 Backend response structure:', {
        hasUsers: !!response.data.users,
        hasData: !!usersData.data,
        totalStaff: allStaff.length,
        hodsCount: hods.length,
        firstHOD: hods[0]
      });
      
      // Transform the data to match expected HOD structure
      const transformedHODs = hods.map((hod) => {
        // Prefer rich nested detail when present (same idea as TeacherCRUD)
        const userDetail = hod.user_detail || {};
        const hodRole =
          hod.roles?.find((r) => r.role_key === "head department") ||
          hod.roles?.[0];

        return {
          // Core user fields
          user_id: hod.user_id ?? hod.id ?? userDetail.user_id ?? null,
          id: hod.id,
          name: hod.name || userDetail.name || "",
          email: hod.email || userDetail.email || "",
          created_at: hod.created_at || userDetail.created_at || null,
          updated_at: hod.updated_at || userDetail.updated_at || null,
          roles: hod.roles || [],

          // Identification (what your table needs)
          id_card: userDetail.id_card || hod.id_card || null,
          latin_name: userDetail.latin_name || hod.latin_name || hod.name || "",
          khmer_name:
            userDetail.khmer_name ||
            hod.khmer_name ||
            `${userDetail.khmer_first_name || ""} ${userDetail.khmer_last_name || ""}`.trim(),
          khmer_first_name: userDetail.khmer_first_name || null,
          khmer_last_name: userDetail.khmer_last_name || null,
          full_name:
            userDetail.full_name ||
            hod.full_name ||
            userDetail.khmer_name ||
            userDetail.latin_name ||
            hod.name ||
            "",

          // Personal / contact
          gender: userDetail.gender || hod.gender || null,
          date_of_birth: userDetail.date_of_birth || hod.date_of_birth || null,
          phone_number: userDetail.phone_number || hod.phone_number || "",
          phone:
            userDetail.phone ||
            hod.phone ||
            userDetail.phone_number ||
            hod.phone_number ||
            "",

          // Professional
          department_id:
            userDetail.department_id ?? hod.department_id ?? hod.department?.id ?? null,
          sub_department_id:
            userDetail.sub_department_id ?? hod.sub_department_id ?? null,
          department:
            userDetail.department?.department_name ||
            hod.department?.department_name ||
            userDetail.department ||
            hod.department ||
            "Head Department",
          section: userDetail.section || hod.section || "",
          position:
            userDetail.position || hod.position || hodRole?.description || "Head of Department",
          degree: userDetail.degree || hod.degree || "",
          graduate_from: userDetail.graduate_from || hod.graduate_from || "",
          join_rtc:
            userDetail.join_rtc ||
            hod.join_rtc ||
            userDetail.hire_date ||
            hod.hire_date ||
            null,
          start_year: userDetail.start_year || hod.start_year || null,
          end_year: userDetail.end_year || hod.end_year || null,
          experience_years:
            userDetail.experience_years || hod.experience_years || 0,
          academic_year:
            userDetail.academic_year || hod.academic_year || "2024-2025",

          // Addresses
          address:
            userDetail.address ||
            hod.address ||
            userDetail.current_address ||
            hod.current_address ||
            "",
          current_address:
            userDetail.current_address ||
            hod.current_address ||
            userDetail.address ||
            hod.address ||
            "",
          permanent_address:
            userDetail.permanent_address || hod.permanent_address || "",
          origin: userDetail.origin || hod.origin || "",
          place_of_birth: userDetail.place_of_birth || hod.place_of_birth || "",

          // Extra
          bio: userDetail.bio || hod.bio || "",

          // Status
          is_radie: userDetail.is_radie ?? hod.is_radie ?? hod.radie ?? false,
          radie: userDetail.is_radie ?? hod.is_radie ?? hod.radie ?? false,
          is_active:
            userDetail.is_active !== undefined
              ? userDetail.is_active
              : hod.is_active !== undefined
              ? hod.is_active
              : hod.active !== undefined
              ? hod.active
              : true,
          active:
            userDetail.is_active !== undefined
              ? userDetail.is_active
              : hod.is_active !== undefined
              ? hod.is_active
              : hod.active !== undefined
              ? hod.active
              : true,
          status: hod.status || ((hod.is_active || hod.active) ? "Active" : "Inactive"),

          // Media
          profile_picture:
            userDetail.profile_picture || hod.profile_picture || hod.photo_url || "",
          photo_url:
            userDetail.profile_picture || hod.profile_picture || hod.photo_url || "",
          file: userDetail.file || hod.file || "",

          // Keep the original nested detail for consumers
          user_detail: userDetail,
        };
      });



      return {
        success: true,
        data: transformedHODs,
        total: hods.length,
        pagination: {
          current_page: usersData.current_page || 1,
          total: hods.length
        },
        message: response.data.message || 'HODs fetched successfully'
      }
    } catch (error) {
      console.error('❌ Get all HODs error:', error.response?.data || error.message);
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: 'Failed to fetch HODs'
      }
    }
  },

  /**
   * GET HOD BY ID
   * Fetches a single HOD by their ID with complete information
   * @param {string} hodId - The HOD's ID
   * @returns {Promise<Object>} HOD object with full details
   */
  async getHODById(hodId) {
    try {
      const response = await api.get(`/users/get_user_by_id/${hodId}`)
      const hod = response.data.data || response.data;
      
      // Handle nested structure if present
      const userDetail = hod.user_detail || {};
      
      const transformedHOD = {
        // Core user fields
        user_id: hod.user_id,
        id: hod.id,
        name: hod.name || userDetail.name,
        email: hod.email,
        created_at: hod.created_at,
        updated_at: hod.updated_at,
        roles: hod.roles || [],
        
        // HOD specific fields from user_detail
        id_card: userDetail.id_card || hod.id_card,
        latin_name: userDetail.latin_name || hod.latin_name || hod.name,
        khmer_name: userDetail.khmer_name || hod.khmer_name,
        full_name: userDetail.full_name || hod.full_name || userDetail.khmer_name || userDetail.latin_name,
        gender: userDetail.gender || hod.gender,
        date_of_birth: userDetail.date_of_birth || hod.date_of_birth,
        phone_number: userDetail.phone_number || hod.phone_number || userDetail.phone,
        phone: userDetail.phone || hod.phone || userDetail.phone_number,
        
        // Professional info
        department_id: userDetail.department_id || hod.department_id,
        department: userDetail.department || hod.department,
        position: userDetail.position || hod.position || 'Head of Department',
        degree: userDetail.degree || hod.degree,
        graduate_from: userDetail.graduate_from || hod.graduate_from,
        join_rtc: userDetail.join_rtc || hod.join_rtc || userDetail.hire_date || hod.hire_date,
        start_year: userDetail.start_year || hod.start_year,
        end_year: userDetail.end_year || hod.end_year,
        experience_years: userDetail.experience_years || hod.experience_years || 0,
        academic_year: userDetail.academic_year || hod.academic_year,
        
        // Contact info
        current_address: userDetail.current_address || hod.current_address || userDetail.address || hod.address,
        permanent_address: userDetail.permanent_address || hod.permanent_address,
        address: userDetail.address || hod.address || userDetail.current_address || hod.current_address,
        origin: userDetail.origin || hod.origin,
        place_of_birth: userDetail.place_of_birth || hod.place_of_birth,
        
        // Additional info
        bio: userDetail.bio || hod.bio,
        
        // Status fields
        is_radie: userDetail.is_radie ?? hod.is_radie ?? hod.radie ?? false,
        radie: userDetail.is_radie ?? hod.is_radie ?? hod.radie ?? false,
        is_active: userDetail.is_active !== undefined ? userDetail.is_active
                : (hod.is_active !== undefined ? hod.is_active : hod.active !== undefined ? hod.active : true),
        active: userDetail.is_active !== undefined ? userDetail.is_active
             : (hod.is_active !== undefined ? hod.is_active : hod.active !== undefined ? hod.active : true),
        status: hod.status || (hod.is_active || hod.active ? 'Active' : 'Inactive'),
        
        // Media
        profile_picture: userDetail.profile_picture || hod.profile_picture || hod.photo_url || '',
        photo_url: userDetail.profile_picture || hod.profile_picture || hod.photo_url || '',
        file: userDetail.file || hod.file || '',
        
        // Keep original nested structure for compatibility
        user_detail: userDetail
      };
      
      return {
        success: true,
        data: transformedHOD,
        message: 'HOD fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to fetch HOD with ID: ${hodId}`
      }
    }
  },

  /**
   * CREATE NEW HOD
   * Creates a new HOD record
   * @param {Object} hodData - HOD data object
   * @returns {Promise<Object>} Created HOD object
   */
  async createHOD(formModel) {
    try {
      console.log('📋 Input form model (HOD):', formModel)
      
      const payload = buildHODRegisterPayload(formModel)
      
      console.log('🚀 Sending HOD payload to backend:', payload)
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
        console.log('📎 Creating FormData with file for HOD');
        const formData = new FormData();
        
        // Add all payload fields to FormData
        Object.keys(payload).forEach((key) => {
          const val = payload[key];
          if (val === null || val === undefined) return;

          // send the binary under the name the backend expects
          if (key === 'file') {
            if (val instanceof File) {
              formData.append('profile_picture', val);
            }
            return;
          }

          // don't also send a stray string field named profile_picture
          if (key === 'profile_picture') return;

          // keep other fields; coerce booleans to strings if needed
          if (typeof val === 'boolean') formData.append(key, val ? '1' : '0');
          else formData.append(key, String(val));
        });

        console.log('📎 FormData entries for HOD:', [...formData.entries()]);

        const response = await api.post(`${AUTH_ENDPOINT}/register`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        return {
          success: true,
          data: response.data.user || response.data,
          message: response.data.message || 'HOD created successfully',
        };
      } else {
        console.log('📄 Creating HOD without file (JSON payload)');
        // strip image keys and clean null/empty values
        const { file, profile_picture, ...jsonPayload } = payload;
        Object.keys(jsonPayload).forEach((k) => {
          const v = jsonPayload[k];
          if (v === null || v === undefined || (typeof v === 'string' && v.trim() === '')) {
            delete jsonPayload[k];
          }
        });
        // make sure department_id is a number if present
        if (jsonPayload.department_id !== undefined) {
          jsonPayload.department_id = Number(jsonPayload.department_id);
        }

        const response = await api.post(
          `${AUTH_ENDPOINT}/register`,
          jsonPayload,
          { headers: { 'Content-Type': 'application/json' } }
        );

        return {
          success: true,
          data: response.data.user || response.data,
          message: response.data.message || 'HOD created successfully',
        };
      }
    } catch (error) {
      console.error('❌ Create HOD Error:', error.response?.data || error.message);
      console.error('❌ Full error response:', error.response);
      console.error('❌ Error status:', error.response?.status);
      console.error('❌ Error data details:', JSON.stringify(error.response?.data, null, 2));

      const status = error.response?.status;
      const data = error.response?.data;

      let errorMessage = 'Failed to create HOD';
      let errorsOut = [];

      if (data) {
        if (typeof data === 'string') {
          errorMessage = data;
        } else if (data.message) {
          errorMessage = data.message;
        }

        // Handle validation errors
        if (data.errors) {
          errorsOut = data.errors;
        } else if (data.error) {
          errorsOut = [data.error];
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
   * UPDATE HOD
   * Updates an existing HOD record
   * @param {string|Object} hodTarget - The HOD's user_id, id, or HOD object
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated HOD object
   */
  async updateHOD(hodTarget, updateData) {
    let hodId;
    try {
      // Resolve user id
      const base = (typeof hodTarget === 'object' && hodTarget) ? hodTarget : {};
      hodId = resolveUserId(hodTarget);
      if (!hodId) throw new Error('HOD ID (user_id) is required for update');

      console.log('🔄 Update HOD called:', {
        hodId,
        hasFile: updateData?.file instanceof File,
        hasProfilePicture: !!updateData?.profile_picture,
        profilePictureType: typeof updateData?.profile_picture
      });

      const isFileLike = v => v && typeof v === 'object' && (v instanceof File || v instanceof Blob);
      const wantsFile = isFileLike(updateData?.file) || isFileLike(updateData?.profile_picture);
      const candidateGender = normGender(updateData?.gender);
      // JSON payload (no binary fields)
      const jsonPayload = {
        // Basic info (include required `name`)
        name: (updateData?.name || '').trim()
          || (updateData?.latin_name || '').trim()
          || (updateData?.full_name || '').trim()
          || (updateData?.khmer_name || '').trim()
          || `${(updateData?.khmer_first_name || '').trim()} ${(updateData?.khmer_last_name || '').trim()}`.trim()
          || (base.name || base.latin_name || base.full_name || base.khmer_name || ''),

        latin_name: updateData?.latin_name ?? null,
        khmer_name: updateData?.khmer_name ?? null,
        full_name: updateData?.full_name ?? updateData?.khmer_name ?? updateData?.latin_name ?? null,

        gender: normGender(updateData?.gender) ?? normGender(base?.gender) ?? 'other',
        date_of_birth: updateData?.date_of_birth ?? null,
        phone_number: updateData?.phone_number ?? updateData?.phone ?? null,
        email: updateData?.email ?? null,

        // Professional
        department_id: updateData?.department_id ? Number(updateData.department_id) : null,
        department: updateData?.department ?? null,
        position: updateData?.position ?? 'Head of Department',

        // Tell backend this is HOD (prevents program_id requirement)
        role_key: 'Head Department',   // <- use EXACT key your backend expects
        id_prefix: 'h',

        degree: updateData?.degree ?? null,
        graduate_from: updateData?.graduate_from ?? null,
        join_rtc: updateData?.join_rtc ?? null,
        start_year: updateData?.start_year ?? null,
        end_year: updateData?.end_year ?? null,
        experience_years: updateData?.experience_years ? Number(updateData.experience_years) : null,
        academic_year: updateData?.academic_year ?? null,

        // Contact
        current_address: updateData?.current_address ?? updateData?.address ?? null,
        permanent_address: updateData?.permanent_address ?? null,
        origin: updateData?.origin ?? null,
        place_of_birth: updateData?.place_of_birth ?? null,

        // Misc
        bio: updateData?.bio ?? null,

        // Status
        is_radie: (updateData?.radie !== undefined) ? !!updateData.radie
                : (updateData?.is_radie !== undefined ? !!updateData.is_radie : null),
        is_active: (updateData?.active !== undefined) ? !!updateData.active
                  : (updateData?.is_active !== undefined ? !!updateData.is_active : null),
      };

      if (candidateGender) {
        jsonPayload.gender = candidateGender;
      }

      // Strip teacher-only fields (defensive)
      delete jsonPayload.program_id;
      delete jsonPayload.program;
      delete jsonPayload.sub_department_id;
      delete jsonPayload.section;

      // Remove null/empty
      Object.keys(jsonPayload).forEach(k => {
        if (jsonPayload[k] === null || jsonPayload[k] === undefined || jsonPayload[k] === '') {
          delete jsonPayload[k];
        }
      });

      console.log('📤 HOD update JSON payload:', jsonPayload);

      if (wantsFile) {
        console.log('📎 HOD update with file');
        const formData = new FormData();

        // Add scalar fields
        Object.entries(jsonPayload).forEach(([k, v]) => {
          // Keep booleans/numbers consistent as strings (Laravel casts fine)
          formData.append(k, String(v));
        });

        // Add file
        if (isFileLike(updateData?.file)) {
          formData.append('profile_picture', updateData.file);
        } else if (isFileLike(updateData?.profile_picture)) {
          formData.append('profile_picture', updateData.profile_picture);
        }

        // Laravel-friendly: POST + _method=PUT
        formData.append('_method', 'PUT');

        const response = await api.post(`/auth/update_user/${hodId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        return {
          success: true,
          data: response.data.user || response.data,
          message: response.data.message || 'HOD updated successfully'
        };
      } else {
        console.log('📄 HOD update without file (JSON only)');
        const response = await api.put(`/auth/update_user/${hodId}`, jsonPayload, {
          headers: { 'Content-Type': 'application/json' },
        });

        return {
          success: true,
          data: response.data.user || response.data,
          message: response.data.message || 'HOD updated successfully'
        };
      }
    } catch (error) {
      console.error('❌ Update HOD Error:', error);
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to update HOD with ID: ${hodId}`
      };
    }
  },


  /**
   * PATCH HOD
   * Partially updates a HOD record
   * @param {string|Object} hodTarget - The HOD's user_id, id, or HOD object
   * @param {Object} patchData - Partial data to update
   * @returns {Promise<Object>} Updated HOD object
   */
  async patchHOD(hodTarget, patchData) {
    try {
      const hodId = resolveUserId(hodTarget);
      if (!hodId) {
        throw new Error('HOD ID (user_id) is required for patch');
      }

      const response = await api.patch(`/hods/user/${hodId}`, patchData)
      return {
        success: true,
        data: response.data.user || response.data,
        message: response.data.message || 'HOD updated successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to update HOD with ID: ${hodId}`
      }
    }
  },

  /**
   * DELETE HOD
   * Deletes a HOD record
   * @param {string|Object} hodTarget - The HOD's user_id, id, or HOD object
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deleteHOD(hodTarget) {
    let hodId;
    try {
      hodId = resolveUserId(hodTarget);
      if (!hodId) {
        throw new Error('HOD ID (user_id) is required for deletion');
      }

      await api.delete(`/hods/user/${hodId}`)
      return {
        success: true,
        data: null,
        message: 'HOD deleted successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to delete HOD with ID: ${hodId}`
      }
    }
  },

  /**
   * SEARCH HODS
   * Searches HODs by various criteria - client-side filtering since API might not support query params
   * @param {Object} searchCriteria - Search parameters
   * @returns {Promise<Array>} Array of matching HODs
   */
  async searchHODs(searchCriteria) {
    try {
      // Get all HODs first, then filter client-side
      const allHODsResponse = await this.getAllHODs()
      if (!allHODsResponse.success) {
        return allHODsResponse
      }
      
      const hods = allHODsResponse.data || []
      
      // Apply filters
      const filteredHODs = hods.filter(hod => {
        const userDetail = hod.user_detail || {}
        
        // Text search in name fields
        if (searchCriteria.q) {
          const query = searchCriteria.q.toLowerCase()
          const searchableFields = [
            hod.name, hod.latin_name, hod.khmer_name, hod.full_name, hod.email,
            userDetail.name, userDetail.latin_name, userDetail.khmer_name, userDetail.full_name, userDetail.email
          ].filter(Boolean)
          
          if (!searchableFields.some(field => field.toLowerCase().includes(query))) {
            return false
          }
        }
        
        // Department filter
        if (searchCriteria.department && 
            (userDetail.department || hod.department) !== searchCriteria.department) {
          return false
        }
        
        // Program filter
        if (searchCriteria.program && 
            (userDetail.program || hod.program) !== searchCriteria.program) {
          return false
        }
        
        // Gender filter
        if (searchCriteria.gender && 
            (userDetail.gender || hod.gender) !== searchCriteria.gender) {
          return false
        }
        
        // Status filter
        if (searchCriteria.status) {
          const isActive = userDetail.is_active !== undefined ? userDetail.is_active : hod.is_active
          if ((searchCriteria.status === 'Active') !== isActive) {
            return false
          }
        }
        
        // Academic year filter
        if (searchCriteria.academic_year && 
            (userDetail.academic_year || hod.academic_year) !== searchCriteria.academic_year) {
          return false
        }
        
        return true
      })

      return {
        success: true,
        data: filteredHODs,
        total: filteredHODs.length,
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
   * GET HODS BY DEPARTMENT
   * Fetches HODs filtered by department using client-side filtering
   * @param {string} department - Department name
   * @returns {Promise<Array>} Array of HODs in the department
   */
  async getHODsByDepartment(department) {
    try {
      // Use search functionality with department filter
      return await this.searchHODs({ department })
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: `Failed to fetch HODs from ${department} department`
      }
    }
  },

  /**
   * BULK DELETE HODS
   * Deletes multiple HODs by their IDs using real API
   * @param {Array<string>} hodIds - Array of HOD user_ids
   * @returns {Promise<Object>} Bulk deletion result
   */
  async bulkDeleteHODs(hodIds) {
    try {
      // Use Promise.allSettled to handle partial failures gracefully
      const deletePromises = hodIds.map(async (hodId) => {
        const result = await this.deleteHOD(hodId)
        return { hodId, ...result }
      })
      
      const results = await Promise.allSettled(deletePromises)
      const successes = results.filter(result => result.status === 'fulfilled' && result.value.success)
      const failures = results.filter(result => result.status === 'rejected' || !result.value.success)
      
      return {
        success: failures.length === 0,
        data: {
          successful: successes.map(s => s.value.hodId),
          failed: failures.map(f => ({
            hodId: f.value?.hodId || 'unknown',
            error: f.value?.error || f.reason
          }))
        },
        deletedCount: successes.length,
        message: failures.length === 0 
          ? `Successfully deleted ${successes.length} HODs`
          : `Deleted ${successes.length}/${hodIds.length} HODs. ${failures.length} failed.`
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to delete some or all HODs'
      }
    }
  },

  /**
   * UPDATE HOD STATUS
   * Updates HOD active status using real API
   * @param {string|Object} hodTarget - The HOD's user_id, id, or HOD object
   * @param {boolean} active - Active status
   * @returns {Promise<Object>} Updated HOD object
   */
  async updateHODStatus(hodTarget, active) {
    try {
      const hodId = resolveUserId(hodTarget);
      if (!hodId) {
        throw new Error('HOD ID (user_id) is required for status update');
      }

      const response = await api.patch(`/hods/user/${hodId}`, { 
        is_active: active,
        active: active,
        status: active ? 'Active' : 'Inactive'
      })
      
      return {
        success: true,
        data: response.data.user || response.data,
        message: `HOD status updated to ${active ? 'active' : 'inactive'}`
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to update HOD status'
      }
    }
  },

  /**
   * GET ACTIVE HODS COUNT
   * Retrieves the count of active HODs using client-side filtering
   * @returns {Promise<number>} Count of active HODs
   */
  async getActiveHODsCount() {
    try {
      // Get all HODs and filter active ones on client-side since API might not have specific count endpoint
      const hods = await this.getAllHODs()
      if (hods.success && Array.isArray(hods.data)) {
        const activeCount = hods.data.filter(hod => {
          const userDetail = hod.user_detail || {}
          return userDetail.is_active !== undefined ? userDetail.is_active : hod.is_active
        }).length
        return activeCount
      }
      return 0
    } catch (error) {
      console.error('Failed to get active HODs count:', error)
      return 0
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
  getHODsByDepartment,
  bulkDeleteHODs,
  updateHODStatus
} = HODCRUD

// Export default
export default HODCRUD
