<!-- /src/components/admins/subject/EditSubject.vue -->
<template>
  <Teleport to="body">
    <transition name="fade">
      <div v-if="modelValue" class="fixed inset-0 z-[100] flex items-start justify-center" @keydown.esc="close">
        <div class="absolute inset-0 bg-black/40" @click="close"></div>

        <div class="relative mt-6 w-[min(980px,95vw)] rounded-2xl bg-white shadow-xl overflow-hidden" :key="dialogKey">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b">
            <h2 class="text-2xl font-semibold">Edit Subject</h2>
            <button class="p-2 rounded-full hover:bg-gray-100" @click="close" aria-label="Close">
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Body -->
          <div class="px-6 py-5 space-y-6 max-h-[70vh] overflow-y-auto">
            <div v-if="errors.submit" class="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{{ errors.submit }}</div>

            <!-- Subject Info -->
            <div>
              <div class="flex items-center gap-2 mb-3">
                <Info class="w-4 h-4" />
                <h3 class="font-semibold">Subject Information</h3>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- Subject Code -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Subject Code</label>
                  <input
                    v-model.trim="form.subject_code"
                    class="w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., BA110"
                  />
                  <p v-if="errors.subject_code" class="text-xs text-red-600">{{ errors.subject_code }}</p>
                </div>

                <!-- Subject Name -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Subject Name</label>
                  <input
                    v-model.trim="form.subject_name"
                    class="w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter Subject Name"
                  />
                  <p v-if="errors.subject_name" class="text-xs text-red-600">{{ errors.subject_name }}</p>
                </div>

                <!-- Credit (type + suggestions .00/.50) -->
                <div class="flex flex-col gap-1 relative">
                  <label class="text-sm">Subject Credit</label>
                  <input
                    v-model="creditInput"
                    @input="onCreditInput"
                    @keydown.enter.prevent="applyCreditFromInput"
                    @blur="hideCreditSuggest"
                    type="number" step="0.25" min="0"
                    placeholder="e.g., 1 or 1.5"
                    class="rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div
                    v-if="showCreditSuggest && creditSuggestions.length"
                    class="absolute z-20 mt-1 w-full rounded-lg border bg-white shadow"
                  >
                    <button
                      v-for="opt in creditSuggestions"
                      :key="'cr-'+opt"
                      type="button"
                      class="w-full text-left px-3 py-2 hover:bg-gray-50 text-sm"
                      @mousedown.prevent="selectCreditSuggestion(opt)"
                    >
                      Credit {{ formatCredit(opt) }}
                    </button>
                  </div>
                  <p v-if="errors.credit" class="text-xs text-red-600">{{ errors.credit }}</p>
                </div>

                <!-- Program -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Program</label>
                  <select v-model.number="form.program_id" class="w-full rounded-lg border px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                    <option :value="''" disabled>Select Program</option>
                    <option v-for="p in programs" :key="p.__id" :value="p.__id">{{ p.__label }}</option>
                  </select>
                  <p v-if="errors.program_id" class="text-xs text-red-600">Program is required</p>
                </div>

                <!-- Sub-Department (grouped by Department) -->
                <div class="flex flex-col gap-1 relative">
                  <label class="text-sm">Select Sub-Department</label>
                  <button
                    type="button"
                    @click="subDeptOpen = !subDeptOpen"
                    class="w-full text-left rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white flex items-center justify-between"
                  >
                    <span class="truncate">{{ selectedSubDeptLabel || 'Choose Sub-Department' }}</span>
                    <ChevronDown class="w-4 h-4 text-gray-500" />
                  </button>
                  <p v-if="errors.sub_department_id" class="text-xs text-red-600">{{ errors.sub_department_id }}</p>

                  <div v-if="subDeptOpen" class="absolute z-20 mt-1 w-full rounded-lg border bg-white shadow-md">
                    <div class="max-h-60 overflow-y-auto">
                      <template v-for="d in departments" :key="`g-${d.id}`">
                        <div class="px-3 py-1 text-xs font-medium text-gray-500 bg-gray-50 sticky top-0">{{ d.name }}</div>
                        <button
                          v-for="sd in groupedSubDepts.get(String(d.id)) || []"
                          :key="sd.id"
                          type="button"
                          @click="selectSubDept(sd)"
                          class="w-full text-left px-3 py-2 hover:bg-gray-100"
                        >
                          {{ sd.name }}
                        </button>
                      </template>
                    </div>
                  </div>
                </div>

                <!-- Total Time -->
                <div class="flex flex-col gap-1">
                  <div class="flex items-center justify-between">
                    <label class="text-sm">Total Time</label>
                    <div class="flex items-center gap-1 text-xs">
                      <button class="px-2 py-1 rounded border" :class="timeModeTotal==='h' ? 'bg-gray-100' : 'bg-white'" @click="timeModeTotal='h'; syncTotalFromHMS()" type="button">Hours</button>
                      <button class="px-2 py-1 rounded border" :class="timeModeTotal==='hms' ? 'bg-gray-100' : 'bg-white'" @click="timeModeTotal='hms'; syncTotalToHMS()" type="button">H:M:S</button>
                    </div>
                  </div>

                  <input
                    v-if="timeModeTotal==='h'"
                    v-model.number="totalHoursDecimal"
                    @input="form.total_hours = Math.round((Number(totalHoursDecimal)||0)*60)"
                    type="number" step="0.25" min="0"
                    placeholder="e.g., 1.5"
                    class="rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div v-else class="flex items-center gap-2">
                    <input v-model.number="totalH" @input="syncTotalFromHMS" type="number" min="0" class="w-20 rounded-lg border px-3 py-2.5" placeholder="h" />
                    <span>:</span>
                    <input v-model.number="totalM" @input="syncTotalFromHMS" type="number" min="0" max="59" class="w-20 rounded-lg border px-3 py-2.5" placeholder="m" />
                    <span>:</span>
                    <input v-model.number="totalS" @input="syncTotalFromHMS" type="number" min="0" max="59" class="w-20 rounded-lg border px-3 py-2.5" placeholder="s" />
                  </div>

                  <p v-if="errors.total_hours" class="text-xs text-red-600">{{ errors.total_hours }}</p>
                </div>

                <!-- Practice Time -->
                <div class="flex flex-col gap-1">
                  <div class="flex items-center justify-between">
                    <label class="text-sm">Practice Time</label>
                    <div class="flex items-center gap-1 text-xs">
                      <button class="px-2 py-1 rounded border" :class="timeModePractice==='h' ? 'bg-gray-100' : 'bg-white'" @click="timeModePractice='h'; syncPracticeFromHMS()" type="button">Hours</button>
                      <button class="px-2 py-1 rounded border" :class="timeModePractice==='hms' ? 'bg-gray-100' : 'bg-white'" @click="timeModePractice='hms'; syncPracticeToHMS()" type="button">H:M:S</button>
                    </div>
                  </div>

                  <input
                    v-if="timeModePractice==='h'"
                    v-model.number="practiceHoursDecimal"
                    @input="form.practice_hours = Math.round((Number(practiceHoursDecimal)||0)*60)"
                    type="number" step="0.25" min="0"
                    placeholder="e.g., 0.5"
                    class="rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div v-else class="flex items-center gap-2">
                    <input v-model.number="pracH" @input="syncPracticeFromHMS" type="number" min="0" class="w-20 rounded-lg border px-3 py-2.5" placeholder="h" />
                    <span>:</span>
                    <input v-model.number="pracM" @input="syncPracticeFromHMS" type="number" min="0" max="59" class="w-20 rounded-lg border px-3 py-2.5" placeholder="m" />
                    <span>:</span>
                    <input v-model.number="pracS" @input="syncPracticeFromHMS" type="number" min="0" max="59" class="w-20 rounded-lg border px-3 py-2.5" placeholder="s" />
                  </div>

                  <!-- Live rule: practice must not exceed total -->
                  <p v-if="practiceExceedsTotal" class="text-xs text-red-600">
                    Practice time cannot be greater than total time.
                  </p>
                  <p v-else-if="errors.practice_hours" class="text-xs text-red-600">{{ errors.practice_hours }}</p>
                </div>

                <!-- Description -->
                <div class="md:col-span-2 flex flex-col gap-1">
                  <label class="text-sm">Description</label>
                  <textarea
                    v-model.trim="form.description"
                    rows="3"
                    class="w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                    placeholder="Optional description"
                  />
                </div>
              </div>
            </div>

            <!-- Gradebook (editable) -->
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
                      <th class="text-left text-sm font-medium text-gray-600 px-4 py-3 w-28">Action</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y">
                    <tr v-for="(g, i) in gradebooks" :key="i" class="hover:bg-gray-50">
                      <td class="px-4 py-2">
                        <input
                          v-model.trim="g.name"
                          type="text"
                          class="w-full rounded-md border px-2 py-1 outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., Assignment"
                        />
                      </td>
                      <td class="px-4 py-2">
                        <input
                          v-model.number="g.percent"
                          type="number" min="0" max="100" step="1"
                          class="w-28 rounded-md border px-2 py-1 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td class="px-4 py-2">
                        <button
                          type="button"
                          class="text-red-600 p-1 rounded hover:bg-red-50"
                          @click="removeGradebook(i)"
                          title="Remove"
                        >
                          <Trash2 class="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  </tbody>
                  <tfoot class="bg-gray-50">
                    <tr>
                      <td class="px-4 py-2 text-sm text-gray-600">Total</td>
                      <td class="px-4 py-2 text-sm font-medium" :class="totalPercent === 100 ? 'text-green-700' : 'text-red-600'">
                        {{ totalPercent }}%
                      </td>
                      <td class="px-4 py-2"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div class="mt-3 flex items-center gap-2">
                <button type="button" class="inline-flex items-center gap-2 rounded-lg bg-[#235AA6] text-white px-4 py-2.5" @click="addGradebook()">
                  <Plus class="w-4 h-4" /> Add Grade Item
                </button>
                <p v-if="errors.gradebooks" class="text-sm text-red-600">{{ errors.gradebooks }}</p>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-6 py-4 border-t flex items-center justify-end gap-2 bg-gray-50">
            <button class="rounded-md bg-red-500 hover:bg-red-600 text-white px-4 py-2.5" @click="close" :disabled="submitting">
              Cancel
            </button>
            <button
              class="rounded-md bg-[#235AA6] hover:bg-[#1e4a94] text-white px-4 py-2.5 inline-flex items-center gap-2 disabled:opacity-60"
              @click="submit"
              :disabled="submitting || practiceExceedsTotal"
            >
              <span v-if="submitting" class="animate-pulse">Saving…</span>
              <span v-else>Save</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import { X, Info, ChevronDown, Plus, Trash2 } from 'lucide-vue-next'
