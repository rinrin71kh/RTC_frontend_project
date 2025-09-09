<!-- /src/components/admins/program/UpdateProgramModal.vue -->
<template>
  <form @submit.prevent="submit" class="max-w-none">
    <div class="space-y-8">

      <!-- ================= Program Information ================= -->
      <section class="rounded-xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
        <div class="flex items-center gap-2 px-4 py-3 border-b bg-gray-50">
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-xs font-bold">i</span>
          <h3 class="font-semibold">Program Information</h3>
        </div>

        <div class="px-4 py-4">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <!-- Program Code + Suggest (prefilled; suggest only shows if empty) -->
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
                <button class="underline" @click="form.program_code = suggestedCode">{{ suggestedCode }}</button>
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

            <!-- Duration Years -->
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

      <!-- ================= Department Sections (like Create) ================= -->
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
            class="rounded-xl bg-white shadow border border-gray-200"
          >
            <!-- Header -->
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
                  class="p-2 rounded bg-red-500 text-white hover:bg-red-600"
                  @click="removeDepartmentSection(idx)"
                  title="Remove this department section"
                >
                  ✖
                </button>
                <button
                  class="p-2 rounded hover:bg-gray-100 transition"
                  @click="sec.expanded = !sec.expanded"
                  :aria-expanded="sec.expanded ? 'true' : 'false'"
                  title="Expand / Collapse"
                >
                  <svg class="w-5 h-5 transition-transform" :class="sec.expanded ? 'rotate-90' : ''" viewBox="0 0 24 24">
                    <path d="M9 6l6 6-6 6" fill="currentColor"/>
                  </svg>
                </button>
              </div>
            </div>

            <!-- Body -->
            <div v-show="sec.expanded" class="px-5 pb-5 pt-0 space-y-6">
              <!-- Semester 1 -->
              <div>
                <div class="flex justify-between items-center mb-2">
                  <div class="text-xs text-gray-700 font-medium">Semester 1</div>
                  <button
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
              <div>
                <div class="flex justify-between items-center mb-2">
                  <div class="text-xs text-gray-700 font-medium">Semester 2</div>
                  <button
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
        </div>
      </section>

    </div>

    <!-- ================= Footer (sticky) ================= -->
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

/* ---------- Subject picker row table ---------- */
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
                        class: 'rounded bg-red-500 text-white px-2 py-1',
                        onClick: () => emit('remove', i)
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

/* ---------- program top fields ---------- */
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

/* ---------- departments & subjects caches ---------- */
const departments = ref([])  // from /api/managements/get_all_department
const subDeptsByDept = ref({})   // { [deptId]: [{id,...}] }
const subjectsByDept = ref({})   // { [deptId]: [{id,name,credit,hour}] }

/* ---------- “create-like” sections ---------- */
const sections = ref([]) // [{ id, departmentId, expanded, sem1:[], sem2:[] }]

