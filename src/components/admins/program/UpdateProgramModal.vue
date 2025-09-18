<!-- /src/components/admins/program/UpdateProgramModal.vue -->
<template>
  <form @submit.prevent="submit" class="max-w-none">
    <div class="space-y-8">
      <!-- ============= Program Information ============= -->
      <section class="rounded-xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
        <div class="flex items-center gap-2 px-4 py-3 border-b bg-gray-50">
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-xs font-bold">i</span>
          <h3 class="font-semibold">Program Information</h3>
        </div>
        <!-- program info section -->
        <div class="px-4 py-4">
          <!-- 6-col layout for precise widths -->
          <div class="grid grid-cols-1 md:grid-cols-6 gap-4">
            <!-- Program Name (4/6) -->
            <div class="flex flex-col md:col-span-4">
              <label class="text-sm font-medium mb-1">Program Name</label>
              <input
                v-model="form.program_name"
                type="text"
                placeholder="Enter Program Name"
                class="h-10 w-full rounded-2xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]"
              />
              <p v-if="errors.program_name" class="text-red-600 text-sm mt-1">{{ errors.program_name }}</p>
            </div>

            <!-- Degree Level (2/6) -->
            <div class="flex flex-col md:col-span-2">
              <label class="text-sm font-medium mb-1">
                Degree Level <span class="text-red-600">*</span>
              </label>
              <select
                v-model="form.degree_level"
                required
                class="h-10 w-full rounded-2xl border px-3 outline-none bg-white focus:ring-2 focus:ring-[#235AA6]"
              >
                <option value="">Select degree level</option>
                <option v-for="opt in degreeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
              <p v-if="errors.degree_level" class="text-red-600 text-sm mt-1">{{ errors.degree_level }}</p>
            </div>

            <!-- Duration (2/6) -->
            <div class="flex flex-col md:col-span-2">
              <label class="text-sm font-medium mb-1">
                Duration (years) <span class="text-red-600">*</span>
              </label>
              <input
                v-model.number="form.duration_years"
                type="number" min="1"
                placeholder="Enter Duration"
                class="h-10 w-full rounded-2xl border px-3 outline-none focus:ring-2 focus:ring-[#235AA6]"
                required
              />
              <p v-if="errors.duration_years" class="text-red-600 text-sm mt-1">{{ errors.duration_years }}</p>
            </div>

            <!-- Department (4/6) — matches Program Name -->
            <div class="flex flex-col md:col-span-4">
              <label class="text-sm font-medium mb-1">
                Department <span class="text-red-600">*</span>
              </label>
              <select
                v-model="form.department_id"
                class="h-10 w-full rounded-2xl border px-3 outline-none bg-white focus:ring-2 focus:ring-[#235AA6]"
                :disabled="loadingDepartments"
                required
              >
                <option value="">Select department…</option>
                <option v-for="d in departments" :key="d.id" :value="String(d.id)">{{ d.department_name }}</option>
              </select>
              <p v-if="errors.department_id" class="text-red-600 text-sm mt-1">{{ errors.department_id }}</p>
            </div>
          </div>
        </div>


        <!-- program info section -->
      </section>

      <!-- ============= Subjects in Program ============= -->
      <section class="rounded-xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
        <div class="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-xs font-bold">i</span>
            <h3 class="font-semibold">Subjects</h3>
          </div>

          <!-- Add subject control -->
          <div class="flex items-center gap-2">
            <select
              v-model="subjectToAdd"
              class="h-9 rounded-xl border px-3 outline-none bg-white focus:ring-2 focus:ring-[#235AA6] min-w-[18rem]"
              :disabled="addingSubject || loadingAllSubjects"
              title="Select a subject to add"
            >
              <option value="">Select subject…</option>
              <option
                v-for="s in availableSubjects"
                :key="s.id"
                :value="String(s.id)"
              >
                {{ s.subject_code ? `${s.subject_code} — ${s.subject_name}` : s.subject_name }}
              </option>
            </select>

            <button
              type="button"
              @click="addSubject()"
              :disabled="!subjectToAdd || addingSubject"
              class="inline-flex items-center gap-2 rounded-xl bg-[#235AA6] px-3 py-1.5 text-white font-semibold shadow hover:bg-[#1f4f93] disabled:opacity-60"
            >
              <span v-if="addingSubject" class="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              <span>{{ addingSubject ? 'Adding…' : '+ Add Subject' }}</span>
            </button>
          </div>
        </div>

        <div class="px-4 py-4">
          <div class="overflow-x-auto border rounded-lg">
            <table class="min-w-full text-sm">
              <thead>
                <tr class="bg-gray-100 text-left">
                  <th class="px-3 py-2 font-semibold w-24">ID</th>
                  <th class="px-3 py-2 font-semibold">Subject</th>
                  <th class="px-3 py-2 font-semibold w-20">Credit</th>
                  <th class="px-3 py-2 font-semibold w-24">Hours</th>
                  <th class="px-3 py-2 font-semibold w-24 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loadingSubjectsInProgram">
                  <td colspan="5" class="px-3 py-3 text-center text-gray-500">Loading…</td>
                </tr>

                <tr v-else-if="subjectsInProgram.length === 0">
                  <td colspan="5" class="px-3 py-3 text-center text-gray-500 italic">No subjects in this program.</td>
                </tr>

                <tr v-for="sub in subjectsInProgram" :key="sub.id" class="border-t">
                  <td class="px-3 py-2">#{{ sub.id }}</td>
                  <td class="px-3 py-2">
                    <div class="font-medium">
                      {{ sub.subject_code ? `${sub.subject_code} — ${sub.subject_name}` : sub.subject_name }}
                    </div>
                    <div class="text-xs text-gray-500" v-if="sub.description">{{ sub.description }}</div>
                  </td>
                  <td class="px-3 py-2">{{ sub.credit ?? '—' }}</td>
                  <td class="px-3 py-2">{{ sub.total_hours ?? sub.practice_hours ?? '—' }}</td>
                  <td class="px-3 py-2">
                    <div class="flex justify-end">
                      <button
                        type="button"
                        :disabled="removingIds.has(sub.id)"
                        @click="removeSubject(sub.id)"
                        :title="removingIds.has(sub.id) ? 'Removing…' : 'Remove subject from program'"
                        class="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 px-2.5 py-1.5 transition-colors disabled:opacity-50 disabled:pointer-events-none"
                      >
                        <!-- show spinner while removing -->
                        <span
                          v-if="removingIds.has(sub.id)"
                          class="inline-block h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin"
                        />
                        <!-- trash icon normally -->
                        <Trash2 v-else class="h-4 w-4" />
                      </button>

                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- small helper -->
          <p v-if="subjectMessage" class="text-xs mt-2" :class="subjectOk ? 'text-green-700' : 'text-red-600'">
            {{ subjectMessage }}
          </p>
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
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import { Trash2 } from 'lucide-vue-next'