import SubjectCRUD from '@/stores/apis/SubjectCRUD.js'
import ProgramCRUD from '@/stores/apis/ProgramCRUD.js'

/* Props & emits */
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  subject: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:modelValue', 'close', 'updated'])

/* --- normalize any incoming subject shape into the keys we bind to --- */
function normalizeIncoming(s) {
  const code = s.subject_code ?? s.subjectCode ?? s.code ?? s.course_code ?? ''
  const name = s.subject_name ?? s.subjectName ?? s.name ?? s.title ?? s.subject ?? ''
  const prog = s.program_id ?? s.programId ?? s.program?.id ?? ''
  const subd = s.sub_department_id ?? s.subDepartmentId ?? s.subDepartment?.id ?? ''
  const tot  = s.total_hours ?? s.total_hour ?? s.totalTime ?? s.totalHours ?? 0
  const prac = s.practice_hours ?? s.practice_hour ?? s.practiceTime ?? s.practiceHours ?? 0
  const desc = s.description ?? s.desc ?? ''
  const gbs  = Array.isArray(s.gradebooks ?? s.gradeBooks ?? s.grade_items ?? s.gradeItems)
    ? (s.gradebooks ?? s.gradeBooks ?? s.grade_items ?? s.gradeItems)
    : []

  return {
    id: s.id,
    subject_code: String(code),
    subject_name: String(name),
    program_id: prog === '' || prog == null ? '' : Number(prog),
    sub_department_id: subd === '' || subd == null ? '' : Number(subd),
    total_hours: Number(tot) || 0,
    practice_hours: Number(prac) || 0,
    credit: s.credit === '' || s.credit == null ? '' : Number(s.credit),
    description: String(desc),
    gradebooks: gbs.map(g => ({ name: String(g.name ?? g.title ?? ''), percent: Number(g.percent ?? g.percentage ?? 0) })),
  }
}

