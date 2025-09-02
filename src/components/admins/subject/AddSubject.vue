<template>
  <Teleport to="body">
    <transition name="fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[100] flex items-start justify-center"
        @keydown.esc="onClose"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/40" @click="onClose" />

        <!-- Dialog -->
        <div class="relative mt-6 w-[min(980px,95vw)] rounded-2xl bg-white shadow-xl overflow-hidden">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b">
            <h2 class="text-2xl font-semibold">Add Subject</h2>
            <button class="p-2 rounded-full hover:bg-gray-100" @click="onClose" aria-label="Close">
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Body -->
          <div class="px-6 py-5 space-y-6 max-h-[70vh] overflow-y-auto">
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
                    type="text"
                    placeholder="Enter Subject Code"
                    class="rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p v-if="errors.subject_code" class="text-xs text-red-600">{{ errors.subject_code }}</p>
                </div>

                <!-- Subject Name -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Subject Name</label>
                  <input
                    v-model.trim="form.subject_name"
                    type="text"
                    placeholder="Enter Subject Name"
                    class="rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p v-if="errors.subject_name" class="text-xs text-red-600">{{ errors.subject_name }}</p>
                </div>

                <!-- Credit -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Subject Credit</label>
                  <select
                    v-model.number="form.credit"
                    class="rounded-lg border px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="" disabled>Select Credit</option>
                    <option v-for="c in creditOptions" :key="c" :value="c">{{ c }}</option>
                  </select>
                  <p v-if="errors.credit" class="text-xs text-red-600">{{ errors.credit }}</p>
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

                  <!-- Popover -->
                  <div
                    v-if="subDeptOpen"
                    class="absolute z-20 mt-1 w-full rounded-lg border bg-white shadow-md"
                  >
                    <div class="max-h-60 overflow-y-auto">
                      <template v-for="d in departments" :key="`group-${d.id}`">
                        <div class="px-3 py-1 text-xs font-medium text-gray-500 bg-gray-50 sticky top-0">
                          {{ d.name }}
                        </div>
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

                <!-- Total Hour -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Total Hour</label>
                  <select
                    v-model.number="form.total_hours"
                    class="rounded-lg border px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="" disabled>Select Duration</option>
                    <option v-for="h in hourOptions" :key="'total-' + h" :value="h">{{ h }}</option>
                  </select>
                  <p v-if="errors.total_hours" class="text-xs text-red-600">{{ errors.total_hours }}</p>
                </div>

                <!-- Practice Hour -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Practice Hour</label>
                  <select
                    v-model.number="form.practice_hours"
                    class="rounded-lg border px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="" disabled>Enter Duration</option>
                    <option v-for="h in hourOptions" :key="'practice-' + h" :value="h">{{ h }}</option>
                  </select>
                  <p v-if="errors.practice_hours" class="text-xs text-red-600">{{ errors.practice_hours }}</p>
                </div>

                <!-- Program Id -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Program ID</label>
                  <input
                    v-model.number="form.program_id"
                    type="number"
                    min="1"
                    placeholder="Enter Program ID"
                    class="rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p v-if="errors.program_id" class="text-xs text-red-600">{{ errors.program_id }}</p>
                </div>

                <!-- Description -->
                <div class="md:col-span-2 flex flex-col gap-1">
                  <label class="text-sm">Description</label>
                  <textarea
                    v-model.trim="form.description"
                    rows="3"
                    placeholder="Optional description"
                    class="rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 resize-y"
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
                        <div class="flex items-center gap-2">
                          <button
                            type="button"
                            class="text-red-600 p-1 rounded hover:bg-red-50"
                            @click="removeGradebook(i)"
                            title="Remove"
                          >
                            <Trash2 class="w-4 h-4" />
                          </button>
                        </div>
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
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-lg bg-[#235AA6] text-white px-4 py-2.5"
                  @click="addGradebook()"
                >
                  <Plus class="w-4 h-4" /> Add Grade Item
                </button>
                <p v-if="errors.gradebooks" class="text-sm text-red-600">{{ errors.gradebooks }}</p>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-6 py-4 border-t flex items-center justify-end gap-2 bg-gray-50">
            <button
              class="rounded-md bg-red-500 hover:bg-red-600 text-white px-4 py-2.5"
              @click="onClose"
              :disabled="submitting"
            >
              Cancel
            </button>
            <button
              class="rounded-md bg-[#235AA6] hover:bg-[#1e4a94] text-white px-4 py-2.5 inline-flex items-center gap-2 disabled:opacity-60"
              @click="submit"
              :disabled="submitting"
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
import { ref, watch, onMounted, computed } from 'vue'
import { X, Info, Plus, Trash2, ChevronDown } from 'lucide-vue-next'
import SubjectCRUD, { getDefaultGradebooks } from '@/stores/apis/SubjectCRUD.js'

const props = defineProps({ modelValue: { type: Boolean, default: false } })
const emit = defineEmits(['update:modelValue', 'close', 'created'])

const submitting = ref(false)

/* Departments & Sub-Departments */
const departments = ref([])
const subDepartments = ref([])

const subDeptOpen = ref(false)
const selectedSubDeptLabel = ref('')

const groupedSubDepts = computed(() => {
  const m = new Map()
  for (const sd of subDepartments.value) {
    const k = String(sd.department_id)
    if (!m.has(k)) m.set(k, [])
    m.get(k).push(sd)
  }
  return m
})

function selectSubDept(sd) {
  form.value.sub_department_id = sd.id
  selectedSubDeptLabel.value = sd.name
  subDeptOpen.value = false
}

/** Form */
const form = ref({
  subject_name: '',
  sub_department_id: '',
  subject_code: '',
  total_hours: '',
  practice_hours: '',
  credit: '',
  description: '',
  program_id: ''
})

const errors = ref({})

/** Select options */
const creditOptions = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6]
const hourOptions = [0, 15, 30, 45, 60, 75, 90]

