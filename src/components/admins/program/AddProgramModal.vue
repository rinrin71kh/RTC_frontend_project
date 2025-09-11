<!-- /src/components/admins/program/AddProgramModal.vue -->
<template>
  <div class="p-6 space-y-5">
    <!-- Program inputs -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
      <!-- Program Code (auto-prefilled from name, editable) -->
      <div class="flex flex-col gap-y-2 w-full min-w-0">
        <label class="text-[12px] pr-2">Program Code</label>
        <Input
          v-model="program.code"
          placeholder="e.g. BSE25-001"
          class="transition-all border-black w-full placeholder:text-xs bg-white focus:border-black focus:ring-2 focus:ring-black"
          :class="program.code ? 'border-black ring-1 ring-black' : ''"
        />
        <p v-if="suggestedCode && suggestedCode !== program.code" class="text-xs text-gray-500 mt-1">
          Suggested:
          <button class="underline" @click="program.code = suggestedCode">{{ suggestedCode }}</button>
        </p>
      </div>

      <!-- Program Name -->
      <div class="flex flex-col gap-y-2 w-full min-w-0">
        <label class="text-[12px] pr-2">Program Name</label>
        <Input
          v-model="program.name"
          placeholder="Input Program Name"
          class="transition-all border-black w-full placeholder:text-xs bg-white focus:border-black focus:ring-2 focus:ring-black"
          :class="program.name ? 'border-black ring-1 ring-black' : ''"
        />
      </div>
    </div>

    <!-- Add department section -->
    <div class="mt-3">
      <button
        type="button"
        @click="addDepartmentSection"
        class="ml-1 inline-flex items-center gap-2 rounded-xl bg-[#235AA6] px-3 py-1.5 text-white font-semibold shadow hover:bg-[#1f4f93]"
      >
        <span class="text-xs leading-none"><Plus /></span>
        <span class="text-xs">Add Department</span>
      </button>
    </div>

    <!-- Department sections (each has its own Sem 1 & 2) -->
    <div class="my-4 space-y-3">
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
              <X class="w-5 h-5" />
            </button>
            <button
              class="p-2 rounded hover:bg-gray-100 transition"
              @click="sec.expanded = !sec.expanded"
              :aria-expanded="sec.expanded ? 'true' : 'false'"
              title="Expand / Collapse"
            >
              <ChevronRight class="w-5 h-5 transition-transform" :class="sec.expanded ? 'rotate-90' : ''" />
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

    <!-- Submit -->
    <div class="pt-1">
      <button
        type="button"
        @click="createProgram"
        :disabled="saving"
        class="inline-flex items-center rounded-xl bg-[#235AA6] px-4 py-2 text-white font-semibold shadow hover:bg-[#1f4f93] disabled:opacity-60"
      >
        <span v-if="saving" class="inline-block h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
        <span>{{ saving ? 'Saving…' : 'Create Program' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, h, defineComponent, watch } from 'vue'
import axios from 'axios'
import { Input } from '@/components/ui/input'
import { Plus, X, ChevronRight } from 'lucide-vue-next'
import ProgramCRUD from '@/stores/apis/ProgramCRUD'
import DepartmentCRUD from '@/stores/apis/DepartmentCRUD'

const JSON_BASE = 'http://localhost:3000'
const S = (v) => String(v ?? '')

/* ---------- Row table (subject picker + readonly credit/hour) ---------- */
const PickerTable = defineComponent({
  name: 'PickerTable',
  props: {
    rows: { type: Array, required: true },              // [{ subjectId, name, credit, hour }]
    subjects: { type: Array, required: true },          // [{ id, name, credit, hour }]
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
                    // Subject
                    h('td', { class: 'px-3 py-2' }, [
                      h(
                        'select',
                        {
                          class: 'w-full border rounded px-2 py-2 bg-white focus:ring-2 focus:ring-black',
                          value: r.subjectId || '',
                          onChange: (e) => emit('subject-change', { index: i, value: e.target.value }),
                        },
                        [
                          h('option', { value: '' }, 'Select subject…'),
                          ...props.subjects.map((s) =>
                            h('option', { key: s.id, value: s.id }, s.name)
                          ),
                        ]
                      ),
                    ]),
                    // Credit (readonly)
                    h('td', { class: 'px-3 py-2' }, r.credit ?? ''),
                    // Hour (readonly)
                    h('td', { class: 'px-3 py-2' }, r.hour ?? ''),
                    // Remove
                    h('td', { class: 'px-3 py-2 text-right' }, [
                      h(
                        'button',
                        { class: 'rounded bg-red-500 text-white px-2 py-1', onClick: () => emit('remove', i) },
                        'Remove'
                      ),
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

/* ---------- state ---------- */
const emit = defineEmits(['success'])

const saving = ref(false)
const program = reactive({ code: '', name: '' })

const departments = ref([])   // all departments
const sections = ref([])      // [{ id, departmentId, expanded, sem1:[], sem2:[] }]

// caches
const subDeptsByDept = reactive({})  // { [deptId]: [{id, name, subjectIds[], ...}] }
const subjectsByDept = reactive({})  // { [deptId]: [{id, name, credit, hour}] }

/* ---------- program code suggestion (auto-prefill) ---------- */
const suggestedCode = ref('')
const allCodes = ref(new Set())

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

async function preloadExistingCodes() {
  try {
    const res = await ProgramCRUD.listAll({ _limit: 5000 })
    const list = (res.success ? res.data : [])
    allCodes.value = new Set(list.map(p => String(p.code || '').toUpperCase()).filter(Boolean))
  } catch {
    allCodes.value = new Set()
  }
}
async function buildSuggestedCode(name) {
  if (!name?.trim()) return ''
  if (!allCodes.value || allCodes.value.size === 0) await preloadExistingCodes()
  const prefix = `${acronymFromName(name)}${yytwo()}`
  const existing = [...allCodes.value].filter(c => c.startsWith(prefix + '-'))
  let max = 0
  for (const c of existing) {
    const m = c.match(/-(\d{3})$/)
    if (m) max = Math.max(max, Number(m[1]))
  }
  let next = max + 1
  let code
  do {
    code = `${prefix}-${String(next).padStart(3,'0')}`
    next++
  } while (allCodes.value.has(code))
  suggestedCode.value = code
  return code
}

/* Auto-prefill: overwrite only when code is empty or matches last suggestion */
let lastAppliedSuggestion = ''
watch(() => program.name, async () => {
  const newSug = await buildSuggestedCode(program.name)
  if (!program.code?.trim() || program.code === lastAppliedSuggestion) {
    program.code = newSug
    lastAppliedSuggestion = newSug
  }
})

/* ---------- helpers ---------- */
function addDepartmentSection() {
  sections.value.push({
    id: uid(),
    departmentId: '',
    expanded: true,
    sem1: [],
    sem2: [],
  })
}
function removeDepartmentSection(index) { sections.value.splice(index, 1) }
function addRow(target) { target.push({ subjectId: '', name: '', credit: null, hour: null }) }

async function onDepartmentChanged(sec) {
  // reset rows when department changes
  sec.sem1 = []
  sec.sem2 = []

  if (!sec.departmentId) return

  // Ensure sub-departments are cached, then (re)build the subject list
  await preloadSubDepartmentsFor(sec.departmentId)
  await buildSubjectsForDepartment(sec.departmentId)
}

/* Load sub-departments for a department and cache (normalize IDs + subjectIds) */
async function preloadSubDepartmentsFor(deptId) {
  const key = String(deptId || '')
  if (!key || subDeptsByDept[key]) return

  const r = await axios.get(`${JSON_BASE}/subDepartments`, { params: { departmentId: key } }).catch(() => null)
  const list = Array.isArray(r?.data) ? r.data : []
  subDeptsByDept[key] = list.map(sd => ({
    ...sd,
    id: String(sd.id),
    departmentId: String(sd.departmentId),
    subjectIds: Array.isArray(sd.subjectIds) ? sd.subjectIds.map(String) : []
  }))
}

/* Build subjects list for a department:
   UNION of (A) subject.sub_department_id ∈ dept's sub-departments
          + (B) subjects referenced in each subDepartment.subjectIds
*/
async function buildSubjectsForDepartment(deptId) {
  const key = String(deptId || '')
  if (!key) return
  const subList = subDeptsByDept[key] || []
  const subIdSet = new Set(subList.map(sd => String(sd.id)))

  // Fetch all subjects once; build maps for quick lookups
  const r = await axios.get(`${JSON_BASE}/subjects`, { params: { _limit: 3000 } }).catch(() => null)
  const all = Array.isArray(r?.data) ? r.data : []

  const byId = new Map(all.map(s => [String(s.id), s]))
  const merged = new Map()

  // A) canonical relation
  for (const s of all) {
    const subId = String(s.sub_department_id ?? s.subDepartmentId ?? '')
    if (subId && subIdSet.has(subId)) merged.set(String(s.id), s)
  }

  // B) explicit relation on subDept.subjectIds
  for (const sd of subList) {
    for (const sid of sd.subjectIds || []) {
      const s = byId.get(String(sid))
      if (s) merged.set(String(s.id), s)
    }
  }

  // map to dropdown rows
  subjectsByDept[key] = [...merged.values()].map(s => ({
    id: String(s.id),
    name: s.subject_name ?? s.name ?? s.title ?? '',
    credit: Number(s.credit ?? 0),
    hour: Number(s.total_hours ?? s.totalHours ?? s.hour ?? 0),
  }))
}

function onSubjectPicked(sec, which, { index, value }) {
  const rows = which === 'sem1' ? sec.sem1 : sec.sem2
  const r = rows[index]
  if (!r) return
  r.subjectId = value || ''
  const found = (subjectsByDept[sec.departmentId] || []).find((s) => String(s.id) === String(value))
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

/* ---------- save ---------- */
async function createProgram() {
  if (!program.code?.trim() || !program.name?.trim()) {
    alert('Program code and name are required.')
    return
  }
  if (!sections.value.length || sections.value.some((s) => !s.departmentId)) {
    alert('Please add at least one department and select it.')
    return
  }

  saving.value = true
  try {
    const departmentIds = sections.value.map((s) => String(s.departmentId))

    // snapshot payload
    const semestersByDepartment = sections.value.map((s) => ({
      departmentId: String(s.departmentId),
      sem1: s.sem1.filter(r => r.subjectId).map(r => ({ subjectId: r.subjectId, credit: r.credit, hour: r.hour })),
      sem2: s.sem2.filter(r => r.subjectId).map(r => ({ subjectId: r.subjectId, credit: r.credit, hour: r.hour })),
    }))

    const payload = {
      code: program.code.trim(),
      name: program.name.trim(),
      departmentIds,
      semestersByDepartment,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    // Create program
    const createRes = await ProgramCRUD.create(payload)
    if (!createRes.success) throw new Error(createRes.message || 'Failed to create program')

    const programId = String(createRes.data?.id)

    // Attach departments (so listing groups by programId)
    const linkRes = await ProgramCRUD.attachDepartments(programId, departmentIds)
    if (!linkRes.success) throw new Error(linkRes.message || 'Program created, but failed to attach departments')

    // Create relations: programSubDepartments + programSubjects
    // Map subject -> subDepartment via subjects table
    const allSubjectsResp = await axios.get(`${JSON_BASE}/subjects`, { params: { _limit: 3000 } }).catch(() => null)
    const allSubjects = Array.isArray(allSubjectsResp?.data) ? allSubjectsResp.data : []
    const subjToSubDep = new Map(allSubjects.map(s => [S(s.id), S(s.sub_department_id ?? s.subDepartmentId)]))

    // desired PSD (unique) and PS rows
    const desiredPS = []
    const desiredPSD = new Set()

    for (const sec of sections.value) {
      for (const [semester, rows] of [[1, sec.sem1], [2, sec.sem2]]) {
        rows.forEach((r, orderIdx) => {
          if (!r.subjectId) return
          const subDepartmentId = subjToSubDep.get(S(r.subjectId))
          if (!subDepartmentId) return
          desiredPSD.add(S(subDepartmentId))
          desiredPS.push({
            programId,
            subDepartmentId: S(subDepartmentId),
            subjectId: S(r.subjectId),
            semester: Number(semester),
            order: orderIdx + 1,
          })
        })
      }
    }

    // POST PSD
    await Promise.all(
      Array.from(desiredPSD).map(subId =>
        axios.post(`${JSON_BASE}/programSubDepartments`, { programId, subDepartmentId: subId })
          .catch(() => {})
      )
    )

    // POST PS
    await Promise.all(
      desiredPS.map(row =>
        axios.post(`${JSON_BASE}/programSubjects`, row).catch(() => {})
      )
    )

    // emit success so list refreshes
    emit('success', createRes.data)

    // reset local
    program.code = ''
    program.name = ''
    sections.value = []
    Object.keys(subjectsByDept).forEach((k) => delete subjectsByDept[k])
    if (createRes.data?.code) allCodes.value.add(String(createRes.data.code).toUpperCase())
  } catch (err) {
    alert(err?.message || 'Failed to create program')
    console.error('❌ Create Program failed:', err)
  } finally {
    saving.value = false
  }
}

/* ---------- init ---------- */
onMounted(async () => {
  const dres = await DepartmentCRUD.listAll()
  departments.value = (dres.success ? dres.data : []).map(d => ({ ...d, id: String(d.id) }))
})

/* util */
function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
</script>
