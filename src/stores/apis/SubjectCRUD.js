// SubjectCRUD.js
import api from './axios.js';

const MOCK_ENABLED = false;

/** ---------- Gradebook defaults ---------- */
const GRADEBOOK_DEFAULTS = [
  { name: 'Attendance', percent: 10 },
  { name: 'Assignment', percent: 20 },
  { name: 'Homework',  percent: 10 },
  { name: 'Midterm',   percent: 20 },
  { name: 'Final Exam',percent: 40 },
];
export function getDefaultGradebooks () {
  return GRADEBOOK_DEFAULTS.map(g => ({ ...g }));
}

/** ---------- Seed: Departments & Sub-Departments ---------- */
const DEPARTMENTS_SEED = [
  { id: 1, name: 'Information Technology' },
  { id: 2, name: 'Business Administration' },
  { id: 3, name: 'Engineering' },
  { id: 4, name: 'Mathematics' },
];

// Each sub-department belongs to a department_id
const SUB_DEPARTMENTS_SEED = [
  // IT
  { id: 11, name: 'Software Engineering', department_id: 1 },
  { id: 12, name: 'Network & Security',   department_id: 1 },
  { id: 13, name: 'Data Science',         department_id: 1 },
  // BA
  { id: 21, name: 'Marketing',            department_id: 2 },
  { id: 22, name: 'Finance',              department_id: 2 },
  { id: 23, name: 'HR Management',        department_id: 2 },
  // ENG
  { id: 31, name: 'Civil',                department_id: 3 },
  { id: 32, name: 'Mechanical',           department_id: 3 },
  { id: 33, name: 'Electrical',           department_id: 3 },
  // MATH
  { id: 41, name: 'Pure Math',            department_id: 4 },
  { id: 42, name: 'Applied Math',         department_id: 4 },
];

let SUBJECTS_SEED = [
  {
    id: 101,
    subject_code: 'IT101',
    subject_name: 'Intro to Programming',
    credit: 3,
    total_hours: 60,
    practice_hours: 30,
    sub_department_id: 11,               // 👈 store sub-dept id
    description: 'Variables, control flow, functions (JS).',
    program_id: 1,
    gradebooks: getDefaultGradebooks(),
  },
  {
    id: 102,
    subject_code: 'IT201',
    subject_name: 'Database Systems',
    credit: 4,
    total_hours: 75,
    practice_hours: 30,
    sub_department_id: 11,
    description: 'Relational model, SQL, normalization.',
    program_id: 1,
    gradebooks: getDefaultGradebooks(),
  },
  {
    id: 201,
    subject_code: 'BA110',
    subject_name: 'Principles of Marketing',
    credit: 2,
    total_hours: 60,
    practice_hours: 15,
    sub_department_id: 21,
    description: 'Market segmentation, 4Ps, strategy.',
    program_id: 2,
    gradebooks: getDefaultGradebooks(),
  },
  {
    id: 301,
    subject_code: 'ENG120',
    subject_name: 'Statics',
    credit: 3,
    total_hours: 60,
    practice_hours: 15,
    sub_department_id: 31,
    description: 'Forces, moments, equilibrium.',
    program_id: 3,
    gradebooks: getDefaultGradebooks(),
  },
  {
    id: 401,
    subject_code: 'MATH101',
    subject_name: 'Calculus I',
    credit: 4,
    total_hours: 75,
    practice_hours: 30,
    sub_department_id: 41,
    description: 'Limits, derivatives, applications.',
    program_id: 4,
    gradebooks: getDefaultGradebooks(),
  },
];

/** Helpers */
const wait = (ms = 250) => new Promise(r => setTimeout(r, ms));
let __mockId = 5000;
const nextId = () => ++__mockId;

