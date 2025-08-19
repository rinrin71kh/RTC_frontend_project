<template>
  <form @submit.prevent="submit" class="max-w-none">

    <div class="space-y-8">

      <!-- ================= Program Information ================= -->
      <section class="rounded-xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
        <!-- Title bar -->
        <div class="flex items-center gap-2 px-4 py-3 border-b bg-gray-50">
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-xs font-bold">i</span>
          <h3 class="font-semibold">Program Information</h3>
        </div>

        <div class="px-4 py-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <!-- Program Name (optional, FIRST) -->
            <div class="flex flex-col sm:col-span-2">
              <label class="text-sm font-medium mb-1">Program Name (optional)</label>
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
                <option
                  v-for="opt in degreeOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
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

      <!-- ================= Department Information ================= -->
      <section class="rounded-xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
        <!-- Title bar -->
        <div class="flex items-center gap-2 px-4 py-3 border-b bg-gray-50">
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-xs font-bold">i</span>
          <h3 class="font-semibold">Department Information</h3>
        </div>

        <div class="px-4 py-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <!-- Department -->
            <div class="flex flex-col">
              <label class="text-sm font-medium mb-1">Select Department</label>
              <select
                v-model="form.department_id"
                @change="onDepartmentChange"
                :disabled="loadingDepartments"
                class="h-10 rounded-2xl border px-3 outline-none bg-white focus:ring-2 focus:ring-[#235AA6]"
              >
                <option value="">Enter Department</option>
                <option v-if="loadingDepartments" disabled value="">Loading departments…</option>
                <option
                  v-for="d in departments"
                  :key="d.id"
                  :value="String(d.id)"
                >
                  {{ d.department_name }}
                </option>
              </select>
              <p v-if="errors.department_id" class="text-red-600 text-sm mt-1">{{ errors.department_id }}</p>
            </div>

            <!-- Sub-department -->
            <div class="flex flex-col" v-if="form.department_id">
              <label class="text-sm font-medium mb-1">Sub-department</label>
              <select
                v-model="form.sub_department_id"
                :disabled="loadingSubDepartments"
                class="h-10 rounded-2xl border px-3 outline-none bg-white focus:ring-2 focus:ring-[#235AA6]"
              >
                <option value="">Enter Sub-department</option>
                <option v-if="loadingSubDepartments" disabled value="">Loading sub-departments…</option>
                <option
                  v-for="s in subDepartmentOptions"
                  :key="s.id"
                  :value="String(s.id)"
                >
                  {{ s.name }}
                </option>
              </select>
              <p v-if="errors.sub_department_id" class="text-red-600 text-sm mt-1">{{ errors.sub_department_id }}</p>
            </div>

            <div
              class="flex items-end text-sm text-gray-500 sm:col-span-2"
              v-else
            >
              (Choose a department to select a sub-department)
            </div>

          </div>
        </div>
      </section>

      <!-- ====================== Subjects (Semester 1 & 2) ====================== -->
      <section class="rounded-xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
        <div class="flex items-center gap-2 px-4 py-3 border-b bg-gray-50">
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-xs font-bold">i</span>
          <h3 class="font-semibold">Subjects — Semester 1</h3>
        </div>

        <div class="px-4 py-4">
          <div class="rounded-xl border bg-white overflow-hidden">
            <table class="w-full border-collapse">
              <thead class="bg-gray-100">
                <tr class="text-left text-gray-700">
                  <th class="px-4 py-3 w-32">Code</th>
                  <th class="px-4 py-3">Subject Name</th>
                  <th class="px-4 py-3 w-28">Credits</th>
                  <th class="px-4 py-3 w-28">Hours</th>
                  <th class="px-4 py-3 w-28">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in semester1" :key="'s1-' + i" class="border-t">
                  <td class="px-3 py-2">
                    <input v-model="row.code" placeholder="IT101"
                           class="h-9 w-full rounded-xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]" />
                  </td>
                  <td class="px-3 py-2">
                    <input v-model="row.name" placeholder="Intro to Programming"
                           class="h-9 w-full rounded-xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]" />
                  </td>
                  <td class="px-3 py-2">
                    <input v-model.number="row.credits" type="number" min="0"
                           class="h-9 w-full rounded-xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]" />
                  </td>
                  <td class="px-3 py-2">
                    <input v-model.number="row.hours" type="number" min="0"
                           class="h-9 w-full rounded-xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]" />
                  </td>
                  <td class="px-3 py-2">
                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="removeRow(semester1, i)"
                        class="inline-flex items-center justify-center h-9 px-3 rounded-lg bg-red-500 text-white hover:bg-red-600"
                        title="Delete"
                      >
                        ✖
                      </button>
                      <button
                        type="button"
                        class="inline-flex items-center justify-center h-9 px-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                        title="Edit"
                        disabled
                      >
                        ✎
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Add Subject -->
          <div class="mt-4">
            <button
              type="button"
              @click="addRow(semester1)"
              class="inline-flex items-center gap-2 rounded-xl bg-[#235AA6] text-white px-4 py-2 font-semibold"
            >
              <span class="text-lg leading-none">+</span>
              Add Subject
            </button>
          </div>
        </div>
      </section>

      <section class="rounded-xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
        <div class="flex items-center gap-2 px-4 py-3 border-b bg-gray-50">
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-xs font-bold">i</span>
          <h3 class="font-semibold">Subjects — Semester 2</h3>
        </div>

        <div class="px-4 py-4">
          <div class="rounded-xl border bg-white overflow-hidden">
            <table class="w-full border-collapse">
              <thead class="bg-gray-100">
                <tr class="text-left text-gray-700">
                  <th class="px-4 py-3 w-32">Code</th>
                  <th class="px-4 py-3">Subject Name</th>
                  <th class="px-4 py-3 w-28">Credits</th>
                  <th class="px-4 py-3 w-28">Hours</th>
                  <th class="px-4 py-3 w-28">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in semester2" :key="'s2-' + i" class="border-t">
                  <td class="px-3 py-2">
                    <input v-model="row.code" placeholder="IT201"
                           class="h-9 w-full rounded-xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]" />
                  </td>
                  <td class="px-3 py-2">
                    <input v-model="row.name" placeholder="Data Structures"
                           class="h-9 w-full rounded-xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]" />
                  </td>
                  <td class="px-3 py-2">
                    <input v-model.number="row.credits" type="number" min="0"
                           class="h-9 w-full rounded-xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]" />
                  </td>
                  <td class="px-3 py-2">
                    <input v-model.number="row.hours" type="number" min="0"
                           class="h-9 w-full rounded-xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]" />
                  </td>
                  <td class="px-3 py-2">
                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="removeRow(semester2, i)"
                        class="inline-flex items-center justify-center h-9 px-3 rounded-lg bg-red-500 text-white hover:bg-red-600"
                        title="Delete"
                      >
                        ✖
                      </button>
                      <button
                        type="button"
                        class="inline-flex items-center justify-center h-9 px-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                        title="Edit"
                        disabled
                      >
                        ✎
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Add Subject -->
          <div class="mt-4">
            <button
              type="button"
              @click="addRow(semester2)"
              class="inline-flex items-center gap-2 rounded-xl bg-[#235AA6] text-white px-4 py-2 font-semibold"
            >
              <span class="text-lg leading-none">+</span>
              Add Subject
            </button>
          </div>
        </div>
      </section>

    </div>

    <!-- ================= Footer (sticky like screenshot) ================= -->
   <div
        class="sticky -bottom-5 mt-10 -mx-6 sm:mx-0 bg-white border-t px-6 py-4 -mb-5"
      >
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
              <path d="M4 12a8 8 0 018-8" stroke="currentColor" stroke-width="4" fill="none"/>
            </svg>
            <span>Save</span>
          </button>
        </div>
      </div>


  </form>