/** Gradebooks (editable) - start with defaults */
const gradebooks = ref(getDefaultGradebooks())
function addGradebook () { gradebooks.value.push({ name: 'New Item', percent: 0 }) }
function removeGradebook (idx) { gradebooks.value.splice(idx, 1) }
const totalPercent = computed(() =>
  gradebooks.value.reduce((sum, g) => sum + (Number(g.percent) || 0), 0)
)

/** Methods */
function onClose () {
  subDeptOpen.value = false
  emit('update:modelValue', false)
  emit('close')
}

function validate () {
  const e = {}
  if (!form.value.subject_code) e.subject_code = 'Subject code is required'
  if (!form.value.subject_name) e.subject_name = 'Subject name is required'
  if (form.value.credit === '' || form.value.credit === null) e.credit = 'Credit is required'
  if (form.value.total_hours === '' || form.value.total_hours === null) e.total_hours = 'Total hour is required'
  if (form.value.practice_hours === '' || form.value.practice_hours === null) e.practice_hours = 'Practice hour is required'
  if (!form.value.sub_department_id) e.sub_department_id = 'Sub-Department is required'
  if (!form.value.program_id) e.program_id = 'Program ID is required'

  if (!gradebooks.value.length) e.gradebooks = 'Add at least one grade item'
  if (gradebooks.value.some(g => !g.name?.trim())) e.gradebooks = 'Grade item name cannot be empty'
  if (totalPercent.value !== 100) e.gradebooks = 'Total percentage must equal 100%'

  errors.value = e
  return Object.keys(e).length === 0
}

async function submit () {
  if (!validate()) return
  submitting.value = true
  try {
    const payload = {
      subject_name: form.value.subject_name,
      sub_department_id: form.value.sub_department_id,
      subject_code: form.value.subject_code,
      total_hours: Number(form.value.total_hours),
      practice_hours: Number(form.value.practice_hours),
      credit: Number(form.value.credit),
      description: form.value.description || null,
      program_id: Number(form.value.program_id),
      gradebooks: gradebooks.value.map(g => ({ name: g.name.trim(), percent: Number(g.percent) || 0 })),
    }
    const res = await SubjectCRUD.createSubject(payload)
    if (!res.success) {
      const backendErrors = res?.data?.errors || res?.errors
      if (backendErrors && typeof backendErrors === 'object') {
        errors.value = Object.fromEntries(
          Object.entries(backendErrors).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : String(v)])
        )
      }
      throw new Error(res.message || 'Create subject failed')
    }

    emit('created')
    onClose()
    Object.assign(form.value, {
      subject_name: '', sub_department_id: '', subject_code: '',
      total_hours: '', practice_hours: '', credit: '', description: '', program_id: ''
    })
    selectedSubDeptLabel.value = ''
    gradebooks.value = getDefaultGradebooks()
  } catch (err) {
    console.error('Create subject failed', err)
    if (!Object.keys(errors.value).length) errors.value = { submit: err?.message || 'Failed to create subject' }
  } finally {
    submitting.value = false
  }
}

/** lifecycle */
watch(() => props.modelValue, (open) => { if (!open) subDeptOpen.value = false })

onMounted(async () => {
  const [dres, sdres] = await Promise.all([
    SubjectCRUD.getAllDepartments(),
    SubjectCRUD.getAllSubDepartments(),
  ])
  departments.value = dres.success ? dres.data : []
  subDepartments.value = sdres.success ? sdres.data : []
})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
