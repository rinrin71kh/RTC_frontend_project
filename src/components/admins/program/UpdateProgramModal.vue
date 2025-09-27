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

        <div class="px-4 py-4">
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
              <label class="text-sm font-medium mb-1">Degree Level <span class="text-red-600">*</span></label>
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
              <label class="text-sm font-medium mb-1">Duration (years) <span class="text-red-600">*</span></label>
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
              <label class="text-sm font-medium mb-1">Department <span class="text-red-600">*</span></label>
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
      </section>

      <!-- ============= Semesters & Subjects ============= -->
      <section class="rounded-xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
        <div class="flex items-center gap-2 px-4 py-3 border-b bg-gray-50">
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-xs font-bold">i</span>
          <h3 class="font-semibold">Semesters</h3>
        </div>

        <div class="px-4 py-4">
          <!-- No semesters -->
          <div v-if="loadingSemesters" class="text-sm text-gray-500">Loading semesters…</div>
          <div v-else-if="semesters.length === 0" class="text-sm text-gray-500 italic">
            No semesters in this program.
          </div>

          <!-- Semester Card -->
          <div
            v-for="sem in semesters"
            :key="sem.id"
            class="rounded-xl bg-white shadow border border-gray-200 mb-4"
          >
            <!-- Header -->
            <div class="flex items-center justify-between px-4 py-3">
              <div class="flex flex-wrap gap-x-6 gap-y-2 items-center">
                <div class="text-sm text-gray-700 font-medium">
                 <span class="text-gray-600">{{ sem.semester_key }}</span>
                </div>
                <div class="text-xs text-gray-500">
                  <span class="font-medium">Start:</span> {{ sem.start_date || '—' }}
                  <span class="mx-2">•</span>
                  <span class="font-medium">End:</span> {{ sem.end_date || '—' }}
                </div>
              </div>

              <!-- Add subject to this semester -->
              <div class="flex items-center gap-2">
                <select
                  v-model="sem._subjectToAdd"
                  class="h-9 rounded-xl border px-3 outline-none bg-white focus:ring-2 focus:ring-[#235AA6] min-w-[18rem]"
                  :disabled="sem._adding || loadingAllSubjects"
                  title="Select a subject to add"
                >
                  <option value="">Select subject…</option>
                  <option
                    v-for="s in availableSubjectsForSemester(sem.id)"
                    :key="s.id"
                    :value="String(s.id)"
                  >
                    {{ s.subject_code ? `${s.subject_code} — ${s.subject_name}` : s.subject_name }}
                  </option>
                </select>

                <button
                  type="button"
                  @click="addSubjectToSemester(sem)"
                  :disabled="!sem._subjectToAdd || sem._adding"
                  class="inline-flex items-center gap-2 rounded-xl bg-[#235AA6] px-3 py-1.5 text-white font-semibold shadow hover:bg-[#1f4f93] disabled:opacity-60"
                >
                  <span v-if="sem._adding" class="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>{{ sem._adding ? 'Adding…' : '+ Add Subject' }}</span>
                </button>
              </div>
            </div>

            <!-- Subjects table for this semester -->
            <div class="px-4 pb-4">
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
                    <tr v-if="sem._loading">
                      <td colspan="5" class="px-3 py-3 text-center text-gray-500">Loading…</td>
                    </tr>

                    <tr v-else-if="(semesterSubjects[sem.id] || []).length === 0">
                      <td colspan="5" class="px-3 py-3 text-center text-gray-500 italic">No subjects in this semester.</td>
                    </tr>

                    <tr v-for="sub in (semesterSubjects[sem.id] || [])" :key="`${sem.id}-${sub.id}`" class="border-t">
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
                            :disabled="isRemoving(sem.id, sub.id)"
                            @click="removeSubjectFromSemester(sem, sub.id)"
                            :title="isRemoving(sem.id, sub.id) ? 'Removing…' : 'Remove subject from semester'"
                            class="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 px-2.5 py-1.5 transition-colors disabled:opacity-50 disabled:pointer-events-none"
                          >
                            <span
                              v-if="isRemoving(sem.id, sub.id)"
                              class="inline-block h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin"
                            />
                            <Trash2 v-else class="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p v-if="sem._msg" class="text-xs mt-2" :class="sem._ok ? 'text-green-700' : 'text-red-600'">
                {{ sem._msg }}
              </p>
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
import { ref, computed, onMounted, watch, reactive } from 'vue'
import api from '@/stores/apis/axios'
import { Trash2 } from 'lucide-vue-next'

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

/* ---------- semesters ---------- */
const semesters = ref([]) // [{id, semester_number, semester_key, start_date, end_date, ... locals }]
const loadingSemesters = ref(false)

/* ---------- subjects (catalog) ---------- */
const allSubjects = ref([])
const loadingAllSubjects = ref(false)

/* ---------- subjects per semester ---------- */
const semesterSubjects = reactive({}) // { [semesterId]: Subject[] }
const removingSet = ref(new Set())     // keys "semesterId|subjectId"

/* ---------- computed ---------- */
const canSubmit = computed(() =>
  !!form.value.degree_level &&
  Number(form.value.duration_years) >= 1 &&
  !!form.value.department_id
)

/* Show only subjects not already in the given semester */
function availableSubjectsForSemester(semesterId) {
  const present = new Set((semesterSubjects[semesterId] || []).map(s => String(s.id)))
  return allSubjects.value.filter(s => !present.has(String(s.id)))
}

