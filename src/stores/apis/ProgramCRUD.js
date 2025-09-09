import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000'
const ENDPOINTS = {
  PROGRAMS: '/programs',
  DEPARTMENTS: '/departments',
  SUB_DEPARTMENTS: '/subDepartments',
  PROGRAM_SUB_DEPARTMENTS: '/programSubDepartments',
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(
  (config) => { console.log(`🚀 [Programs] ${config.method?.toUpperCase()} ${config.url}`); return config },
  (error) => Promise.reject(error)
)
api.interceptors.response.use(
  (res) => { console.log(`✅ [Programs] ${res.status} ${res.config.url}`); return res },
  (error) => {
    console.error('❌ [Programs] Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

const ok   = (data, message='OK', extra={}) => ({ success: true, data, message, ...extra })
const fail = (error, fallback='Request failed') => {
  const message = error?.response?.data?.message || error?.message || fallback
  return { success: false, data: null, message, error }
}

const ProgramCRUD = {
  /* Programs */
  async listAll(params = {}) {
    try {
      const { data } = await api.get(ENDPOINTS.PROGRAMS, { params })
      return ok(Array.isArray(data) ? data : [], 'Programs fetched')
    } catch (e) {
      return fail(e, 'Failed to fetch programs')
    }
  },
  async getById(id) {
    try {
      const { data } = await api.get(`${ENDPOINTS.PROGRAMS}/${id}`)
      return ok(data, 'Program fetched')
    } catch (e) {
      return fail(e, `Failed to fetch program with ID: ${id}`)
    }
  },
  async delete(id) {
    try {
      await api.delete(`${ENDPOINTS.PROGRAMS}/${id}`)
      return ok(true, 'Program deleted')
    } catch (e) {
      return fail(e, `Failed to delete program with ID: ${id}`)
    }
  },

  /* Catalog */
  async listDepartments() {
    try {
      const { data } = await api.get(ENDPOINTS.DEPARTMENTS)
      return ok(Array.isArray(data) ? data : [], 'Departments fetched')
    } catch (e) {
      return fail(e, 'Failed to fetch departments')
    }
  },
  async listSubDepartments() {
    try {
      const { data } = await api.get(ENDPOINTS.SUB_DEPARTMENTS)
      return ok(Array.isArray(data) ? data : [], 'Sub-departments fetched')
    } catch (e) {
      return fail(e, 'Failed to fetch sub-departments')
    }
  },
  async listProgramSubDepartments() {
    try {
      const { data } = await api.get(ENDPOINTS.PROGRAM_SUB_DEPARTMENTS)
      return ok(Array.isArray(data) ? data : [], 'Program-SubDept relations fetched')
    } catch (e) {
      return fail(e, 'Failed to fetch program-subDepartment relations')
    }
  },
}

export default ProgramCRUD
