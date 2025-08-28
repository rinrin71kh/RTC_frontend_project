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

          <!-- Body (scrollable) -->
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

                <!-- Department (custom scrollable dropdown, static options) -->
                <div class="flex flex-col gap-1 relative">
                  <label class="text-sm">Select Department</label>
                  <button
                    type="button"
                    @click="deptOpen = !deptOpen"
                    class="w-full text-left rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white flex items-center justify-between"
                  >
                    <span class="truncate">{{ selectedDeptLabel || 'Enter Department' }}</span>
                    <ChevronDown class="w-4 h-4 text-gray-500" />
                  </button>
                  <p v-if="errors.sub_department_id" class="text-xs text-red-600">{{ errors.sub_department_id }}</p>

                  <!-- Popover -->
                  <div
                    v-if="deptOpen"
                    class="absolute z-20 mt-1 w-full rounded-lg border bg-white shadow-md"
                  >
                    <div class="max-h-60 overflow-y-auto">
                      <button
                        v-for="d in departments"
                        :key="d.id"
                        type="button"
                        @click="selectDept(d)"
                        class="w-full text-left px-3 py-2 hover:bg-gray-100"
                      >
                        {{ d.name }}
                      </button>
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

            <!-- Gradebook (static for now) -->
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
                      <th class="text-left text-sm font-medium text-gray-600 px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y">
                    <tr v-for="(g, i) in gradebooks" :key="i" class="hover:bg-gray-50">
                      <td class="px-4 py-3 text-sm text-blue-700 underline cursor-default">{{ g.name }}</td>
                      <td class="px-4 py-3 text-sm">{{ g.percent }}</td>
                      <td class="px-4 py-3">
                        <div class="flex items-center gap-2">
                          <button class="text-red-600 p-1 rounded hover:bg-red-50" disabled title="Remove (static)">
                            <Trash2 class="w-4 h-4" />
                          </button>
                          <button class="text-blue-600 p-1 rounded hover:bg-blue-50" disabled title="Edit (static)">
                            <Pencil class="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <button
                type="button"
                class="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#235AA6] text-white px-4 py-2.5 disabled:opacity-60"
                disabled
                title="Static for now"
              >
                <Plus class="w-4 h-4" /> Add Gradebook
              </button>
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
import { ref, watch, onMounted } from 'vue'
import axios from 'axios'
import { X, Info, Plus, Pencil, Trash2, ChevronDown } from 'lucide-vue-next'

/** Props & emits */
const props = defineProps({ modelValue: { type: Boolean, default: false } })
const emit = defineEmits(['update:modelValue', 'close', 'created'])

/** Local state */
const submitting = ref(false)

/* -------- Figma: static department list + scrollable dropdown -------- */
const departments = ref([
  { id: 1, name: 'Information Technology' },
  { id: 2, name: 'Business Administration' },
  { id: 3, name: 'Arts & Humanities' },
  { id: 4, name: 'Engineering' },
  { id: 5, name: 'Mathematics' },
  { id: 6, name: 'Physics' },
  { id: 7, name: 'Chemistry' },
  { id: 8, name: 'Biology' },
  { id: 9, name: 'Economics' },
  { id: 10, name: 'Education' },
  { id: 11, name: 'Architecture' },
  { id: 12, name: 'Law' },
])
const deptOpen = ref(false)
const selectedDeptLabel = ref('')

function selectDept(d) {
  form.value.sub_department_id = d.id
  selectedDeptLabel.value = d.name
  deptOpen.value = false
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

/** Static gradebooks to render (not sent yet) */
const gradebooks = ref([
  { name: 'Attendance', percent: '10%' },
  { name: 'Midterm', percent: '10%' },
  { name: 'Final', percent: 'ABA' }
])

/** Methods */
function onClose () {
  deptOpen.value = false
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
  if (!form.value.sub_department_id) e.sub_department_id = 'Department is required'
  if (!form.value.program_id) e.program_id = 'Program ID is required'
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
      program_id: Number(form.value.program_id)
    }
    await axios.post('/api/managements/create_subject', payload)
    emit('created')
    onClose()
    Object.assign(form.value, {
      subject_name: '', sub_department_id: '', subject_code: '',
      total_hours: '', practice_hours: '', credit: '', description: '', program_id: ''
    })
    selectedDeptLabel.value = ''
  } catch (err) {
    const backendErrors = err?.response?.data?.errors
    if (backendErrors && typeof backendErrors === 'object') {
      errors.value = Object.fromEntries(
        Object.entries(backendErrors).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : String(v)])
      )
    }
    console.error('Create subject failed', err)
  } finally {
    submitting.value = false
  }
}

/** lifecycle */
watch(() => props.modelValue, (open) => {
  if (!open) deptOpen.value = false
})
onMounted(() => {})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