/* helpers for remove spinner */
function rmKey(semesterId, subjectId) { return `${semesterId}|${subjectId}` }
function isRemoving(semesterId, subjectId) { return removingSet.value.has(rmKey(semesterId, subjectId)) }

/* ---------- loaders ---------- */
async function loadDepartments() {
  loadingDepartments.value = true
  try {
    const { data } = await api.get('/managements/get_all_department')
    departments.value = Array.isArray(data?.all_department) ? data.all_department : []
  } catch (e) {
    departments.value = []
    console.error('❌ Departments load failed:', e?.response?.data || e)
  } finally {
    loadingDepartments.value = false
  }
}

async function loadAllSubjects() {
  loadingAllSubjects.value = true
  try {
    const { data } = await api.get('/managements/get_all_subjects')
    const arr = Array.isArray(data?.subjects?.data) ? data.subjects.data : []
    allSubjects.value = arr.map(s => ({
      id: s.id,
      subject_name: s.subject_name || s.name || '',
      subject_code: s.subject_code,
      credit: Number(s.credit ?? 0),
      total_hours: Number(s.total_hours ?? 0),
      practice_hours: Number(s.practice_hours ?? 0),
      description: s.description
    }))
  } catch (e) {
    allSubjects.value = []
    console.error('⚠️ All subjects load failed:', e?.response?.data || e)
  } finally {
    loadingAllSubjects.value = false
  }
}

async function loadSemesters(programId) {
  loadingSemesters.value = true
  try {
    const { data } = await api.get(`/managements/get_semesters_by_program/${programId}`)
    const list = Array.isArray(data?.semesters) ? data.semesters : []
    // augment locals used by UI
    semesters.value = list.map(s => ({
      ...s,
      _subjectToAdd: '',
      _adding: false,
      _loading: false,
      _ok: false,
      _msg: ''
    }))
    // load subjects for each semester
    for (const s of semesters.value) {
      await loadSubjectsInSemester(s.id)
    }
  } catch (e) {
    semesters.value = []
    console.error('❌ Semesters load failed:', e?.response?.data || e)
  } finally {
    loadingSemesters.value = false
  }
}

async function loadSubjectsInSemester(semesterId) {
  const sem = semesters.value.find(x => Number(x.id) === Number(semesterId))
  if (sem) sem._loading = true
  try {
    const { data } = await api.get(`/managements/get_all_subject_in_semester/${semesterId}`)
    semesterSubjects[semesterId] = Array.isArray(data?.subjects) ? data.subjects : []
  } catch (e) {
    semesterSubjects[semesterId] = []
    console.error('❌ Subjects in semester load failed:', e?.response?.data || e)
  } finally {
    if (sem) sem._loading = false
  }
}

/* ---------- actions: add/remove ---------- */
async function addSubjectToSemester(sem) {
  if (!sem?._subjectToAdd) return
  sem._ok = false; sem._msg = ''; sem._adding = true
  try {
    await api.post('/managements/add_subject_to_semester', {
      semester_id: Number(sem.id),
      subject_ids: [Number(sem._subjectToAdd)]
    })
    sem._subjectToAdd = ''
    await loadSubjectsInSemester(sem.id)
    sem._ok = true
    sem._msg = 'Subject added to semester.'
  } catch (e) {
    sem._ok = false
    sem._msg = e?.response?.data?.message || 'Failed to add subject.'
    console.error('❌ Add subject to semester failed:', e?.response?.data || e)
  } finally {
    sem._adding = false
  }
}

async function removeSubjectFromSemester(sem, subjectId) {
  const key = rmKey(sem.id, subjectId)
  const set = new Set(removingSet.value); set.add(key); removingSet.value = set
  sem._ok = false; sem._msg = ''
  try {
    await api.delete('/managements/remove_subject_from_semester', {
      data: { semester_id: Number(sem.id), subject_ids: [Number(subjectId)] }
    })
    // Optimistic update
    semesterSubjects[sem.id] = (semesterSubjects[sem.id] || []).filter(s => String(s.id) !== String(subjectId))
    sem._ok = true
    sem._msg = 'Subject removed from semester.'
  } catch (e) {
    sem._ok = false
    sem._msg = e?.response?.data?.message || 'Failed to remove subject.'
    console.error('❌ Remove subject from semester failed:', e?.response?.data || e)
  } finally {
    const s2 = new Set(removingSet.value); s2.delete(key); removingSet.value = s2
  }
}

/* ---------- submit (update program info only) ---------- */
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
    await api.put(`/managements/update_program/${props.program.id}`, payload)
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
    form.value.program_code   = p.program_code || p.code || ''
    form.value.program_name   = p.program_name || p.name || ''
    form.value.degree_level   = p.degree_level || ''
    form.value.duration_years = Number(p.duration_years ?? 1)
    form.value.department_id  = String(p.department_id ?? p.department?.id ?? '')

    await Promise.all([loadDepartments(), loadAllSubjects()])
    await loadSemesters(p.id)
    errors.value = {}
  },
  { immediate: true }
)

onMounted(async () => {
  await Promise.all([loadDepartments(), loadAllSubjects()])
  if (props.program?.id) await loadSemesters(props.program.id)
})
</script>
