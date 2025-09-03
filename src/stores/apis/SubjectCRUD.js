// SubjectCRUD.js
import axios from 'axios'

/** ---------- Base (json-server) ---------- */
const API_BASE_URL = 'http://localhost:3000'
const ENDPOINTS = {
  SUBJECTS: '/subjects',
  DEPARTMENTS: '/departments',
  SUB_DEPARTMENTS: '/subDepartments',
}

// axios instance (same style as your TeacherCRUD)
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(
  (config) => { console.log(`🚀 [Subjects] ${config.method?.toUpperCase()} ${config.url}`); return config },
  (error) => Promise.reject(error)
)
api.interceptors.response.use(
  (res) => { console.log(`✅ [Subjects] ${res.status} ${res.config.url}`); return res },
  (error) => {
    console.error('❌ [Subjects] Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

const ok   = (data, message='OK', extra={}) => ({ success: true, data, message, ...extra })
const fail = (error, fallback='Request failed') => {
  const message = error?.response?.data?.message || error?.message || fallback
  return { success: false, data: null, message, error }
}

/** ---------- Gradebook defaults (named export for Add/Edit forms) ---------- */
const GRADEBOOK_DEFAULTS = [
  { name: 'Attendance',  percent: 10 },
  { name: 'Assignment',  percent: 20 },
  { name: 'Homework',    percent: 10 },
  { name: 'Midterm',     percent: 20 },
  { name: 'Final Exam',  percent: 40 },
]
export function getDefaultGradebooks () {
  return GRADEBOOK_DEFAULTS.map(g => ({ ...g }))
}

/** ---------- CSV helpers ---------- */
function csvEscape(v){ if(v==null) return ''; const s=String(v); return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s }
function toCSV(rows, resolveNames) {
  const header = ['Subject Code','Subject Name','Credit','Total Hour','Practice Hour','Department','Sub-Department','Description']
  const out = [header.join(',')]
  for (const r of rows) {
    const names = resolveNames(r.sub_department_id ?? r.subDepartmentId, r.department_id ?? r.departmentId)
    out.push([
      csvEscape(r.subject_code || r.code || r.subjectCode || r.course_code || ''),
      csvEscape(r.subject_name || r.name || r.title || r.subject || r.subjectName || ''),
      csvEscape(r.credit ?? 0),
      csvEscape((r.total_hours ?? r.total_hour ?? r.totalTime ?? r.totalHours ?? 0)),
      csvEscape((r.practice_hours ?? r.practice_hour ?? r.practiceTime ?? r.practiceHours ?? 0)),
      csvEscape(names.departmentName),
      csvEscape(names.subDepartmentName),
      csvEscape(r.description || ''),
    ].join(','))
  }
  return '\uFEFF' + out.join('\n')
}
function downloadTextFile(content, filename) {
  const blob = new Blob([content], { type:'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a)
  a.click(); a.remove(); URL.revokeObjectURL(url)
}

/** ---------- CRUD ---------- */
const SubjectCRUD = {
  /**
   * List subjects (server-side pagination + filters).
   * params: { page=1, per_page=10, q, department_id, credit, total_hours, _sort, _order }
   */
async getSubjects(params = {}) {
  try {
    const {
      page = 1, per_page = 10, q,
      department_id, credit, total_hours,
      _sort, _order,
    } = params

    const query = {
      _page: page,
      _limit: per_page,
      ...(q ? { q } : {}),
      ...(department_id ? { department_id } : {}),
      ...(credit ? { credit } : {}),
      // pass both keys; json-server will match the real field (totalHours)
      ...(total_hours !== '' && total_hours != null ? { total_hours, totalHours: total_hours } : {}),
      ...(_sort ? { _sort } : {}),
      ...(_order ? { _order } : {}),
    }

    const res = await api.get(ENDPOINTS.SUBJECTS, { params: query })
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
    return ok(list, 'Subjects fetched', { meta })
  } catch (e) {
    return fail(e, 'Failed to fetch subjects')
  }
},

  async getSubjectById(id) {
    try {
      const { data } = await api.get(`${ENDPOINTS.SUBJECTS}/${id}`)
      return ok(data, 'Subject fetched')
    } catch (e) {
      return fail(e, `Failed to fetch subject with ID: ${id}`)
    }
  },

  async createSubject(payload) {
    try {
      const body = {
        gradebooks: Array.isArray(payload.gradebooks) && payload.gradebooks.length
          ? payload.gradebooks
          : getDefaultGradebooks(),
        ...payload,
      }
      const { data } = await api.post(ENDPOINTS.SUBJECTS, body)
      return ok(data, 'Subject created')
    } catch (e) {
      return fail(e, 'Failed to create subject')
    }
  },

  async updateSubject(id, payload) {
    try {
      const { data } = await api.put(`${ENDPOINTS.SUBJECTS}/${id}`, {
        ...payload,
        updated_at: new Date().toISOString(),
      })
      return ok(data, 'Subject updated')
    } catch (e) {
      return fail(e, `Failed to update subject with ID: ${id}`)
    }
  },

  async deleteSubject(id) {
    try {
      await api.delete(`${ENDPOINTS.SUBJECTS}/${id}`)
      return ok(true, 'Subject deleted')
    } catch (e) {
      return fail(e, `Failed to delete subject with ID: ${id}`)
    }
  },

  async getAllDepartments() {
    try {
      const { data } = await api.get(ENDPOINTS.DEPARTMENTS)
      return ok(Array.isArray(data) ? data : [], 'Departments fetched')
    } catch (e) {
      return fail(e, 'Failed to fetch departments')
    }
  },

  async getAllSubDepartments() {
    try {
      const { data } = await api.get(ENDPOINTS.SUB_DEPARTMENTS)
      return ok(Array.isArray(data) ? data : [], 'Sub-departments fetched')
    } catch (e) {
      return fail(e, 'Failed to fetch sub-departments')
    }
  },

  /** Get all (iterate pages) – useful for CSV export */
  async getAllSubjectsAllPages(filters = {}) {
    try {
      const per = 200
      let page = 1
      const all = []
      while (true) {
        const res = await this.getSubjects({ ...filters, page, per_page: per })
        if (!res.success) return res
        all.push(...res.data)
        if (res.data.length < per || page >= (res.meta?.last_page || 1)) break
        page += 1
      }
      return ok(all, 'All subjects fetched')
    } catch (e) {
      return fail(e, 'Failed to fetch all subjects')
    }
  },

  /** CSV Export */
  async exportSubjectsCSV(filters = {}) {
    try {
      const [deptRes, subRes, allRes] = await Promise.all([
        this.getAllDepartments(),
        this.getAllSubDepartments(),
        this.getAllSubjectsAllPages(filters),
      ])
      if (!allRes.success) return allRes

      const deptById = new Map((deptRes.success ? deptRes.data : []).map(d => [String(d.id), d]))
      const subById  = new Map((subRes.success  ? subRes.data  : []).map(sd => [String(sd.id), sd]))

      const resolveNames = (sub_department_id, department_id) => {
        const sd = subById.get(String(sub_department_id))
        const depId = department_id ?? sd?.department_id ?? sd?.departmentId
        const dep = deptById.get(String(depId))
        return {
          departmentName: dep?.name || '-',
          subDepartmentName: sd?.name || '-',
        }
      }

      const csv = toCSV(allRes.data, resolveNames)
      const ts = new Date().toISOString().replace('T','_').replace(/:\d{2}\.\d{3}Z$/,'').replace(/:/g,'-')
      downloadTextFile(csv, `subjects_${ts}.csv`)
      return ok(true, 'Export completed')
    } catch (e) {
      return fail(e, 'Failed to export subjects')
    }
  },
}

export default SubjectCRUD
