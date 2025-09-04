// /src/stores/apis/SubDepartmentCRUD.js
import axios from 'axios'

/** ---------- Base (json-server) ---------- */
const API_BASE_URL = 'http://localhost:3000'
const ENDPOINT = '/subDepartments'

// axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(
  (config) => { console.log(`🚀 [SubDepts] ${config.method?.toUpperCase()} ${config.url}`); return config },
  (error) => Promise.reject(error)
)
api.interceptors.response.use(
  (res) => { console.log(`✅ [SubDepts] ${res.status} ${res.config.url}`); return res },
  (error) => {
    console.error('❌ [SubDepts] Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

const ok   = (data, message='OK', extra={}) => ({ success: true, data, message, ...extra })
const fail = (error, fallback='Request failed') => {
  const message = error?.response?.data?.message || error?.message || fallback
  return { success: false, data: null, message, error }
}

const SubDepartmentCRUD = {
  /**
   * List sub-departments (server-side pagination + search + filter by department_id)
   * params: { page=1, per_page=25, q, department_id, _sort, _order }
   */
  async getSubDepartments(params = {}) {
    try {
      const { page = 1, per_page = 25, q, department_id, _sort, _order } = params
      const query = {
        _page: page,
        _limit: per_page,
        ...(q ? { q } : {}),
        ...(department_id ? { department_id } : {}),
        ...(_sort ? { _sort } : {}),
        ...(_order ? { _order } : {}),
      }
      const res = await api.get(ENDPOINT, { params: query })
      const list = Array.isArray(res.data) ? res.data : []
      const total = Number(res.headers['x-total-count'] || list.length || 0)
      const meta = {
        current_page: Number(page),
        per_page: Number(per_page),
        total,
        last_page: Math.max(1, Math.ceil(total / Number(per_page))),
        from: list.length ? (page - 1) * per_page + 1 : 0,
        to: (page - 1) * per_page + list.length,
      }
      return ok(list, 'Sub-departments fetched', { meta })
    } catch (e) {
      return fail(e, 'Failed to fetch sub-departments')
    }
  },

  /** Quick list without pagination (useful for dropdowns) */
  async listAll() {
    try {
      const { data } = await api.get(ENDPOINT)
      return ok(Array.isArray(data) ? data : [], 'Sub-departments fetched (all)')
    } catch (e) {
      return fail(e, 'Failed to fetch sub-departments (all)')
    }
  },

  async getById(id) {
    try {
      const { data } = await api.get(`${ENDPOINT}/${id}`)
      return ok(data, 'Sub-department fetched')
    } catch (e) {
      return fail(e, `Failed to fetch sub-department with ID: ${id}`)
    }
  },

  async create(payload) {
    try {
      // Expected payload: { name, department_id }
      const { data } = await api.post(ENDPOINT, payload)
      return ok(data, 'Sub-department created')
    } catch (e) {
      return fail(e, 'Failed to create sub-department')
    }
  },

  async update(id, payload) {
    try {
      const { data } = await api.put(`${ENDPOINT}/${id}`, {
        ...payload,
        updated_at: new Date().toISOString(),
      })
      return ok(data, 'Sub-department updated')
    } catch (e) {
      return fail(e, `Failed to update sub-department with ID: ${id}`)
    }
  },

  async delete(id) {
    try {
      await api.delete(`${ENDPOINT}/${id}`)
      return ok(true, 'Sub-department deleted')
    } catch (e) {
      return fail(e, `Failed to delete sub-department with ID: ${id}`)
    }
  },
}

export default SubDepartmentCRUD