</template>


<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import axios from 'axios'

const props = defineProps({
  program: { type: Object, required: true }
})
const emit = defineEmits(['success', 'cancel'])

const BASE_DEGREE_OPTIONS = [
  { label: 'Bachelor',      value: 'Bachelor' },
  { label: 'High Bachelor', value: 'High Bachelor' },
  { label: 'Master',        value: 'Master' },
  { label: 'PhD',           value: 'PhD' }
]

const loading = ref(false)
const serverMessage = ref('')
const serverOk = ref(false)
const errors = ref({})

const loadingDepartments = ref(false)
const loadingSubDepartments = ref(false)

const departments = ref([])      // [{id, department_name, ...}]
const subDepartments = ref([])   // [{id, name, department_id, ...}]

const form = ref({
  program_name: '',
  degree_level: '',
  duration_years: 1,
  department_id: '',       // string '' | deptId
  sub_department_id: ''    // string '' | subDeptId
})

/** ---- Subjects (static but editable) ---- **/
const semester1 = ref([
  { code: 'IT101', name: 'Intro to Programming', credits: 3, hours: 45 },
  { code: 'MTH101', name: 'Calculus I', credits: 3, hours: 45 },
  { code: 'ENG101', name: 'Academic English I', credits: 2, hours: 30 },
])
const semester2 = ref([
  { code: 'IT201', name: 'Data Structures', credits: 3, hours: 45 },
  { code: 'MTH201', name: 'Calculus II', credits: 3, hours: 45 },
  { code: 'ENG201', name: 'Academic English II', credits: 2, hours: 30 },
])
function addRow(list) {
  list.value.push({ code: '', name: '', credits: 0, hours: 0 })
}
function removeRow(list, index) {
  list.value.splice(index, 1)
}
/** --------------------------------------- **/

/** Keep current degree visible even if it's a custom value (e.g. "Master12") */
const degreeOptions = computed(() => {
  const current = form.value.degree_level
  const exists = BASE_DEGREE_OPTIONS.some(o => o.value === current)
  return exists || !current
    ? BASE_DEGREE_OPTIONS
    : [...BASE_DEGREE_OPTIONS, { label: current, value: current }]
})

