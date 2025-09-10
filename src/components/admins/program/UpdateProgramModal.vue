<template>
  <form @submit.prevent="submit" class="max-w-none">
    <div class="space-y-8">
      <!-- ============= Program Information ============= -->
      <section class="rounded-xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
        <div class="flex items-center gap-2 px-4 py-3 border-b bg-gray-50">
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-xs font-bold">i</span>
          <h3 class="font-semibold">Program Information</h3>
        </div>

        <div class="px-4 py-4">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <!-- Program Code + Suggest -->
            <div class="flex flex-col">
              <label class="text-sm font-medium mb-1">Program Code</label>
              <div class="flex gap-2">
                <input
                  v-model="form.program_code"
                  type="text"
                  placeholder="e.g. BSE25-001"
                  class="h-10 rounded-2xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6] flex-1"
                />
                <button
                  v-if="!form.program_code?.trim()"
                  type="button"
                  @click="applySuggestedCode()"
                  :disabled="suggesting || !form.program_name.trim()"
                  class="whitespace-nowrap rounded-xl bg-gray-900 text-white px-3 py-2 text-sm font-semibold hover:bg-black disabled:opacity-60"
                  title="Suggest a code based on the program name"
                >
                  {{ suggesting ? '...' : 'Suggest' }}
                </button>
              </div>
              <p v-if="suggestedCode && suggestedCode !== form.program_code" class="text-xs text-gray-500 mt-1">
                Suggested:
                <button type="button" class="underline" @click.prevent="form.program_code = suggestedCode">
                  {{ suggestedCode }}
                </button>
              </p>
            </div>

            <!-- Program Name -->
            <div class="flex flex-col">
              <label class="text-sm font-medium mb-1">Program Name</label>
              <input
                v-model="form.program_name"
                type="text"
                placeholder="Enter Program Name"
                class="h-10 rounded-2xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]"
              />
              <p v-if="errors.program_name" class="text-red-600 text-sm mt-1">{{ errors.program_name }}</p>
            </div>

            <!-- Degree Level -->
            <div class="flex flex-col">
              <label class="text-sm font-medium mb-1">
                Degree Level <span class="text-red-600">*</span>
              </label>
              <select
                v-model="form.degree_level"
                required
                class="h-10 rounded-2xl border px-3 outline-none bg-white focus:ring-2 focus:ring-[#235AA6]"
              >
                <option value="">Select degree level</option>
                <option v-for="opt in degreeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
              <p v-if="errors.degree_level" class="text-red-600 text-sm mt-1">{{ errors.degree_level }}</p>
            </div>

            <!-- Duration -->
            <div class="flex flex-col">
              <label class="text-sm font-medium mb-1">
                Duration (years) <span class="text-red-600">*</span>
              </label>
              <input
                v-model.number="form.duration_years"
                type="number" min="1"
                placeholder="Enter Duration"
                class="h-10 rounded-2xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]"
                required
              />
              <p v-if="errors.duration_years" class="text-red-600 text-sm mt-1">{{ errors.duration_years }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ============= Departments & Subjects (no accordion) ============= -->
      <section class="rounded-xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
        <div class="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-xs font-bold">i</span>
            <h3 class="font-semibold">Departments & Subjects</h3>
          </div>
          <button
            type="button"
            @click="addDepartmentSection"
            class="inline-flex items-center gap-2 rounded-xl bg-[#235AA6] px-3 py-1.5 text-white font-semibold shadow hover:bg-[#1f4f93]"
          >
            <span class="text-xs leading-none">+</span>
            <span class="text-xs">Add Department</span>
          </button>
        </div>

        <div class="px-4 py-4 space-y-3">
          <div
            v-for="(sec, idx) in sections"
            :key="sec.id"
            class="rounded-xl bg-white shadow-sm border border-gray-200"
          >
            <!-- Department row -->
            <div class="flex items-center justify-between px-4 py-3">
              <div class="flex items-center gap-3">
                <label class="text-sm text-gray-700">Department</label>
                <select
                  v-model="sec.departmentId"
                  @change="onDepartmentChanged(sec)"
                  class="border-black border rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-black min-w-[16rem]"
                >
                  <option value="">Select department…</option>
                  <option v-for="d in departments" :key="d.id" :value="String(d.id)">
                    {{ d.name || d.department_name }}
                  </option>
                </select>
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="p-2 rounded bg-red-600 hover:bg-red-700"
                  @click.stop="removeDepartmentSection(idx)"
                  title="Remove this department section"
                >
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <path d="M6 6l12 12M18 6L6 18" stroke="white" stroke-width="2" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
            </div>

            <!-- Semester 1 -->
            <div class="px-5 pb-5 pt-0 space-y-2">
              <div class="flex justify-between items-center">
                <div class="text-xs text-gray-700 font-medium">Semester 1</div>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded bg-gray-800 text-white text-xs px-2 py-1 hover:bg-black"
                  @click="addRow(sec.sem1)"
                  :disabled="!sec.departmentId"
                  title="Add subject"
                >
                  + Add Subject
                </button>
              </div>
              <PickerTable
                :rows="sec.sem1"
                :subjects="subjectsByDept[sec.departmentId] || []"
                @remove="(i) => sec.sem1.splice(i,1)"
                @subject-change="(p) => onSubjectPicked(sec, 'sem1', p)"
              />
            </div>

            <!-- Semester 2 -->
            <div class="px-5 pb-5 pt-0 space-y-2">
              <div class="flex justify-between items-center">
                <div class="text-xs text-gray-700 font-medium">Semester 2</div>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded bg-gray-800 text-white text-xs px-2 py-1 hover:bg-black"
                  @click="addRow(sec.sem2)"
                  :disabled="!sec.departmentId"
                  title="Add subject"
                >
                  + Add Subject
                </button>
              </div>
              <PickerTable
                :rows="sec.sem2"
                :subjects="subjectsByDept[sec.departmentId] || []"
                @remove="(i) => sec.sem2.splice(i,1)"
                @subject-change="(p) => onSubjectPicked(sec, 'sem2', p)"
              />
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- ============= Footer (sticky) ============= -->
    <div class="sticky -bottom-5 mt-10 -mx-6 sm:mx-0 bg-white border-t px-6 py-4 -mb-5">
      <div class="flex items-center justify-end gap-3">
        <button
          type="button"
          @click="$emit('cancel')"
          class="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-white font-semibold shadow hover:bg-red-700"
        >
          Cancel
        </button>

        <button
          type="submit"
          :disabled="loading || !canSubmit"
          class="inline-flex items-center gap-2 rounded-xl bg-[#235AA6] px-4 py-2 text-white font-semibold shadow disabled:opacity-60"
        >
          <svg v-if="loading" class="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" opacity="0.25"/>
            <path d="M4 12a 8 8 0 0 1 8-8" stroke="currentColor" stroke-width="4" fill="none"/>
          </svg>
          <span>Save</span>
        </button>
      </div>
    </div>
  </form>
</template>

<script setup>
import { ref, watch, computed, onMounted, h, defineComponent } from 'vue'
import axios from 'axios'

/* ---------- utils ---------- */
const S = v => String(v ?? '')
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`
const JSON_BASE = 'http://localhost:3000'

/* ---------- Subject picker table ---------- */
const PickerTable = defineComponent({
  name: 'PickerTable',
  props: {
    rows: { type: Array, required: true },     // [{ subjectId, name, credit, hour }]
    subjects: { type: Array, required: true }, // dropdown choices
  },
  emits: ['remove', 'subject-change'],
  setup(props, { emit }) {
    return () =>
      h('div', { class: 'overflow-x-auto border rounded-lg' }, [
        h('table', { class: 'min-w-full text-sm' }, [
          h('thead', null, [
            h('tr', { class: 'text-left bg-gray-100' }, [
              h('th', { class: 'px-3 py-2 font-semibold w-72' }, 'Subject'),
              h('th', { class: 'px-3 py-2 font-semibold w-24' }, 'Credit'),
              h('th', { class: 'px-3 py-2 font-semibold w-24' }, 'Hour'),
              h('th', { class: 'px-3 py-2 font-semibold w-16' }, ''),
            ]),
          ]),
          h('tbody', null, [
            ...(props.rows.length
              ? props.rows.map((r, i) =>
                  h('tr', { class: 'border-t', key: i }, [
                    h('td', { class: 'px-3 py-2' }, [
                      h('select', {
                        class: 'w-full border rounded px-2 py-2 bg-white focus:ring-2 focus:ring-black',
                        value: r.subjectId || '',
                        onChange: (e) => emit('subject-change', { index: i, value: e.target.value }),
                      }, [
                        h('option', { value: '' }, 'Select subject…'),
                        ...props.subjects.map(s => h('option', { key: s.id, value: s.id }, s.name)),
                      ])
                    ]),
                    h('td', { class: 'px-3 py-2' }, r.credit ?? ''),
                    h('td', { class: 'px-3 py-2' }, r.hour ?? ''),
                    h('td', { class: 'px-3 py-2 text-right' }, [
                      h('button', {
                        type: 'button',
                        class: 'rounded bg-red-600 hover:bg-red-700 text-white px-2 py-1',
                        onClick: (e) => { e.stopPropagation?.(); emit('remove', i) }
                      }, 'Remove')
                    ]),
                  ])
                )
              : [
                  h('tr', { key: 'empty' }, [
                    h('td', { class: 'px-3 py-3 text-center text-gray-500 italic', colSpan: 4 }, 'No subjects'),
                  ]),
                ]),
          ]),
        ]),
      ])
  },
})

/* ---------- props / emits ---------- */
const props = defineProps({ program: { type: Object, required: true } })
const emit = defineEmits(['success', 'cancel'])

/* ---------- form (top) ---------- */
const BASE_DEGREE_OPTIONS = [
  { label: 'Bachelor',      value: 'Bachelor' },
  { label: 'High Bachelor', value: 'High Bachelor' },
  { label: 'Master',        value: 'Master' },
  { label: 'PhD',           value: 'PhD' }
]
const loading = ref(false)
const errors = ref({})
const suggestedCode = ref('')
const suggesting = ref(false)

const form = ref({
  program_code: '',
  program_name: '',
  degree_level: '',
  duration_years: 1,
})

/* ---------- catalogs ---------- */
const departments = ref([])                 // NOW from json-server only
const subDepartmentsAll = ref([])           // GET /subDepartments
const programSubDepartmentsAll = ref([])    // GET /programSubDepartments
const programSubjectsAll = ref([])          // GET /programSubjects
const subjectsAll = ref([])                 // GET /subjects
const programSnapshot = ref(null)           // GET /programs/:id
const attachedDeptIds = ref([])             // GET /departments?programId=:id

/* ---------- derived: subject choices by department ---------- */
const subjectsByDept = ref({})              // { [deptId]: [{id, name, credit, hour}] }

/* ---------- UI sections ---------- */
const sections = ref([]) // [{ id, departmentId, sem1:[...], sem2:[...] }]
function addDepartmentSection(){ sections.value.push({ id: uid(), departmentId: '', sem1: [], sem2: [] }) }
function removeDepartmentSection(idx){ sections.value.splice(idx, 1) }
function addRow(target){ target.push({ subjectId: '', name: '', credit: null, hour: null }) }

/* ---------- code suggestion ---------- */
function acronymFromName(name = '') {
  if (!name.trim()) return 'PRG'
  const cleaned = name.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim()
  const stop = new Set(['and','of','in','for','the','with','&'])
  const parts = cleaned.split(' ').filter(w => !stop.has(w.toLowerCase()))
  let ac
  if (parts.length >= 2) ac = parts.map(w => w[0]).join('').toUpperCase()
  else {
    const w = parts[0] || 'PRG'
    ac = w.replace(/[aeiou]/gi, '').slice(0,4).toUpperCase()
    if (ac.length < 2) ac = w.slice(0,4).toUpperCase()
  }
  return ac.slice(0,4)
}
function yytwo(){ return String(new Date().getFullYear()).slice(-2) }
async function buildSuggestedCode(name) {
  if (!name?.trim()) return ''
  const prefix = `${acronymFromName(name)}${yytwo()}`
  let n = 1
  return `${prefix}-${String(n).padStart(3, '0')}`
}
async function applySuggestedCode() {
  if (form.value.program_code?.trim()) return
  suggesting.value = true
  try {
    suggestedCode.value = await buildSuggestedCode(form.value.program_name)
    if (suggestedCode.value) form.value.program_code = suggestedCode.value
  } finally { suggesting.value = false }
}

/* ---------- computed ---------- */
const degreeOptions = computed(() => {
  const current = form.value.degree_level
  const exists = BASE_DEGREE_OPTIONS.some(o => o.value === current)
  return exists || !current ? BASE_DEGREE_OPTIONS : [...BASE_DEGREE_OPTIONS, { label: current, value: current }]
})
const canSubmit = computed(() => !!form.value.degree_level && Number(form.value.duration_years) >= 1)

/* ---------- build subjectsByDept ---------- */
function rebuildSubjectsByDept() {
  const byDept = {}
  for (const sd of subDepartmentsAll.value) {
    const deptId = S(sd.departmentId)
    if (!byDept[deptId]) byDept[deptId] = []
  }
  for (const subj of subjectsAll.value) {
    const subDepId = S(subj.sub_department_id ?? subj.subDepartmentId)
    const subDep = subDepartmentsAll.value.find(x => S(x.id) === subDepId)
    if (!subDep) continue
    const deptId = S(subDep.departmentId)
    if (!byDept[deptId]) byDept[deptId] = []
    byDept[deptId].push({
      id: S(subj.id),
      name: subj.subject_name ?? subj.name ?? subj.title ?? '',
      credit: Number(subj.credit ?? 0),
      hour: Number(subj.total_hours ?? subj.totalHours ?? subj.hour ?? 0),
    })
  }
  for (const k of Object.keys(byDept)) {
    const seen = new Set()
    byDept[k] = byDept[k].filter(r => (seen.has(r.id) ? false : (seen.add(r.id), true)))
  }
  subjectsByDept.value = byDept
}
function materializeFromSubjectId(subjectId) {
  const sid = S(subjectId)
  const subj = subjectsAll.value.find(s => S(s.id) === sid)
  return {
    subjectId: sid,
    name: subj ? (subj.subject_name ?? subj.name ?? subj.title ?? '') : '',
    credit: subj ? Number(subj.credit ?? 0) : null,
    hour: subj ? Number(subj.total_hours ?? subj.totalHours ?? subj.hour ?? 0) : null,
  }
}

/* ---------- hydrate sections (relations + snapshot + attached depts) ---------- */
function hydrateSections(program) {
  const programId = S(program.id)

  // union of depts from relations + snapshot + attached
  const relatedDeptIds = new Set(
    programSubDepartmentsAll.value
      .filter(psd => S(psd.programId) === programId)
      .map(psd => {
        const sd = subDepartmentsAll.value.find(x => S(x.id) === S(psd.subDepartmentId))
        return sd ? S(sd.departmentId) : null
      })
      .filter(Boolean)
  )
  const snapDeptIds = Array.isArray(programSnapshot.value?.departmentIds)
    ? programSnapshot.value.departmentIds.map(S) : []
  snapDeptIds.forEach(id => relatedDeptIds.add(S(id)))
  attachedDeptIds.value.forEach(id => relatedDeptIds.add(S(id)))

  const sectionsByDept = {}
  for (const deptId of relatedDeptIds) {
    sectionsByDept[deptId] = { id: uid(), departmentId: deptId, sem1: [], sem2: [] }
  }

  // fill from programSubjects
  const pSubjects = programSubjectsAll.value.filter(ps => S(ps.programId) === programId)
  for (const ps of pSubjects) {
    const sd = subDepartmentsAll.value.find(x => S(x.id) === S(ps.subDepartmentId))
    if (!sd) continue
    const deptId = S(sd.departmentId)
    if (!sectionsByDept[deptId]) sectionsByDept[deptId] = { id: uid(), departmentId: deptId, sem1: [], sem2: [] }
    const row = materializeFromSubjectId(ps.subjectId)
    if (Number(ps.semester) === 1) sectionsByDept[deptId].sem1.push(row)
    else if (Number(ps.semester) === 2) sectionsByDept[deptId].sem2.push(row)
  }

  // fallback to stored snapshot
  if (!pSubjects.length && Array.isArray(programSnapshot.value?.semestersByDepartment)) {
    for (const entry of programSnapshot.value.semestersByDepartment) {
      const deptId = S(entry.departmentId)
      if (!sectionsByDept[deptId]) sectionsByDept[deptId] = { id: uid(), departmentId: deptId, sem1: [], sem2: [] }
      const sem1 = Array.isArray(entry.sem1) ? entry.sem1 : []
      const sem2 = Array.isArray(entry.sem2) ? entry.sem2 : []
      sectionsByDept[deptId].sem1.push(...sem1.map(r => materializeFromSubjectId(r.subjectId ?? r)))
      sectionsByDept[deptId].sem2.push(...sem2.map(r => materializeFromSubjectId(r.subjectId ?? r)))
    }
  }

  sections.value = Object.values(sectionsByDept).length
    ? Object.values(sectionsByDept)
    : [{ id: uid(), departmentId: '', sem1: [], sem2: [] }]
}

/* ---------- data loaders (json-server only for departments) ---------- */
async function fetchDepartments() {  // <-- FIXED: json-server
  try {
    const res = await axios.get(`${JSON_BASE}/departments`, { params: { _limit: 2000 } })
    departments.value = Array.isArray(res.data)
      ? res.data.map(d => ({ ...d, id: S(d.id), name: d.name ?? d.department_name }))
      : []
  } catch (err) {
    console.error('❌ Failed to load departments (json-server):', err?.response?.data || err)
    departments.value = []
  }
}
async function fetchJsonServerCatalog() {
  try {
    const [sds, psds, pss, subs] = await Promise.all([
      axios.get(`${JSON_BASE}/subDepartments`),
      axios.get(`${JSON_BASE}/programSubDepartments`),
      axios.get(`${JSON_BASE}/programSubjects`),
      axios.get(`${JSON_BASE}/subjects`, { params: { _limit: 3000 } }),
    ])
    subDepartmentsAll.value        = Array.isArray(sds.data) ? sds.data.map(x => ({ ...x, id: S(x.id), departmentId: S(x.departmentId) })) : []
    programSubDepartmentsAll.value = Array.isArray(psds.data) ? psds.data : []
    programSubjectsAll.value       = Array.isArray(pss.data) ? pss.data : []
    subjectsAll.value              = Array.isArray(subs.data) ? subs.data : []
  } catch (err) {
    console.error('❌ Failed to load json-server catalog:', err?.response?.data || err)
    subDepartmentsAll.value = []
    programSubDepartmentsAll.value = []
    programSubjectsAll.value = []
    subjectsAll.value = []
  }
  rebuildSubjectsByDept()
}
async function fetchProgramSnapshot(programId) {
  try {
    const res = await axios.get(`${JSON_BASE}/programs/${S(programId)}`)
    programSnapshot.value = res.data || null
  } catch { programSnapshot.value = null }
}
async function fetchAttachedDepartments(programId) {
  try {
    const res = await axios.get(`${JSON_BASE}/departments`, { params: { programId: S(programId) } })
    attachedDeptIds.value = Array.isArray(res.data) ? res.data.map(d => S(d.id)) : []
  } catch { attachedDeptIds.value = [] }
}

/* ---------- handlers ---------- */
function onSubjectPicked(sec, which, { index, value }) {
  const rows = which === 'sem1' ? sec.sem1 : sec.sem2
  const r = rows[index]
  if (!r) return
  const mat = materializeFromSubjectId(value)
  r.subjectId = mat.subjectId
  r.name = mat.name
  r.credit = mat.credit
  r.hour = mat.hour
}
function onDepartmentChanged(sec) {
  sec.sem1 = []
  sec.sem2 = []
}

/* ---------- validation ---------- */
function validateLocal() {
  errors.value = {}
  if (!form.value.degree_level) errors.value.degree_level = 'Degree level is required.'
  if (!form.value.duration_years || Number(form.value.duration_years) < 1) {
    errors.value.duration_years = 'Duration must be at least 1.'
  }
  return Object.keys(errors.value).length === 0
}

/* ---------- submit ---------- */
async function submit() {
  if (!validateLocal()) return
  loading.value = true

  const programId = S(props.program.id)

  try {
    // 1) Management API update (best-effort)
    const payload = {
      degree_level: form.value.degree_level,
      duration_years: Number(form.value.duration_years),
    }
    if (form.value.program_name?.trim()) payload.program_name = form.value.program_name.trim()
    try {
      await axios.put(`/api/managements/update_program/${props.program.id}`, payload)
    } catch (err) {
      console.error('⚠️ Management API update failed (continuing):', err?.response?.data || err)
    }

    // 2) Snapshot on /programs/:id
    const departmentIds = sections.value.map(s => S(s.departmentId)).filter(Boolean)
    const semestersByDepartment = sections.value
      .filter(s => s.departmentId)
      .map(s => ({
        departmentId: S(s.departmentId),
        sem1: s.sem1.filter(r => r.subjectId).map(r => ({ subjectId: S(r.subjectId), credit: r.credit, hour: r.hour })),
        sem2: s.sem2.filter(r => r.subjectId).map(r => ({ subjectId: S(r.subjectId), credit: r.credit, hour: r.hour })),
      }))

    const current = await axios.get(`${JSON_BASE}/programs/${programId}`).then(r => r.data).catch(() => ({}))
    await axios.patch(`${JSON_BASE}/programs/${programId}`, {
      ...current,
      code: form.value.program_code || current.code || '',
      name: form.value.program_name || current.name || current.program_name || '',
      degree: form.value.degree_level || current.degree || current.degree_level || '',
      degree_level: form.value.degree_level || current.degree_level || current.degree || '',
      duration_years: Number(form.value.duration_years ?? current.duration_years ?? 1),
      departmentIds,
      semestersByDepartment,
      updated_at: new Date().toISOString(),
    })

    // 3) Sync relations
    const subjToSubDep = new Map(
      subjectsAll.value.map(s => [S(s.id), S(s.sub_department_id ?? s.subDepartmentId)])
    )

    const desiredPS = []
    for (const sec of sections.value) {
      if (!sec.departmentId) continue
      sec.sem1.forEach((r, i) => {
        if (!r.subjectId) return
        const sdId = subjToSubDep.get(S(r.subjectId))
        if (!sdId) return
        desiredPS.push({ programId, subDepartmentId: S(sdId), subjectId: S(r.subjectId), semester: 1, order: i + 1 })
      })
      sec.sem2.forEach((r, i) => {
        if (!r.subjectId) return
        const sdId = subjToSubDep.get(S(r.subjectId))
        if (!sdId) return
        desiredPS.push({ programId, subDepartmentId: S(sdId), subjectId: S(r.subjectId), semester: 2, order: i + 1 })
      })
    }

    const desiredPSDIds = Array.from(new Set(desiredPS.map(x => S(x.subDepartmentId))))
    const existingPSD = programSubDepartmentsAll.value.filter(psd => S(psd.programId) === programId)
    const existingPSDBySub = new Map(existingPSD.map(psd => [S(psd.subDepartmentId), psd]))
    const desiredPSDSet = new Set(desiredPSDIds)

    for (const subId of desiredPSDIds) {
      if (!existingPSDBySub.has(subId)) {
        await axios.post(`${JSON_BASE}/programSubDepartments`, { programId, subDepartmentId: subId })
      }
    }
    for (const psd of existingPSD) {
      if (!desiredPSDSet.has(S(psd.subDepartmentId))) {
        await axios.delete(`${JSON_BASE}/programSubDepartments/${psd.id}`)
      }
    }

    const existingPS = programSubjectsAll.value.filter(ps => S(ps.programId) === programId)
    const keyOf = x => `${S(x.subjectId)}|${Number(x.semester)}|${S(x.subDepartmentId)}`
    const existingByKey = new Map(existingPS.map(ps => [keyOf(ps), ps]))
    const desiredByKey = new Map(desiredPS.map(ps => [keyOf(ps), ps]))

    for (const [k, v] of desiredByKey.entries()) {
      if (!existingByKey.has(k)) {
        await axios.post(`${JSON_BASE}/programSubjects`, v)
      } else {
        const cur = existingByKey.get(k)
        if (Number(cur.order) !== Number(v.order)) {
          await axios.patch(`${JSON_BASE}/programSubjects/${cur.id}`, { order: v.order })
        }
      }
    }
    for (const [k, cur] of existingByKey.entries()) {
      if (!desiredByKey.has(k)) {
        await axios.delete(`${JSON_BASE}/programSubjects/${cur.id}`)
      }
    }

    // 4) Attach/detach departments by programId (json-server) so list page matches
    const previouslyAttached = await axios
      .get(`${JSON_BASE}/departments`, { params: { programId } })
      .then(r => Array.isArray(r.data) ? r.data.map(d => S(d.id)) : [])
      .catch(() => [])
    const toDetach = previouslyAttached.filter(id => !departmentIds.includes(S(id)))

    // attach selected
    await Promise.all(
      departmentIds.map(async (id) => {
        try {
          const cur = await axios.get(`${JSON_BASE}/departments/${id}`).then(r => r.data)
          await axios.patch(`${JSON_BASE}/departments/${id}`, { ...cur, programId, updated_at: new Date().toISOString() })
        } catch (e) { console.error('⚠️ attach department failed:', id, e?.response?.data || e) }
      })
    )
    // detach removed
    await Promise.all(
      toDetach.map(async (id) => {
        try {
          const cur = await axios.get(`${JSON_BASE}/departments/${id}`).then(r => r.data)
          await axios.patch(`${JSON_BASE}/departments/${id}`, { ...cur, programId: null, updated_at: new Date().toISOString() })
        } catch (e) { console.error('⚠️ detach department failed:', id, e?.response?.data || e) }
      })
    )

    // refresh local caches so re-open shows correct prefill
    await Promise.all([
      fetchDepartments(),
      fetchJsonServerCatalog(),
      fetchProgramSnapshot(programId),
      fetchAttachedDepartments(programId),
    ])
    hydrateSections({ ...props.program })

    emit('success', { id: props.program.id })
  } catch (err) {
    const data = err?.response?.data
    if (data?.errors) {
      const flat = {}
      Object.entries(data.errors).forEach(([k, v]) => { flat[k] = Array.isArray(v) ? v[0] : String(v) })
      errors.value = flat
    }
    console.error('❌ Update failed:', data || err)
  } finally {
    loading.value = false
  }
}

/* ---------- hydrate on prop change ---------- */
watch(
  () => props.program,
  async (p) => {
    if (!p) return
    // top fields
    form.value.program_code   = p.code ?? p.program_code ?? ''
    form.value.program_name   = p.name ?? p.program_name ?? ''
    form.value.degree_level   = p.degree_level ?? p.degree ?? ''
    form.value.duration_years = Number(p.duration_years ?? 1)

    // catalogs + snapshots for this program
    await Promise.all([
      fetchDepartments(),          // <-- json-server departments only
      fetchJsonServerCatalog(),
      fetchProgramSnapshot(p.id),
      fetchAttachedDepartments(p.id),
    ])

    hydrateSections(p)

    if (!form.value.program_code?.trim() && form.value.program_name?.trim()) {
      await applySuggestedCode()
    }
    errors.value = {}
  },
  { immediate: true }
)

onMounted(async () => {
  await Promise.all([fetchDepartments(), fetchJsonServerCatalog()])
})
</script>
