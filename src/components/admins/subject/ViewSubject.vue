<!-- /src/components/admins/subject/ViewSubject.vue -->
<template>
  <Teleport to="body">
    <div
      v-show="modelValue"
      class="fixed inset-0 z-[100] flex items-start justify-center"
      @keydown.esc="close"
    >
      <div class="absolute inset-0 bg-black/40" @click="close"></div>

      <div class="relative mt-6 w-[min(980px,95vw)] rounded-2xl bg-white shadow-xl overflow-hidden">
        <!-- Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b">
          <h2 class="text-2xl font-semibold">View Subject</h2>
          <button class="p-2 rounded-full hover:bg-gray-100" @click="close" aria-label="Close">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Body -->
        <div class="px-6 py-5 space-y-6 max-h-[70vh] overflow-y-auto">
          <div>
            <div class="flex items-center gap-2 mb-3">
              <Info class="w-4 h-4" />
              <h3 class="font-semibold">Subject Information</h3>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Code -->
              <div class="flex flex-col gap-1">
                <label class="text-sm">Subject Code</label>
                <input
                  disabled
                  v-model="view.subject_code"
                  class="w-full rounded-lg border px-3 py-2.5 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700"
                />
              </div>

              <!-- Name -->
              <div class="flex flex-col gap-1">
                <label class="text-sm">Subject Name</label>
                <input
                  disabled
                  v-model="view.subject_name"
                  class="w-full rounded-lg border px-3 py-2.5 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700"
                />
              </div>

              <!-- Credit -->
              <div class="flex flex-col gap-1">
                <label class="text-sm">Subject Credit</label>
                <input
                  disabled
                  :value="formatCredit(view.credit)"
                  class="w-full rounded-lg border px-3 py-2.5 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700"
                />
              </div>

              <!-- Department (resolved from sub-dept) -->
              <div class="flex flex-col gap-1">
                <label class="text-sm">Department</label>
                <div class="w-full rounded-lg border px-3 py-2.5 bg-gray-50 text-gray-700 flex items-center justify-between">
                  <span class="truncate">
                    {{ departmentLabelFromSub(view.sub_department_id) || '-' }}
                  </span>
                  <ChevronDown class="w-4 h-4 text-gray-500" />
                </div>
              </div>

              <!-- Total Time (hours) -->
              <div class="flex flex-col gap-1">
                <label class="text-sm">Total Time (hours)</label>
                <input
                  disabled
                  :value="formatHour(view.total_hours)"
                  class="w-full rounded-lg border px-3 py-2.5 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700"
                />
              </div>

              <!-- Practice Time (hours) -->
              <div class="flex flex-col gap-1">
                <label class="text-sm">Practice Time (hours)</label>
                <input
                  disabled
                  :value="formatHour(view.practice_hours)"
                  class="w-full rounded-lg border px-3 py-2.5 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700"
                />
              </div>

              <!-- Description -->
              <div class="md:col-span-2 flex flex-col gap-1">
                <label class="text-sm">Description</label>
                <textarea
                  disabled
                  v-model="view.description"
                  rows="3"
                  class="w-full rounded-lg border px-3 py-2.5 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700 resize-y"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- Gradebook -->
          <div>
            <div class="flex items-center gap-2 mb-3">
              <Info class="w-4 h-4" />
              <h3 class="font-semibold">Gradebook Information</h3>
            </div>

            <div class="rounded-xl border overflow-hidden">
              <table class="w-full">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="text-left text-sm font-medium text-gray-600 px-4 py-3">Name</th>
                    <th class="text-left text-sm font-medium text-gray-600 px-4 py-3">Percentage</th>
                  </tr>
                </thead>
                <tbody class="divide-y">
                  <tr v-for="(g, i) in gradebooks" :key="i" class="hover:bg-gray-50">
                    <td class="px-4 py-3 text-sm text-blue-700 underline">{{ g.name }}</td>
                    <td class="px-4 py-3 text-sm">{{ g.percent }}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t flex items-center justify-end gap-2 bg-gray-50">
          <button class="rounded-md bg-[#235AA6] hover:bg-[#1e4a94] text-white px-4 py-2.5" @click="edit">
            Edit
          </button>
          <button class="rounded-md bg-red-500 hover:bg-red-600 text-white px-4 py-2.5" @click="close">
            Close
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import { X, Info, ChevronDown } from 'lucide-vue-next'
import SubjectCRUD from '@/stores/apis/SubjectCRUD.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  subject: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:modelValue', 'close', 'edit'])