/** If current subDept isn't returned by API (edge case), still show it */
const subDepartmentOptions = computed(() => {
  const cur = props.program?.sub_department?.id ? String(props.program.sub_department.id) : ''
  const hasCur = cur && subDepartments.value.some(s => String(s.id) === cur)
  return hasCur ? subDepartments.value : (cur
    ? [...subDepartments.value, { id: Number(cur), name: props.program.sub_department.name, department_id: props.program.sub_department.department_id }]
    : subDepartments.value)
})

const canSubmit = computed(() =>
  !!form.value.degree_level &&
  Number(form.value.duration_years) >= 1
)

watch(
  () => props.program,
  async (p) => {
    if (!p) return
    // Prefill from current program
    form.value.program_name      = p.program_name ?? ''
    form.value.degree_level      = p.degree_level ?? ''
    form.value.duration_years    = Number(p.duration_years ?? 1)
    form.value.department_id     = p.department?.id ? String(p.department.id) : ''
    form.value.sub_department_id = p.sub_department?.id ? String(p.sub_department.id) : ''

    serverMessage.value = ''
    serverOk.value = false
    errors.value = {}

    // Load deps & subs; preselect existing ones without forcing changes
    await fetchDepartments()
    if (form.value.department_id) {
      await fetchSubDepartments(Number(form.value.department_id))
    } else {
      subDepartments.value = []
      form.value.sub_department_id = ''
    }

    // NOTE: you can also hydrate semester1/semester2 here in the future if backend provides them.
    // Example:
    // semester1.value = p.semester1_subjects ?? semester1.value
    // semester2.value = p.semester2_subjects ?? semester2.value
  },
  { immediate: true }
)

async function fetchDepartments() {
  loadingDepartments.value = true
  try {
    const res = await axios.get('/api/managements/get_all_department')
    departments.value = Array.isArray(res?.data?.all_department) ? res.data.all_department : []
  } catch (err) {
    console.error('❌ Failed to load departments:', err?.response?.data || err)
  } finally {
    loadingDepartments.value = false
  }
}

async function fetchSubDepartments(deptId) {
  if (!deptId) {
    subDepartments.value = []
    form.value.sub_department_id = ''
    return
  }
  loadingSubDepartments.value = true
  try {
    const res = await axios.get('/api/managements/get_all_sub_department', { params: { department_id: deptId } })
    subDepartments.value = Array.isArray(res?.data?.all_sub_departments) ? res.data.all_sub_departments : []
    // Don't auto-pick; keep current if still valid, else leave empty
    if (!subDepartments.value.find(s => String(s.id) === form.value.sub_department_id)) {
      form.value.sub_department_id = ''
    }
  } catch (err) {
    console.error('❌ Failed to load sub-departments:', err?.response?.data || err)
    subDepartments.value = []
    form.value.sub_department_id = ''
  } finally {
    loadingSubDepartments.value = false
  }
}

async function onDepartmentChange() {
  const id = form.value.department_id ? Number(form.value.department_id) : null
  form.value.sub_department_id = '' // clear previous selection
  await fetchSubDepartments(id)
}

function validateLocal() {
  errors.value = {}
  if (!form.value.degree_level) {
    errors.value.degree_level = 'Degree level is required.'
  }
  if (!form.value.duration_years || Number(form.value.duration_years) < 1) {
    errors.value.duration_years = 'Duration must be at least 1.'
  }
  // Department/Sub-department are OPTIONAL for update (backend doesn’t require them)
  return Object.keys(errors.value).length === 0
}

async function submit() {
  if (!validateLocal()) return
  loading.value = true
  serverMessage.value = ''
  serverOk.value = false

  // Build payload your backend accepts; include dept fields only if chosen
  const payload = {
    degree_level: form.value.degree_level,
    duration_years: Number(form.value.duration_years),
    // In the future, add subjects like this when the API is ready:
    // semester1_subjects: semester1.value,
    // semester2_subjects: semester2.value,
  }
  if (form.value.program_name && form.value.program_name.trim().length > 0) {
    payload.program_name = form.value.program_name.trim()
  }
  if (form.value.department_id) {
    payload.department_id = Number(form.value.department_id)
  }
  if (form.value.sub_department_id) {
    payload.sub_department_id = Number(form.value.sub_department_id)
  }

  try {
    const res = await axios.put(`/api/managements/update_program/${props.program.id}`, payload)
    serverMessage.value = res?.data?.message || 'Updated.'
    serverOk.value = true
    emit('success', res?.data?.program)
  } catch (err) {
    const data = err?.response?.data
    if (data?.errors) {
      const flat = {}
      Object.entries(data.errors).forEach(([k, v]) => { flat[k] = Array.isArray(v) ? v[0] : String(v) })
      errors.value = flat
    }
    serverMessage.value = data?.message || 'Update failed.'
    serverOk.value = false
    console.error('❌ Update failed:', data || err)
  } finally {
    loading.value = false
  }
}

onMounted(fetchDepartments)
</script>