/** ---------- Endpoints ---------- */
// If your axios baseURL already ends with /api
const ENDPOINTS = {
  LIST: 'managements/get_all_subjects',
  CREATE: 'managements/create_subject',
  UPDATE: (id) => `managements/update_subject/${id}`,
  DELETE: (id) => `managements/remove_subject/${id}`,
  DETAIL: (id) => `managements/get_detail_subject/${id}`,
  DEPARTMENTS: 'managements/get_all_department',
  SUB_DEPARTMENTS: 'managements/get_all_sub_department', // <= add this for sub-depts
};

const ok   = (data, message='OK', extra={}) => ({ success: true, data, message, ...extra });
const fail = (error, fallback='Request failed') => {
  const message = error?.response?.data?.message || error?.message || fallback;
  return { success: false, data: null, message };
};

/** CSV helpers (now include both Department & Sub-Department) */
function csvEscape(v){ if(v==null)return ''; const s=String(v); return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s }
function toCSV(rows, resolveNames) {
  const header = ['Subject Code','Subject Name','Credit','Total Hour','Practice Hour','Department','Sub-Department','Description'];
  const out = [header.join(',')];
  for (const r of rows) {
    const names = resolveNames(r.sub_department_id, r.department_id);
    out.push([
      csvEscape(r.subject_code||''),
      csvEscape(r.subject_name||''),
      csvEscape(r.credit??0),
      csvEscape(r.total_hours??0),
      csvEscape(r.practice_hours??0),
      csvEscape(names.departmentName),
      csvEscape(names.subDepartmentName),
      csvEscape(r.description||''),
    ].join(','));
  }
  return '\uFEFF' + out.join('\n');
}
function downloadTextFile(content, filename) {
  const blob = new Blob([content], { type:'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

/** ---------- Mock implementations ---------- */
function applyListFilters(list, filters = {}) {
  let data = [...list];
  const q = String(filters.search||'').toLowerCase();
  if (q) {
    data = data.filter(s =>
      String(s.subject_name||'').toLowerCase().includes(q) ||
      String(s.subject_code||'').toLowerCase().includes(q) ||
      String(s.description||'').toLowerCase().includes(q)
    );
  }
  if (filters.department_id) {
    // filter via sub-dept’s parent department
    const subDeptById = new Map(SUB_DEPARTMENTS_SEED.map(sd => [String(sd.id), sd]));
    data = data.filter(s => {
      const sd = subDeptById.get(String(s.sub_department_id));
      return sd && String(sd.department_id) === String(filters.department_id);
    });
  }
  if (filters.credit) data = data.filter(s => String(s.credit) === String(filters.credit));
  if (filters.total_hours !== '' && filters.total_hours != null) data = data.filter(s => String(s.total_hours) === String(filters.total_hours));
  return data;
}

async function mockListSubjects(params = {}) {
  await wait();
  const page = Number(params.page||1);
  const per_page = 10;
  const filtered = applyListFilters(SUBJECTS_SEED, params);
  const total = filtered.length;
  const last_page = Math.max(1, Math.ceil(total/per_page));
  const from = (page-1)*per_page;
  const data = filtered.slice(from, from+per_page);
  const meta = { current_page: page, from: total?from+1:0, to: Math.min(from+per_page,total), total, per_page, last_page };
  return ok(data, 'Subjects (mock) retrieved', { meta });
}
async function mockGetSubjectById(id){ await wait(); const f=SUBJECTS_SEED.find(s=>String(s.id)===String(id)); return f?ok(f,'Subject (mock) retrieved'):fail(null,'Subject not found') }
async function mockCreateSubject(payload){
  await wait();
  const rec = {
    ...payload,
    id: nextId(),
    sub_department_id: payload.sub_department_id, // required from form
    gradebooks: (Array.isArray(payload.gradebooks) && payload.gradebooks.length)
      ? payload.gradebooks.map(g=>({ name:g.name, percent:Number(g.percent)||0 }))
      : getDefaultGradebooks(),
  };
  SUBJECTS_SEED.unshift(rec);
  return ok(rec,'Subject (mock) created');
}
async function mockUpdateSubject(id,payload){
  await wait();
  const i = SUBJECTS_SEED.findIndex(s=>String(s.id)===String(id));
  if(i===-1) return fail(null,'Subject not found');
  const gb = Array.isArray(payload.gradebooks)
    ? payload.gradebooks.map(g=>({ name:g.name, percent:Number(g.percent)||0 }))
    : SUBJECTS_SEED[i].gradebooks;
  SUBJECTS_SEED[i] = { ...SUBJECTS_SEED[i], ...payload, gradebooks: gb };
  return ok(SUBJECTS_SEED[i],'Subject (mock) updated');
}
async function mockDeleteSubject(id){ await wait(); const i=SUBJECTS_SEED.findIndex(s=>String(s.id)===String(id)); if(i===-1) return fail(null,'Subject not found'); SUBJECTS_SEED.splice(i,1); return ok(true,'Subject (mock) deleted') }
async function mockDepartments(){ await wait(); return ok([...DEPARTMENTS_SEED],'Departments (mock) retrieved') }
async function mockSubDepartments(){ await wait(); return ok([...SUB_DEPARTMENTS_SEED],'Sub-departments (mock) retrieved') }

/** ---------- Public API ---------- */
const SubjectCRUD = {
  async getSubjects(params = {}) {
    if (MOCK_ENABLED) return mockListSubjects(params);
    try {
      const { data } = await api.get(ENDPOINTS.LIST, { params });
      const p = data?.subjects ?? {};
      const list = Array.isArray(p?.data) ? p.data : [];
      const meta = {
        current_page: p?.current_page ?? 1,
        from: p?.from ?? 0,
        to: p?.to ?? 0,
        total: p?.total ?? 0,
        per_page: p?.per_page ?? 10,
        last_page: p?.last_page ?? 1,
      };
      return ok(list, 'Subjects retrieved successfully', { meta });
    } catch (e) {
      console.warn('⚠️ getSubjects API failed; using mock:', e);
      return mockListSubjects(params);
    }
  },

  async getSubjectById(id) {
    if (MOCK_ENABLED) return mockGetSubjectById(id);
    try {
      const { data } = await api.get(ENDPOINTS.DETAIL(id));
      const payload = data?.data ?? data;
      return ok(payload, 'Subject retrieved successfully');
    } catch (e) {
      console.warn('⚠️ getSubjectById API failed; using mock:', e);
      return mockGetSubjectById(id);
    }
  },

  async createSubject(payload) {
    // ensure gradebooks default + keep sub_department_id from form
    const withDefaults = {
      ...payload,
      gradebooks: (Array.isArray(payload.gradebooks) && payload.gradebooks.length)
        ? payload.gradebooks
        : getDefaultGradebooks(),
    };
    if (MOCK_ENABLED) return mockCreateSubject(withDefaults);
    try {
      const { data } = await api.post(ENDPOINTS.CREATE, withDefaults);
      const body = data?.data ?? data;
      return ok(body, data?.message || 'Subject created successfully');
    } catch (e) {
      console.warn('⚠️ createSubject API failed; using mock:', e);
      return mockCreateSubject(withDefaults);
    }
  },

  async updateSubject(id, payload) {
    if (MOCK_ENABLED) return mockUpdateSubject(id, payload);
    try {
      const { data } = await api.put(ENDPOINTS.UPDATE(id), payload);
      const body = data?.data ?? data;
      return ok(body, data?.message || 'Subject updated successfully');
    } catch (e) {
      console.warn('⚠️ updateSubject API failed; using mock:', e);
      return mockUpdateSubject(id, payload);
    }
  },

  async deleteSubject(id) {
    if (MOCK_ENABLED) return mockDeleteSubject(id);
    try {
      const { data } = await api.delete(ENDPOINTS.DELETE(id));
      return ok(data, data?.message || 'Subject deleted successfully');
    } catch (e) {
      console.warn('⚠️ deleteSubject API failed; using mock:', e);
      return mockDeleteSubject(id);
    }
  },

  async getAllDepartments() {
    if (MOCK_ENABLED) return mockDepartments();
    try {
      const { data } = await api.get(ENDPOINTS.DEPARTMENTS);
      const arr = Array.isArray(data?.all_department) ? data.all_department : [];
      if (!arr.length) return mockDepartments();
      return ok(arr, 'Departments retrieved successfully');
    } catch (e) {
      console.warn('⚠️ getAllDepartments API failed; using mock:', e);
      return mockDepartments();
    }
  },

  async getAllSubDepartments() {
    if (MOCK_ENABLED) return mockSubDepartments();
    try {
      // If you don’t have a backend endpoint yet, fall back to mock seeds
      if (!ENDPOINTS.SUB_DEPARTMENTS) return mockSubDepartments();
      const { data } = await api.get(ENDPOINTS.SUB_DEPARTMENTS);
      const arr = Array.isArray(data?.all_sub_department) ? data.all_sub_department : [];
      if (!arr.length) return mockSubDepartments();
      return ok(arr, 'Sub-departments retrieved successfully');
    } catch (e) {
      console.warn('⚠️ getAllSubDepartments API failed; using mock:', e);
      return mockSubDepartments();
    }
  },

  async getAllSubjectsAllPages(currentFilters = {}) {
    if (MOCK_ENABLED) {
      const filtered = applyListFilters(SUBJECTS_SEED, currentFilters);
      return ok(filtered, 'All subjects (mock) retrieved');
    }
    try {
      const all = [];
      let page = 1, last = 1;
      do {
        const params = { page, ...currentFilters };
        const res = await this.getSubjects(params);
        if (!res.success) return res;
        all.push(...res.data);
        last = Number(res.meta?.last_page || 1);
        page += 1;
      } while (page <= last);
      return ok(all, 'All subjects retrieved successfully');
    } catch (e) {
      console.warn('⚠️ getAllSubjectsAllPages API failed; using mock:', e);
      const filtered = applyListFilters(SUBJECTS_SEED, currentFilters);
      return ok(filtered, 'All subjects (mock) retrieved');
    }
  },
  async getAllSubDepartments() {
  if (MOCK_ENABLED) return mockSubDepartments();
  try {
    const { data } = await api.get(ENDPOINTS.SUB_DEPARTMENTS);
    // expect { all_sub_department: [{id, name, department_id}, ...] }
    const arr = Array.isArray(data?.all_sub_department) ? data.all_sub_department : [];
    if (!arr.length) return mockSubDepartments(); // keep UI usable
    return ok(arr, 'Sub-departments retrieved');
  } catch (e) {
    console.warn('⚠️ getAllSubDepartments API failed; using mock:', e);
    return mockSubDepartments();
  }
},


  async exportSubjectsCSV(filters = {}) {
    try {
      const [deptRes, subRes] = await Promise.all([
        this.getAllDepartments(),
        this.getAllSubDepartments()
      ]);
      const deptById = new Map((deptRes.success ? deptRes.data : []).map(d => [String(d.id), d]));
      const subById  = new Map((subRes.success ? subRes.data  : []).map(sd => [String(sd.id), sd]));

      const resolveNames = (sub_department_id, department_id) => {
        const sd = subById.get(String(sub_department_id));
        const depId = department_id ?? sd?.department_id;
        const dep = deptById.get(String(depId));
        return {
          departmentName: dep?.name || '-',
          subDepartmentName: sd?.name || '-',
        };
      };

      const allRes = await this.getAllSubjectsAllPages(filters);
      if (!allRes.success) return allRes;

      const csv = toCSV(allRes.data, resolveNames);
      const ts = new Date().toISOString().replace('T','_').replace(/:\d{2}\.\d{3}Z$/,'').replace(/:/g,'-');
      downloadTextFile(csv, `subjects_${ts}.csv`);
      return ok(true, 'Export completed');
    } catch (e) {
      return fail(e, 'Failed to export subjects');
    }
  },
};

export default SubjectCRUD;
