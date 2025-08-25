<template>
  <Teleport to="body">
    <transition name="fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[100] flex items-start justify-center"
        @keydown.esc="close"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/40" @click="close"></div>

        <!-- Dialog -->
        <div
          class="relative mt-6 w-[min(980px,95vw)] rounded-2xl bg-white shadow-xl overflow-hidden"
          :key="dialogKey"
        >
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b">
            <h2 class="text-2xl font-semibold">Edit Subject</h2>
            <button class="p-2 rounded-full hover:bg-gray-100" @click="close" aria-label="Close">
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
                    class="w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter Subject Code"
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

                <!-- Credit -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Subject Credit</label>
                  <select
                    v-model.number="form.credit"
                    class="w-full rounded-lg border px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="" disabled>Select Credit</option>
                    <option v-for="c in creditOptions" :key="c" :value="c">{{ c }}</option>
                  </select>
                  <p v-if="errors.credit" class="text-xs text-red-600">{{ errors.credit }}</p>
                </div>

                <!-- Department (static list for now) -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Select Department</label>
                  <select
                    v-model="form.sub_department_id"
                    class="w-full rounded-lg border px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="" disabled>Enter Department</option>
                    <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
                  </select>
                  <p v-if="errors.sub_department_id" class="text-xs text-red-600">{{ errors.sub_department_id }}</p>
                </div>

                <!-- Total Hour -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Total Hour</label>
                  <select
                    v-model.number="form.total_hours"
                    class="w-full rounded-lg border px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="" disabled>Select Duration</option>
                    <option v-for="h in hourOptions" :key="'t-'+h" :value="h">{{ h }}</option>
                  </select>
                  <p v-if="errors.total_hours" class="text-xs text-red-600">{{ errors.total_hours }}</p>
                </div>

                <!-- Practice Hour -->
                <div class="flex flex-col gap-1">
                  <label class="text-sm">Practice Hour</label>
                  <select
                    v-model.number="form.practice_hours"
                    class="w-full rounded-lg border px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="" disabled>Enter Duration</option>
                    <option v-for="h in hourOptions" :key="'p-'+h" :value="h">{{ h }}</option>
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
                    class="w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter Program ID"
                  />
                  <p v-if="errors.program_id" class="text-xs text-red-600">{{ errors.program_id }}</p>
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

            <!-- Gradebook (static display only) -->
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
                      <td class="px-4 py-3 text-sm">{{ g.percent }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-6 py-4 border-t flex items-center justify-end gap-2 bg-gray-50">
            <button
              class="rounded-md bg-red-500 hover:bg-red-600 text-white px-4 py-2.5"
              @click="close"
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
import { ref, watch, computed } from 'vue'
import axios from 'axios'
import { X, Info } from 'lucide-vue-next'

/* Props & emits */
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  subject: { type: Object, default: () => ({}) }  // incoming item to edit
})
const emit = defineEmits(['update:modelValue', 'close', 'updated'])

/* local helpers */
function deepClone (v) {
  try { return JSON.parse(JSON.stringify(v ?? {})) } catch { return { ...(v || {}) } }
}

/* state */
const submitting = ref(false)
const form = ref(deepClone(props.subject))
const errors = ref({})

/* re-render key so Vue fully refreshes the dialog when opening with a new subject */
const dialogKey = computed(() => String(form.value?.id ?? 'new') + '-' + (props.modelValue ? 'open' : 'closed'))

/* options (static like Create/View) */
const creditOptions = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6]
const hourOptions   = [0, 15, 30, 45, 60, 75, 90]
const departments = [
  { id: 1, name: 'Information Technology' },
  { id: 2, name: 'Business Administration' },
  { id: 3, name: 'Arts & Humanities' },
  { id: 4, name: 'Engineering' },
  { id: 5, name: 'Mathematics' },
  { id: 6, name: 'Physics' }
]

/* watch incoming subject / modal open */
watch(() => props.subject, (v) => { form.value = deepClone(v) }, { immediate: true })
watch(() => props.modelValue, (open) => { if (!open) form.value = deepClone(props.subject) })

/* gradebook (static display) */
const gradebooks = ref([
  { name: 'Attendance', percent: '10%' },
  { name: 'Midterm',    percent: '40%' },
  { name: 'Final',      percent: '50%' }
])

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
    // build payload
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

    // If your API path differs, adjust here:
    // await axios.put(`/api/managements/subjects/${form.value.id}`, payload)
    await axios.put(`/api/managements/subjects/${form.value.id}`, payload)

    emit('updated', { id: form.value.id, ...payload })
    close()
  } catch (err) {
    const backendErrors = err?.response?.data?.errors
    if (backendErrors && typeof backendErrors === 'object') {
      errors.value = Object.fromEntries(
        Object.entries(backendErrors).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : String(v)])
      )
    }
    console.error('Update subject failed', err)
  } finally {
    submitting.value = false
  }
}

function close () {
  emit('update:modelValue', false)
  emit('close')
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .15s ease }
.fade-enter-from, .fade-leave-to { opacity: 0 }
</style>