function uid(){ return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}` }
function addDepartmentSection() {
  sections.value.push({ id: uid(), departmentId: '', expanded: true, sem1: [], sem2: [] })
}
function removeDepartmentSection(idx){ sections.value.splice(idx, 1) }
function addRow(target){ target.push({ subjectId: '', name: '', credit: null, hour: null }) }

/* ---------- code suggestion (prefill if missing) ---------- */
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
function yytwo() { return String(new Date().getFullYear()).slice(-2) }
async function buildSuggestedCode(name) {
  if (!name?.trim()) return ''
  const prefix = `${acronymFromName(name)}${yytwo()}`
  // naive local increment (json-server global check omitted for edit; keep user's code if present)
  let n = 1
  return `${prefix}-${String(n).padStart(3, '0')}`
}
async function applySuggestedCode() {
  if (form.value.program_code?.trim()) return
  suggesting.value = true
  try {
    suggestedCode.value = await buildSuggestedCode(form.value.program_name)
    if (suggestedCode.value) form.value.program_code = suggestedCode.value
  } finally {
    suggesting.value = false
  }
}

/* ---------- computed ---------- */
const degreeOptions = computed(() => {
  const current = form.value.degree_level
  const exists = BASE_DEGREE_OPTIONS.some(o => o.value === current)
  return exists || !current ? BASE_DEGREE_OPTIONS : [...BASE_DEGREE_OPTIONS, { label: current, value: current }]
})
const canSubmit = computed(() => !!form.value.degree_level && Number(form.value.duration_years) >= 1)

/* ---------- hydrate on prop change ---------- */
watch(() => props.program, async (p) => {
  if (!p) return

  // Top fields – map safely
  form.value.program_code   = p.code ?? p.program_code ?? ''
  form.value.program_name   = p.name ?? p.program_name ?? ''
  form.value.degree_level   = p.degree_level ?? p.degree ?? ''
  form.value.duration_years = Number(p.duration_years ?? 1)

  // Load departments for dropdowns
  await fetchDepartments()

  // Build sections from existing data
  sections.value = []
  const byDept = p.semestersByDepartment
  const deptIds = Array.isArray(p.departmentIds) ? p.departmentIds.map(String) : []

  if (Array.isArray(byDept) && byDept.length) {
    for (const s of byDept) {
      const depId = String(s.departmentId)
      const sec = { id: uid(), departmentId: depId, expanded: true, sem1: [], sem2: [] }
      await ensureSubjectsForDepartment(depId)
      sec.sem1 = (s.sem1 || []).map(r => materializeRow(depId, r.subjectId))
      sec.sem2 = (s.sem2 || []).map(r => materializeRow(depId, r.subjectId))
      sections.value.push(sec)
    }
  } else if (deptIds.length) {
    for (const depId of deptIds) {
      await ensureSubjectsForDepartment(depId)
      sections.value.push({ id: uid(), departmentId: String(depId), expanded: true, sem1: [], sem2: [] })
    }
  } else {
    sections.value = [{ id: uid(), departmentId: '', expanded: true, sem1: [], sem2: [] }]
  }

  // If code is empty, prefill with a suggestion (like create)
  if (!form.value.program_code?.trim() && form.value.program_name?.trim()) {
    await applySuggestedCode()
  }

  errors.value = {}
}, { immediate: true })

function materializeRow(deptId, subjectId){
  const found = (subjectsByDept.value[String(deptId)] || []).find(s => String(s.id) === String(subjectId))
  return found
    ? { subjectId: String(found.id), name: found.name, credit: found.credit, hour: found.hour }
    : { subjectId: String(subjectId || ''), name: '', credit: null, hour: null }
}

/* ---------- loaders ---------- */
async function fetchDepartments() {
  try {
    const res = await axios.get('/api/managements/get_all_department')
    departments.value = Array.isArray(res?.data?.all_department)
      ? res.data.all_department.map(d => ({ ...d, id: String(d.id), name: d.name ?? d.department_name }))
      : []
  } catch (err) {
    console.error('❌ Failed to load departments:', err?.response?.data || err)
    departments.value = []
  }
}

async function ensureSubDepartmentsFor(deptId) {
  const key = String(deptId || '')
  if (!key || subDeptsByDept.value[key]) return
  try {
    const res = await axios.get('/api/managements/get_all_sub_department', { params: { department_id: key } })
    const list = Array.isArray(res?.data?.all_sub_departments) ? res.data.all_sub_departments : []
    subDeptsByDept.value[key] = list.map(sd => ({ ...sd, id: String(sd.id), departmentId: String(sd.department_id ?? sd.departmentId) }))
  } catch (err) {
    console.error('❌ load sub-departments failed:', err?.response?.data || err)
    subDeptsByDept.value[key] = []
  }
}

async function ensureSubjectsForDepartment(deptId) {
  const key = String(deptId || '')
  if (!key) return
  if (subjectsByDept.value[key]) return

  await ensureSubDepartmentsFor(key)
  const subIds = new Set((subDeptsByDept.value[key] || []).map(sd => String(sd.id)))

  try {
    // fetch all subjects from json-server, filter by sub_department_id ∈ subIds
    const r = await axios.get('http://localhost:3000/subjects', { params: { _limit: 3000 } })
    const all = Array.isArray(r.data) ? r.data : []
    const filtered = all.filter(s => subIds.has(String(s.sub_department_id ?? s.subDepartmentId)))
    subjectsByDept.value[key] = filtered.map(s => ({
      id: String(s.id),
      name: s.subject_name ?? s.name ?? s.title ?? '',
      credit: Number(s.credit ?? 0),
      hour: Number(s.total_hours ?? s.totalHours ?? s.hour ?? 0),
    }))
  } catch (err) {
    console.error('❌ load subjects failed:', err?.response?.data || err)
    subjectsByDept.value[key] = []
  }
}

/* ---------- handlers ---------- */
async function onDepartmentChanged(sec) {
  sec.sem1 = []
  sec.sem2 = []
  if (!sec.departmentId) return
  await ensureSubjectsForDepartment(sec.departmentId)
}

function onSubjectPicked(sec, which, { index, value }) {
  const rows = which === 'sem1' ? sec.sem1 : sec.sem2
  const r = rows[index]
  if (!r) return
  r.subjectId = value || ''
  const found = (subjectsByDept.value[sec.departmentId] || []).find(s => String(s.id) === String(value))
  if (found) {
    r.name = found.name
    r.credit = found.credit
    r.hour = found.hour
  } else {
    r.name = ''
    r.credit = null
    r.hour = null
  }
}

/* ---------- validation ---------- */
function validateLocal() {
  errors.value = {}
  if (!form.value.degree_level) {
    errors.value.degree_level = 'Degree level is required.'
  }
  if (!form.value.duration_years || Number(form.value.duration_years) < 1) {
    errors.value.duration_years = 'Duration must be at least 1.'
  }
  return Object.keys(errors.value).length === 0
}

/* ---------- submit (management API + json-server sync) ---------- */
async function submit() {
  if (!validateLocal()) return
  loading.value = true

  try {
    // 1) Update your management API (degree/duration/name). Code is only in json-server model.
    const payload = {
      degree_level: form.value.degree_level,
      duration_years: Number(form.value.duration_years),
    }
    if (form.value.program_name?.trim()) payload.program_name = form.value.program_name.trim()

    try {
      await axios.put(`/api/managements/update_program/${props.program.id}`, payload)
    } catch (err) {
      console.error('⚠️ Management API update failed (continuing with json-server sync):', err?.response?.data || err)
    }

    // 2) Sync json-server /programs/:id with code, name, departments & semestersByDepartment
    const departmentIds = sections.value.map(s => String(s.departmentId)).filter(Boolean)
    const semestersByDepartment = sections.value
      .filter(s => s.departmentId)
      .map(s => ({
        departmentId: String(s.departmentId),
        sem1: s.sem1.filter(r => r.subjectId).map(r => ({ subjectId: String(r.subjectId), credit: r.credit, hour: r.hour })),
        sem2: s.sem2.filter(r => r.subjectId).map(r => ({ subjectId: String(r.subjectId), credit: r.credit, hour: r.hour })),
      }))

    const current = await axios.get(`http://localhost:3000/programs/${props.program.id}`).then(r => r.data).catch(() => ({}))
    await axios.patch(`http://localhost:3000/programs/${props.program.id}`, {
      ...current,
      code: form.value.program_code || current.code || '',
      name: form.value.program_name || current.name || current.program_name || '',
      departmentIds,
      semestersByDepartment,
      updated_at: new Date().toISOString(),
    })

    // 3) also set programId on each selected department (like create)
    await Promise.all(
      departmentIds.map(async (id) => {
        try {
          const cur = await axios.get(`http://localhost:3000/departments/${id}`).then(r => r.data)
          await axios.patch(`http://localhost:3000/departments/${id}`, {
            ...cur,
            programId: String(props.program.id),
            updated_at: new Date().toISOString(),
          })
        } catch (e) {
          console.error('⚠️ attach department failed:', id, e?.response?.data || e)
        }
      })
    )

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

/* ---------- mount ---------- */
onMounted(fetchDepartments)
</script>