/** Bases: map these to your environments */
const API_BASE =  (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '')
const API_BASE_TABLES =  (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '')

/* ---------- props / emits ---------- */
const props = defineProps({ program: { type: Object, required: true } })
const emit = defineEmits(['success', 'cancel'])

/* ---------- form ---------- */
const degreeOptions = [
  { label: 'Bachelor', value: 'Bachelor' },
  { label: 'High Bachelor', value: 'High Bachelor' },
  { label: 'Master', value: 'Master' },
  { label: 'PhD', value: 'PhD' },
]
const form = ref({
  program_code: '',
  program_name: '',
  degree_level: '',
  duration_years: 1,
  department_id: '',
})
const errors = ref({})
const loading = ref(false)

/* ---------- departments ---------- */
const departments = ref([])
const loadingDepartments = ref(false)

/* ---------- subjects ---------- */
const subjectsInProgram = ref([])   // GET get_all_subject_in_program/:id
const loadingSubjectsInProgram = ref(false)

const allSubjects = ref([])         // GET get_all_subjects
const loadingAllSubjects = ref(false)

const subjectToAdd = ref('')
const addingSubject = ref(false)
const removingIds = ref(new Set())
const subjectMessage = ref('')
const subjectOk = ref(false)

/* ---------- computed ---------- */
const canSubmit = computed(() => {
  return !!form.value.degree_level &&
         Number(form.value.duration_years) >= 1 &&
         !!form.value.department_id
})

const availableSubjects = computed(() => {
  const present = new Set(subjectsInProgram.value.map(s => String(s.id)))
  return allSubjects.value.filter(s => !present.has(String(s.id)))
})

/* ---------- loaders ---------- */
async function loadDepartments() {
  loadingDepartments.value = true
  try {
    const r = await axios.get(`${API_BASE_TABLES}/managements/get_all_department`)
    departments.value = Array.isArray(r?.data?.all_department) ? r.data.all_department : []
  } catch (e) {
    departments.value = []
    console.error('❌ Departments load failed:', e?.response?.data || e)
  } finally {
    loadingDepartments.value = false
  }
}

async function loadSubjectsInProgram(programId) {
  loadingSubjectsInProgram.value = true
  try {
    const r = await axios.get(`${API_BASE}/managements/get_all_subject_in_program/${programId}`)
    subjectsInProgram.value = Array.isArray(r?.data?.subjects) ? r.data.subjects : []
  } catch (e) {
    subjectsInProgram.value = []
    console.error('❌ Subjects in program load failed:', e?.response?.data || e)
  } finally {
    loadingSubjectsInProgram.value = false
  }
}

async function loadAllSubjects() {
  loadingAllSubjects.value = true
  try {
    const r = await axios.get(`${API_BASE}/managements/get_all_subjects`)
    const arr = Array.isArray(r?.data?.subjects?.data) ? r.data.subjects.data : []
    allSubjects.value = arr.map(s => ({
      id: s.id,
      subject_name: s.subject_name || s.name || '',
      subject_code: s.subject_code,
      credit: Number(s.credit ?? 0),
      total_hours: Number(s.total_hours ?? 0),
      description: s.description
    }))
  } catch (e) {
    allSubjects.value = []
    console.error('⚠️ All subjects load failed:', e?.response?.data || e)
  } finally {
    loadingAllSubjects.value = false
  }
}