/* state */
const submitting = ref(false)
const errors = ref({})
const form = ref(normalizeIncoming(props.subject))

/* rerender key */
const dialogKey = computed(() => String(form.value?.id ?? 'new') + '-' + (props.modelValue ? 'open' : 'closed'))

/* programs */
const programs = ref([])

/* depts & sub-depts */
const departments = ref([])
const subDepartments = ref([])
const subDeptOpen = ref(false)
const selectedSubDeptLabel = ref('')

/* group sub-depts by dept */
const groupedSubDepts = computed(() => {
  const m = new Map()
  for (const sd of subDepartments.value) {
    const k = String(sd.department_id ?? sd.departmentId)
    if (!m.has(k)) m.set(k, [])
    m.get(k).push(sd)
  }
  return m
})
function selectSubDept (sd) {
  form.value.sub_department_id = sd.id
  selectedSubDeptLabel.value = sd.name
  subDeptOpen.value = false
}

/* credit + suggestions */
const creditInput = ref('')
const showCreditSuggest = ref(false)
const creditSuggestions = computed(() => {
  const s = new Set([0.5,1,1.5,2,2.5,3,4,5,6])
  const raw = String(creditInput.value || '').trim()
  if (raw !== '') {
    const n = Number(raw)
    if (Number.isFinite(n) && n >= 0) {
      const base = Math.floor(n)
      s.add(base); s.add(base + 0.5)
      s.add(base + 1); s.add(base + 1.5)
    }
  }
  return Array.from(s).filter(v => Math.abs(v*2 - Math.round(v*2)) < 1e-9).sort((a,b)=>a-b).slice(0,8)
})
const formatCredit = (n) => Number(n ?? 0).toFixed(2)
function onCreditInput () {
  showCreditSuggest.value = true
  const v = Number(creditInput.value)
  form.value.credit = Number.isFinite(v) ? v : ''
}
function selectCreditSuggestion (val) {
  creditInput.value = String(val)
  form.value.credit = Number(val)
  showCreditSuggest.value = false
}
function applyCreditFromInput () {
  const v = Number(creditInput.value)
  if (Number.isFinite(v)) form.value.credit = v
  showCreditSuggest.value = false
}
function hideCreditSuggest () { setTimeout(() => (showCreditSuggest.value = false), 120) }

