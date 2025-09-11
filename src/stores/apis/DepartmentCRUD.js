import axios from 'axios'

/** ---------- Base (json-server) ---------- */
const API_BASE_URL = 'http://localhost:3000'
const ENDPOINT = '/departments'

// axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(
  (config) => { console.log(`🚀 [Departments] ${config.method?.toUpperCase()} ${config.url}`); return config },
  (error) => Promise.reject(error)
)
api.interceptors.response.use(
  (res) => { console.log(`✅ [Departments] ${res.status} ${res.config.url}`); return res },
  (error) => {
    console.error('❌ [Departments] Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

const ok   = (data, message='OK', extra={}) => ({ success: true, data, message, ...extra })
const fail = (error, fallback='Request failed') => {
  const message = error?.response?.data?.message || error?.message || fallback
  return { success: false, data: null, message, error }
}

const normalizeCreatePayload = (p = {}) => ({
  // map "department_name" to "name" if someone passes that in
  name: p.name ?? p.department_name ?? '',
  code: p.code ?? null,
  description: p.description ?? '',
  headId: p.headId ?? null,
  programId: p.programId ?? null,
  active: p.active ?? true,
  created_at: p.created_at ?? new Date().toISOString(),
  updated_at: p.updated_at ?? new Date().toISOString(),
})

const DepartmentCRUD = {
  /**
   * List departments (server-side pagination + search)
   * params: { page=1, per_page=25, q, _sort, _order }
   */
  async getDepartments(params = {}) {
    try {
      const { page = 1, per_page = 25, q, _sort, _order } = params
      const query = {
        _page: page,
        _limit: per_page,
        ...(q ? { q } : {}),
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
      return ok(list, 'Departments fetched', { meta })
    } catch (e) {
      return fail(e, 'Failed to fetch departments')
    }
  },

  /** Quick list without pagination (useful for dropdowns) */
  async listAll() {
    try {
      const { data } = await api.get(ENDPOINT)
      return ok(Array.isArray(data) ? data : [], 'Departments fetched (all)')
    } catch (e) {
      return fail(e, 'Failed to fetch departments (all)')
    }
  },

  async getById(id) {
    try {
      const { data } = await api.get(`${ENDPOINT}/${id}`)
      return ok(data, 'Department fetched')
    } catch (e) {
      return fail(e, `Failed to fetch department with ID: ${id}`)
    }
  },

  async create(payload) {
    try {
      const body = normalizeCreatePayload(payload)
      const { data } = await api.post(ENDPOINT, body)
      return ok(data, 'Department created')
    } catch (e) {
      return fail(e, 'Failed to create department')
    }
  },

  async update(id, payload) {
    try {
      const { data } = await api.put(`${ENDPOINT}/${id}`, {
        ...payload,
        updated_at: new Date().toISOString(),
      })
      return ok(data, 'Department updated')
    } catch (e) {
      return fail(e, `Failed to update department with ID: ${id}`)
    }
  },

  async delete(id) {
    try {
      await api.delete(`${ENDPOINT}/${id}`)
      return ok(true, 'Department deleted')
    } catch (e) {
      return fail(e, `Failed to delete department with ID: ${id}`)
    }
  },

  /** Detach department from its program (do NOT delete the department) */
  async unassignFromProgram(id) {
    try {
      // Load current department first (so we don't clobber fields)
      const cur = await this.getById(id)
      if (!cur.success) return cur
      const body = { ...cur.data, programId: null }
      const { data } = await api.put(`${ENDPOINT}/${id}`, { ...body, updated_at: new Date().toISOString() })
      return ok(data, 'Department detached from program')
    } catch (e) {
      return fail(e, `Failed to detach department with ID: ${id}`)
    }
  },

  // Optional convenience
  async search(term = '', params = {}) {
    return this.getDepartments({ ...params, q: term })
  },
}

export default DepartmentCRUD