/* deep clone */
const clone = (v) => { try { return JSON.parse(JSON.stringify(v ?? {})) } catch { return { ...(v || {}) } } }

/* normalize incoming (hours expected) */
function normalize(s) {
  const nOr0 = (v) => {
    const n = Number(v)
    return Number.isFinite(n) ? n : 0
  }
  return {
    id: s.id,
    subject_code: s.subject_code ?? s.subjectCode ?? s.code ?? s.course_code ?? '',
    subject_name: s.subject_name ?? s.subjectName ?? s.name ?? s.title ?? s.subject ?? '',
    credit: nOr0(s.credit),
    sub_department_id: s.sub_department_id ?? s.subDepartmentId ?? s.subDepartment?.id ?? '',
    program_id: s.program_id ?? s.programId ?? s.program?.id ?? '',
    // hours (could be decimals)
    total_hours: nOr0(s.total_hours ?? s.total_hour ?? s.totalTime ?? s.totalHours),
    practice_hours: nOr0(s.practice_hours ?? s.practice_hour ?? s.practiceTime ?? s.practiceHours),
    description: s.description ?? s.desc ?? '',
  }
}

const view = ref(normalize(props.subject))
watch(() => props.subject, (v) => { view.value = normalize(v) }, { immediate: true })
watch(() => props.modelValue, (open) => { if (!open) view.value = normalize(props.subject) })

/* fetch departments & sub-departments to resolve label */
const departments = ref([])
const subDepartments = ref([])
const deptMap = ref(new Map())
const subDeptMap = ref(new Map())

onMounted(async () => {
  const [dres, sdres] = await Promise.all([
    SubjectCRUD.getAllDepartments(),
    SubjectCRUD.getAllSubDepartments()
  ])
  departments.value = dres?.success && Array.isArray(dres.data) ? dres.data : []
  subDepartments.value = sdres?.success && Array.isArray(sdres.data) ? sdres.data : []
  deptMap.value = new Map(departments.value.map(d => [String(d.id), d]))
  subDeptMap.value = new Map(subDepartments.value.map(sd => [String(sd.id), sd]))
})

/* label helpers */
function departmentLabelFromSub (subDeptId) {
  if (!subDeptId) return ''
  const sd = subDeptMap.value.get(String(subDeptId))
  const depId = sd?.department_id ?? sd?.departmentId
  return depId ? (deptMap.value.get(String(depId))?.name ?? '') : ''
}

/* display helpers */
const formatCredit = (n) => {
  const num = Number(n ?? 0)
  if (!Number.isFinite(num)) return '0.00'
  return Number.isInteger(num) ? num.toFixed(2) : num.toFixed(2).replace(/\.?0+$/, '')
}
const formatHour = (h) => {
  const n = Number(h ?? 0)
  if (!Number.isFinite(n)) return '0'
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '')
}

/* gradebooks view */
const gradebooks = computed(() => {
  const gb = props.subject?.gradebooks ?? props.subject?.gradeBooks ?? props.subject?.grade_items ?? props.subject?.gradeItems
  return Array.isArray(gb) && gb.length
    ? gb.map(g => ({ name: g.name ?? g.title ?? '-', percent: Number(g.percent ?? g.percentage ?? 0) }))
    : []
})

/* controls */
function close () { emit('update:modelValue', false); emit('close') }
function edit () { emit('edit', clone(view.value)) }
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .15s ease }
.fade-enter-from, .fade-leave-to { opacity: 0 }
</style>