/* time modes + sync */
const timeModeTotal = ref('h')
const timeModePractice = ref('h')
const totalHoursDecimal = ref(0)
const practiceHoursDecimal = ref(0)
const totalH = ref(0); const totalM = ref(0); const totalS = ref(0)
const pracH  = ref(0); const pracM  = ref(0); const pracS  = ref(0)
const clamp01 = (v, max) => { v = Number(v)||0; if (v<0) v=0; if (max!=null && v>max) v=max; return v }
function syncTotalFromHMS(){ totalM.value=clamp01(totalM.value,59); totalS.value=clamp01(totalS.value,59); totalH.value=clamp01(totalH.value); form.value.total_hours = totalH.value*60 + totalM.value + Math.floor((totalS.value||0)/60); totalHoursDecimal.value=(form.value.total_hours||0)/60 }
function syncTotalToHMS(){ const m=Number(form.value.total_hours)||0; totalH.value=Math.floor(m/60); totalM.value=m%60; totalS.value=0; totalHoursDecimal.value=m/60 }
function syncPracticeFromHMS(){ pracM.value=clamp01(pracM.value,59); pracS.value=clamp01(pracS.value,59); pracH.value=clamp01(pracH.value); form.value.practice_hours = pracH.value*60 + pracM.value + Math.floor((pracS.value||0)/60); practiceHoursDecimal.value=(form.value.practice_hours||0)/60 }
function syncPracticeToHMS(){ const m=Number(form.value.practice_hours)||0; pracH.value=Math.floor(m/60); pracM.value=m%60; pracS.value=0; practiceHoursDecimal.value=m/60 }

/* ----- Gradebooks (editable) ----- */
const gradebooks = ref(form.value.gradebooks?.length ? form.value.gradebooks : [{ name: 'Attendance', percent: 10 }, { name: 'Midterm', percent: 40 }, { name: 'Final', percent: 50 }])
function addGradebook () { gradebooks.value.push({ name: 'New Item', percent: 0 }) }
function removeGradebook (i) { gradebooks.value.splice(i, 1) }
const totalPercent = computed(() => gradebooks.value.reduce((s, g) => s + (Number(g.percent) || 0), 0))

/* 🔴 Rule: practice must not exceed total */
const practiceExceedsTotal = computed(() => {
  const total = Number(form.value.total_hours) || 0
  const prac  = Number(form.value.practice_hours) || 0
  return prac > total
})

/* watches */
watch(() => props.subject, (v) => {
  const norm = normalizeIncoming(v)
  form.value = norm
  gradebooks.value = norm.gradebooks?.length ? norm.gradebooks : [{ name: 'Attendance', percent: 10 }, { name: 'Midterm', percent: 40 }, { name: 'Final', percent: 50 }]
  creditInput.value = form.value.credit !== '' && form.value.credit != null ? String(form.value.credit) : ''
  const sd = subDepartments.value.find(s => String(s.id) === String(form.value.sub_department_id))
  selectedSubDeptLabel.value = sd?.name || ''
  syncTotalToHMS()
  syncPracticeToHMS()
}, { immediate: true })