/* ---------- subject actions ---------- */
async function addSubject() {
  if (!subjectToAdd.value) return
  subjectMessage.value = ''
  subjectOk.value = false
  addingSubject.value = true
  const programId = props.program.id

  try {
    const res = await axios.put(`${API_BASE}/managements/add_subject_to_program/${programId}`, {
      subject_id: Number(subjectToAdd.value)
    })
    // optimistic update: use returned subject if available, else pull from allSubjects
    const added = res?.data?.subject ||
      allSubjects.value.find(s => String(s.id) === String(subjectToAdd.value))
    if (added) {
      // avoid dupes
      if (!subjectsInProgram.value.some(s => String(s.id) === String(added.id))) {
        subjectsInProgram.value.push(added)
      }
      subjectOk.value = true
      subjectMessage.value = 'Subject added to program.'
    } else {
      await loadSubjectsInProgram(programId)
      subjectOk.value = true
      subjectMessage.value = 'Subject added.'
    }
    subjectToAdd.value = ''
  } catch (e) {
    subjectOk.value = false
    subjectMessage.value = e?.response?.data?.message || 'Failed to add subject.'
    console.error('❌ Add subject failed:', e?.response?.data || e)
  } finally {
    addingSubject.value = false
  }
}

async function removeSubject(subjectId) {
  const programId = props.program.id
  const id = String(subjectId)
  const set = new Set(removingIds.value); set.add(id); removingIds.value = set
  subjectMessage.value = ''
  subjectOk.value = false

  try {
    // Try common patterns for "remove subject from program"
    // 1) DELETE /managements/remove_subject_from_program/:programId with body {subject_id}
    try {
      await axios.delete(`${API_BASE}/managements/remove_subject_from_program/${programId}`, {
        data: { subject_id: Number(subjectId) }
      })
    } catch {
      // 2) DELETE /managements/remove_subject_from_program/:programId/:subjectId
      try {
        await axios.delete(`${API_BASE}/managements/remove_subject_from_program/${programId}/${subjectId}`)
      } catch {
        // If your API does not support subject removal yet, we fail clearly (do NOT call remove_program!)
        throw new Error('Remove-subject endpoint not available on the API.')
      }
    }

    subjectsInProgram.value = subjectsInProgram.value.filter(s => String(s.id) !== id)
    subjectOk.value = true
    subjectMessage.value = 'Subject removed from program.'
  } catch (e) {
    subjectOk.value = false
    subjectMessage.value = e?.response?.data?.message || e?.message || 'Failed to remove subject.'
    console.error('❌ Remove subject failed:', e?.response?.data || e)
  } finally {
    const s2 = new Set(removingIds.value); s2.delete(id); removingIds.value = s2
  }
}

/* ---------- submit (update program info) ---------- */
function validateLocal() {
  errors.value = {}
  if (!form.value.degree_level) errors.value.degree_level = 'Degree level is required.'
  if (!form.value.duration_years || Number(form.value.duration_years) < 1) {
    errors.value.duration_years = 'Duration must be at least 1.'
  }
  if (!form.value.department_id) errors.value.department_id = 'Department is required.'
  return Object.keys(errors.value).length === 0
}

async function submit() {
  if (!validateLocal()) return
  loading.value = true
  try {
    const payload = {
      program_name: form.value.program_name?.trim() || '',
      degree_level: form.value.degree_level,
      duration_years: Number(form.value.duration_years),
      department_id: Number(form.value.department_id)
    }
    await axios.put(`${API_BASE}/managements/update_program/${props.program.id}`, payload)
    emit('success', { ...payload, id: props.program.id })
  } catch (err) {
    const data = err?.response?.data
    if (data?.errors) {
      const flat = {}
      Object.entries(data.errors).forEach(([k, v]) => { flat[k] = Array.isArray(v) ? v[0] : String(v) })
      errors.value = flat
    }
    console.error('❌ Update program failed:', data || err)
  } finally {
    loading.value = false
  }
}

/* ---------- hydrate ---------- */
watch(
  () => props.program,
  async (p) => {
    if (!p) return
    // Fill from the listing shape you showed
    form.value.program_code   = p.program_code || p.code || ''
    form.value.program_name   = p.program_name || p.name || ''
    form.value.degree_level   = p.degree_level || ''
    form.value.duration_years = Number(p.duration_years ?? 1)
    form.value.department_id  = String(p.department_id ?? p.department?.id ?? '')

    await Promise.all([loadDepartments(), loadAllSubjects()])
    await loadSubjectsInProgram(p.id)
    errors.value = {}
  },
  { immediate: true }
)

onMounted(async () => {
  await Promise.all([loadDepartments(), loadAllSubjects()])
  if (props.program?.id) await loadSubjectsInProgram(props.program.id)
})
</script>
