// /src/stores/apis/ProgramCRUD.js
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
  /* ---------------- Programs ---------------- */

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

  // Create a program in json-server (now supports degree/duration, too)
  async create(payload) {
    try {
      const body = {
        code: payload.code ?? null,
        name: payload.name ?? '',
        // keep these so the editor can rehydrate correctly later
        degree_level: payload.degree_level ?? payload.degree ?? '',
        duration_years: typeof payload.duration_years === 'number'
          ? payload.duration_years
          : (payload.duration ?? null),

        departmentIds: Array.isArray(payload.departmentIds) ? payload.departmentIds : [],
        // You may store either the old 'semesters' or the canonical 'semestersByDepartment'
        // Keep both keys harmlessly if you wish. Here we keep neither by default.
        semestersByDepartment: Array.isArray(payload.semestersByDepartment) ? payload.semestersByDepartment : [],
        semesters: payload.semesters ?? { sem1: [], sem2: [] },

        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      const { data } = await api.post(ENDPOINTS.PROGRAMS, body)
      return ok(data, 'Program created')
    } catch (e) {
      return fail(e, 'Failed to create program')
    }
  },

  // NEW: update json-server copy (so listing/edit reopen sees latest metadata)
  async update(id, payload) {
    try {
      const current = await api.get(`${ENDPOINTS.PROGRAMS}/${id}`).then(r => r.data).catch(() => ({}))
      const body = {
        ...current,
        ...(payload || {}),
        // Be lenient: accept both 'degree' and 'degree_level'
        degree_level: payload?.degree_level ?? payload?.degree ?? current?.degree_level ?? '',
        // Accept both 'duration' and 'duration_years'
        duration_years: typeof payload?.duration_years === 'number'
          ? payload.duration_years
          : (typeof payload?.duration === 'number' ? payload.duration : (current?.duration_years ?? null)),
        updated_at: new Date().toISOString(),
      }
      const { data } = await api.patch(`${ENDPOINTS.PROGRAMS}/${id}`, body)
      return ok(data, 'Program updated')
    } catch (e) {
      return fail(e, `Failed to update program with ID: ${id}`)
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

  /* ---------------- Catalog ---------------- */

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

  // helper: set programId on each selected department
  async attachDepartments(programId, departmentIds = []) {
    try {
      const tasks = departmentIds.map((id) =>
        api.patch(`${ENDPOINTS.DEPARTMENTS}/${id}`, {
          programId,
          updated_at: new Date().toISOString(),
        })
      )
      await Promise.all(tasks)
      return ok(true, 'Departments attached to program')
    } catch (e) {
      return fail(e, 'Failed to attach departments to program')
    }
  },
  // helper: remove a department from a program snapshot
async removeDepartmentFromProgram(programId, departmentId) {
  try {
    const prog = await api.get(`${ENDPOINTS.PROGRAMS}/${programId}`).then(r => r.data).catch(() => null)
    if (!prog) return ok(true, 'No program snapshot to update')

    const depId = String(departmentId)
    const nextDeptIds = (prog.departmentIds || []).map(String).filter(id => id !== depId)
    const nextSemByDept = (prog.semestersByDepartment || []).filter(e => String(e.departmentId) !== depId)

    const { data } = await api.patch(`${ENDPOINTS.PROGRAMS}/${programId}`, {
      ...prog,
      departmentIds: nextDeptIds,
      semestersByDepartment: nextSemByDept,
      updated_at: new Date().toISOString(),
    })
    return ok(data, 'Program snapshot updated (department removed)')
  } catch (e) {
    return fail(e, 'Failed to update program snapshot (detach dept)')
  }
},
// add inside your exported ProgramCRUD object
async removeDepartmentFromProgram(programId, departmentId) {
  try {
    const id = String(programId)
    const depId = String(departmentId)
    const { data: prog } = await api.get(`${ENDPOINTS.PROGRAMS}/${id}`).catch(() => ({ data: null }))
    if (!prog) return ok(true, 'No snapshot to update')

    const nextDeptIds = (prog.departmentIds || []).map(String).filter(d => d !== depId)
    const nextSemByDept = (prog.semestersByDepartment || []).filter(e => String(e.departmentId) !== depId)

    await api.patch(`${ENDPOINTS.PROGRAMS}/${id}`, {
      ...prog,
      departmentIds: nextDeptIds,
      semestersByDepartment: nextSemByDept,
      updated_at: new Date().toISOString(),
    })
    return ok(true, 'Department removed from program snapshot')
  } catch (e) {
    return fail(e, 'Failed to update program snapshot')
  }
}


}

export default ProgramCRUD