watch(() => props.modelValue, (open) => {
  if (!open) return
  errors.value = {}
  const sd = subDepartments.value.find(s => String(s.id) === String(form.value.sub_department_id))
  selectedSubDeptLabel.value = sd?.name || ''
})

/* validate + submit */
function validate () {
  const e = {}
  if (!form.value.subject_code) e.subject_code = 'Subject code is required'
  if (!form.value.subject_name) e.subject_name = 'Subject name is required'
  if (form.value.credit === '' || form.value.credit == null) e.credit = 'Credit is required'
  if (form.value.total_hours === '' || form.value.total_hours == null) e.total_hours = 'Total hour is required'
  if (form.value.practice_hours === '' || form.value.practice_hours == null) e.practice_hours = 'Practice hour is required'
  if (practiceExceedsTotal.value) e.practice_hours = 'Practice time cannot be greater than total time'
  if (!form.value.sub_department_id) e.sub_department_id = 'Sub-Department is required'
  if (!form.value.program_id) e.program_id = 'Program is required'

  if (!gradebooks.value.length) e.gradebooks = 'Add at least one grade item'
  if (gradebooks.value.some(g => !g.name?.trim())) e.gradebooks = 'Grade item name cannot be empty'
  if (totalPercent.value !== 100) e.gradebooks = 'Total percentage must equal 100%'

  errors.value = e
  return Object.keys(e).length === 0
}

async function submit () {
  if (!validate()) return
  submitting.value = true
  errors.value = { ...errors.value, submit: '' }
  try {
    const id = form.value.id
    const payload = {
      subject_name: form.value.subject_name.trim(),
      sub_department_id: Number(form.value.sub_department_id),
      subject_code: form.value.subject_code.trim(),
      total_hours: Number(form.value.total_hours),
      practice_hours: Number(form.value.practice_hours),
      credit: Number(form.value.credit),
      description: form.value.description?.trim() || null,
      program_id: Number(form.value.program_id),
      gradebooks: gradebooks.value.map(g => ({ name: g.name.trim(), percent: Number(g.percent) || 0 })),

      // mirrors
      subjectName: form.value.subject_name.trim(),
      subDepartmentId: Number(form.value.sub_department_id),
      subjectCode: form.value.subject_code.trim(),
      totalHours: Number(form.value.total_hours),
      practiceHours: Number(form.value.practice_hours),
      programId: Number(form.value.program_id),
    }

    const res = await SubjectCRUD.updateSubject(id, payload)
    if (!res?.success) {
      const b = res?.data?.errors || res?.errors
      if (b && typeof b === 'object') {
        errors.value = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : String(v)]))
      }
      errors.value.submit = res?.message || 'Update subject failed'
      return
    }

    emit('updated', { id, ...payload })
    close()
  } catch (err) {
    console.error('Update subject failed', err)
    errors.value.submit = err?.message || 'Update subject failed'
  } finally {
    submitting.value = false
  }
}
function close () { emit('update:modelValue', false); emit('close') }

/* init (programs + depts) */
onMounted(async () => {
  const [dres, sdres, pres] = await Promise.all([
    SubjectCRUD.getAllDepartments(),
    SubjectCRUD.getAllSubDepartments(),
    ProgramCRUD.listAll(),
  ])
  departments.value = dres?.success && Array.isArray(dres.data) ? dres.data : []
  subDepartments.value = sdres?.success && Array.isArray(sdres.data) ? sdres.data : []

  const raw = (pres?.success && Array.isArray(pres.data)) ? pres.data : []
  programs.value = raw.map(p => ({
    __id: Number(p.id ?? p.program_id ?? p.programId),
    __label: String(p.name ?? p.program_name ?? p.title ?? 'Program'),
  })).filter(p => Number.isFinite(p.__id))

  const sd = subDepartments.value.find(s => String(s.id) === String(form.value.sub_department_id))
  selectedSubDeptLabel.value = sd?.name || ''
  syncTotalToHMS(); syncPracticeToHMS()
  creditInput.value = form.value.credit !== '' && form.value.credit != null ? String(form.value.credit) : ''
})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .15s ease }
.fade-enter-from, .fade-leave-to { opacity: 0 }
</style>
