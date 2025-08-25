<template>
  <Teleport to="body">
    <!-- Keep the subtree mounted; just hide/show -->
    <div
      v-show="modelValue"
      class="fixed inset-0 z-[100] flex items-start justify-center"
      @keydown.esc="close"
    >
      <!-- Backdrop (NOT self-closing) -->
      <div class="absolute inset-0 bg-black/40" @click="close"></div>

      <!-- Dialog -->
      <div class="relative mt-6 w-[min(980px,95vw)] rounded-2xl bg-white shadow-xl overflow-hidden">
        <!-- Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b">
          <h2 class="text-2xl font-semibold">View Subject</h2>
          <button class="p-2 rounded-full hover:bg-gray-100" @click="close" aria-label="Close">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Body (scrollable) -->
        <div class="px-6 py-5 space-y-6 max-h-[70vh] overflow-y-auto">
          <div>
            <div class="flex items-center gap-2 mb-3">
              <Info class="w-4 h-4" />
              <h3 class="font-semibold">Subject Information</h3>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <label class="text-sm">Subject Code</label>
                <input disabled v-model="view.subject_code"
                  class="w-full rounded-lg border px-3 py-2.5 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700 focus:ring-2 focus:ring-blue-500" />
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-sm">Subject Name</label>
                <input disabled v-model="view.subject_name"
                  class="w-full rounded-lg border px-3 py-2.5 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700 focus:ring-2 focus:ring-blue-500" />
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-sm">Subject Credit</label>
                <select disabled v-model="view.credit"
                  class="w-full rounded-lg border px-3 py-2.5 pr-10 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700 focus:ring-2 focus:ring-blue-500">
                  <option value="" disabled>Select Credit</option>
                  <option v-for="c in creditOptions" :key="c" :value="c">{{ c }}</option>
                </select>
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-sm">Department</label>
                <div class="w-full rounded-lg border px-3 py-2.5 bg-gray-50 text-gray-700 flex items-center justify-between">
                  <span class="truncate">{{ deptLabel(view.sub_department_id) || 'Enter Department' }}</span>
                  <ChevronDown class="w-4 h-4 text-gray-500" />
                </div>
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-sm">Total Hour</label>
                <select disabled v-model="view.total_hours"
                  class="w-full rounded-lg border px-3 py-2.5 pr-10 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700 focus:ring-2 focus:ring-blue-500">
                  <option value="" disabled>Select Duration</option>
                  <option v-for="h in hourOptions" :key="'t-'+h" :value="h">{{ h }}</option>
                </select>
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-sm">Practice Hour</label>
                <select disabled v-model="view.practice_hours"
                  class="w-full rounded-lg border px-3 py-2.5 pr-10 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700 focus:ring-2 focus:ring-blue-500">
                  <option value="" disabled>Enter Duration</option>
                  <option v-for="h in hourOptions" :key="'p-'+h" :value="h">{{ h }}</option>
                </select>
              </div>

              <div class="md:col-span-2 flex flex-col gap-1">
                <label class="text-sm">Description</label>
                <textarea disabled v-model="view.description" rows="3"
                  class="w-full rounded-lg border px-3 py-2.5 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-700 focus:ring-2 focus:ring-blue-500 resize-y"></textarea>
              </div>
            </div>
          </div>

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
        <div class="px-6 py-4 border-t flex items-center justify-end bg-gray-50">
          <button class="rounded-md bg-red-500 hover:bg-red-600 text-white px-4 py-2.5" @click="close">Close</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { X, Info, ChevronDown } from 'lucide-vue-next'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  subject: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:modelValue', 'close'])

function deepClone (v) {
  try { return JSON.parse(JSON.stringify(v ?? {})) }
  catch { return { ...(v || {}) } }
}

const view = ref(deepClone(props.subject))
watch(() => props.subject, (v) => { view.value = deepClone(v) }, { immediate: true })
watch(() => props.modelValue, (open) => { if (!open) view.value = deepClone(props.subject) })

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
const deptMap = computed(() => new Map(departments.map(d => [String(d.id), d])))
const deptLabel = id => deptMap.value.get(String(id))?.name || '-'

function close () {
  emit('update:modelValue', false)
  emit('close')
}

const gradebooks = ref([
  { name: 'Attendance', percent: '10%' },
  { name: 'Midterm',    percent: '40%' },
  { name: 'Final',      percent: '50%' }
])
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .15s ease }
.fade-enter-from, .fade-leave-to { opacity: 0 }
</style>
