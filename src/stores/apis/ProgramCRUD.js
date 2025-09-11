// /src/stores/apis/ProgramCRUD.js
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000'
const ENDPOINTS = {
  PROGRAMS: '/programs',
  DEPARTMENTS: '/departments',
  SUB_DEPARTMENTS: '/subDepartments',
  PROGRAM_SUB_DEPARTMENTS: '/programSubDepartments',
  PROGRAM_SUBJECTS: '/programSubjects',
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
  (error) => { console.error('❌ [Programs] Error:', error.response?.data || error.message); return Promise.reject(error) }
)

const ok   = (data, message='OK', extra={}) => ({ success: true, data, message, ...extra })
const fail = (error, fallback='Request failed') => {
  const message = error?.response?.data?.message || error?.message || fallback
  return { success: false, data: null, message, error }
}

const asId = (v) => String(v ?? '')

const ProgramCRUD = {
  /* ---------------- Programs ---------------- */

  async listAll(params = {}) {
    try {
      const { data } = await api.get(ENDPOINTS.PROGRAMS, { params })
      return ok(Array.isArray(data) ? data : [], 'Programs fetched')
    } catch (e) { return fail(e, 'Failed to fetch programs') }
  },

  async getById(id) {
    try {
      const { data } = await api.get(`${ENDPOINTS.PROGRAMS}/${id}`, { params: { _: Date.now() } })
      return ok(data, 'Program fetched')
    } catch (e) { return fail(e, `Failed to fetch program with ID: ${id}`) }
  },

  async create(payload) {
    try {
      const body = {
        code: payload.code ?? null,
        name: payload.name ?? '',
        degree_level: payload.degree_level ?? payload.degree ?? '',
        duration_years: typeof payload.duration_years === 'number'
          ? payload.duration_years
          : (payload.duration ?? null),
        departmentIds: Array.isArray(payload.departmentIds) ? payload.departmentIds : [],
        semestersByDepartment: Array.isArray(payload.semestersByDepartment) ? payload.semestersByDepartment : [],
        semesters: payload.semesters ?? undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      const { data } = await api.post(ENDPOINTS.PROGRAMS, body)
      return ok(data, 'Program created')
    } catch (e) { return fail(e, 'Failed to create program') }
  },

  async update(id, payload, current) {
    try {
      const body = {
        code: payload?.code ?? current?.code ?? null,
        name: payload?.name ?? current?.name ?? '',
        degree_level: payload?.degree_level ?? payload?.degree ?? current?.degree_level ?? '',
        duration_years: typeof payload?.duration_years === 'number'
          ? payload.duration_years
          : (typeof payload?.duration === 'number' ? payload.duration : (current?.duration_years ?? null)),
        updated_at: new Date().toISOString(),
      }
      const { data } = await api.patch(`${ENDPOINTS.PROGRAMS}/${id}`, body)
      return ok(data, 'Program updated')
    } catch (e) { return fail(e, `Failed to update program with ID: ${id}`) }
  },

  async delete(id) {
    try { await api.delete(`${ENDPOINTS.PROGRAMS}/${id}`); return ok(true, 'Program deleted') }
    catch (e) { return fail(e, `Failed to delete program with ID: ${id}`) }
  },

  /* ---------------- Catalog ---------------- */
  async listDepartments() {
    try { const { data } = await api.get(ENDPOINTS.DEPARTMENTS, { params: { _: Date.now() } }); return ok(Array.isArray(data) ? data : [], 'Departments fetched') }
    catch (e) { return fail(e, 'Failed to fetch departments') }
  },

  async listSubDepartments() {
    try { const { data } = await api.get(ENDPOINTS.SUB_DEPARTMENTS, { params: { _: Date.now() } }); return ok(Array.isArray(data) ? data : [], 'Sub-departments fetched') }
    catch (e) { return fail(e, 'Failed to fetch sub-departments') }
  },

  async listProgramSubDepartments() {
    try { const { data } = await api.get(ENDPOINTS.PROGRAM_SUB_DEPARTMENTS, { params: { _: Date.now() } }); return ok(Array.isArray(data) ? data : [], 'Program-SubDept relations fetched') }
    catch (e) { return fail(e, 'Failed to fetch program-subDepartment relations') }
  },

  async listProgramSubjects() {
    try { const { data } = await api.get(ENDPOINTS.PROGRAM_SUBJECTS, { params: { _: Date.now() } }); return ok(Array.isArray(data) ? data : [], 'Program-Subjects fetched') }
    catch (e) { return fail(e, 'Failed to fetch program subjects') }
  },

  // set programId on each selected department
  async attachDepartments(programId, departmentIds = []) {
    try {
      const tasks = departmentIds.map((id) =>
        api.patch(`${ENDPOINTS.DEPARTMENTS}/${id}`, { programId, updated_at: new Date().toISOString() })
      )
      await Promise.all(tasks)
      return ok(true, 'Departments attached to program')
    } catch (e) { return fail(e, 'Failed to attach departments to program') }
  },

  // Remove a department everywhere (snapshot + relations), robust to type mismatches / empty relations
  async removeDepartmentEverywhere(programId, departmentId) {
    try {
      const pid = asId(programId)
      const did = asId(departmentId)

      // 0) fetch full catalogs once to avoid json-server filter type issues
      const [allSds, allPsd, allPs] = await Promise.all([
        api.get(ENDPOINTS.SUB_DEPARTMENTS).then(r => Array.isArray(r.data) ? r.data : []),
        api.get(ENDPOINTS.PROGRAM_SUB_DEPARTMENTS).then(r => Array.isArray(r.data) ? r.data : []),
        api.get(ENDPOINTS.PROGRAM_SUBJECTS).then(r => Array.isArray(r.data) ? r.data : []),
      ])

      // subDepartments that belong to the removed department
      const sds = allSds.filter(s => asId(s.departmentId) === did)
      const subIds = new Set(sds.map(s => asId(s.id)))

      // 1) remove programSubDepartments for those subDepartments
      const psdToDelete = allPsd.filter(x => asId(x.programId) === pid && subIds.has(asId(x.subDepartmentId)))
      await Promise.all(psdToDelete.map(x => api.delete(`${ENDPOINTS.PROGRAM_SUB_DEPARTMENTS}/${x.id}`)))

      // 2) remove programSubjects for those subDepartments
      const psToDelete = allPs.filter(x => asId(x.programId) === pid && subIds.has(asId(x.subDepartmentId)))
      await Promise.all(psToDelete.map(x => api.delete(`${ENDPOINTS.PROGRAM_SUBJECTS}/${x.id}`)))

      // 3) update program snapshot: drop departmentId and its semesters entry
      const prog = await api.get(`${ENDPOINTS.PROGRAMS}/${pid}`, { params: { _: Date.now() } })
        .then(r => r.data)
        .catch(() => null)

      if (prog) {
        const nextDeptIds = (Array.isArray(prog.departmentIds) ? prog.departmentIds.map(asId) : []).filter(x => x !== did)
        const nextSBD = (Array.isArray(prog.semestersByDepartment) ? prog.semestersByDepartment : [])
          .filter(e => asId(e.departmentId) !== did)
        await api.patch(`${ENDPOINTS.PROGRAMS}/${pid}`, {
          departmentIds: nextDeptIds,
          semestersByDepartment: nextSBD,
          updated_at: new Date().toISOString(),
        })
      }

      return ok(true, 'Program cleaned for removed department')
    } catch (e) { return fail(e, 'Failed to remove department from program') }
  },
}

export default ProgramCRUD
