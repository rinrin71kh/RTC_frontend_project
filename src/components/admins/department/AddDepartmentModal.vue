<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/50" @click="onClose" />

      <!-- Dialog -->
      <div class="relative bg-white w-full max-w-3xl rounded-2xl shadow-xl overflow-hidden" role="dialog" aria-modal="true">
        <!-- Header -->
        <div class="px-6 py-4 border-b flex items-center justify-between">
          <h3 class="text-xl font-semibold text-gray-900">Add Department</h3>
          <button class="p-2 rounded-full hover:bg-gray-100" @click="onClose" :disabled="saving" aria-label="Close">✕</button>
        </div>

        <!-- Body -->
        <div class="px-6 py-5 space-y-6">
          <!-- Department Information -->
          <div>
            <div class="flex items-center gap-2 mb-4">
              <span class="w-2 h-2 rounded-full bg-gray-900" />
              <h4 class="font-semibold text-gray-900">Department Information</h4>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Department Code</label>
                <input
                  v-model="form.code"
                  type="text"
                  placeholder="Enter Department Code"
                  class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Department Name <span class="text-red-500">*</span>
                </label>
                <input
                  v-model.trim="form.department_name"
                  type="text"
                  placeholder="Enter Department Name"
                  class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  :class="errors.department_name && 'border-red-400'"
                />
                <p v-if="errors.department_name" class="text-xs text-red-600 mt-1">{{ errors.department_name }}</p>
              </div>

              <!-- Head of Department (dropdown) -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Head of Department</label>
                <select
                  v-model="hodKey"
                  class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Not Assigned</option>
                  <option v-for="h in hodOptions" :key="h.value" :value="h.value">
                    {{ h.label }}
                  </option>
                </select>
                <p class="text-xs text-gray-500 mt-1">Optional. Uses HOD’s ID / ID card key.</p>
              </div>

              <!-- Program dropdown -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Program</label>
                <div class="flex gap-2">
                  <select
                    v-model="programToAddId"
                    class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
                    :disabled="programLoading"
                  >
                    <option value="">Select Program</option>
                    <option v-for="p in programOptions" :key="p.id" :value="String(p.id)">
                      {{ p.name || p.program_name || p.code }}
                    </option>
                  </select>
                  <button
                    type="button"
                    class="px-3 rounded-lg border hover:bg-gray-50"
                    :disabled="programLoading"
                    @click="fetchPrograms"
                    title="Refresh programs"
                  >⟳</button>
                </div>
                <p v-if="programError" class="text-xs text-red-600 mt-1">Failed to load programs: {{ programError }}</p>
              </div>

              <div class="md:col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  v-model="form.description"
                  rows="3"
                  placeholder="Short description"
                  class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <!-- Selected Program chip (UI hint) -->
            <div v-if="selectedProgramLabel" class="mt-3">
              <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-sm">
                {{ selectedProgramLabel }}
                <button class="hover:text-red-600" @click="programToAddId = ''" aria-label="Remove program">✕</button>
              </span>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t bg-gray-50 flex items-center justify-end gap-3">
          <button class="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100" @click="onClose" :disabled="saving">Cancel</button>
          <button class="px-4 py-2.5 rounded-lg bg-[#235AA6] text-white hover:bg-[#1f4c93] disabled:opacity-60" @click="save" :disabled="saving">
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import DepartmentCRUD from '@/stores/apis/DepartmentCRUD'
import ProgramCRUD    from '@/stores/apis/ProgramCRUD'
import HODCRUD        from '@/stores/apis/HeadOfDepartmentCRUD'

/* Props / Emits */
const props = defineProps({ modelValue: { type: Boolean, default: false } })
const emit = defineEmits(['update:modelValue', 'saved'])

/* State */
const saving = ref(false)
const errors = reactive({ department_name: '' })

/* -------- Programs -------- */
const programOptions = ref([])
const programLoading = ref(false)
const programError = ref('')
const programToAddId = ref('')

async function fetchPrograms() {
  programLoading.value = true
  programError.value = ''
  try {
    const res = await ProgramCRUD.listAll()
    const list = (res?.success && Array.isArray(res.data)) ? res.data : []
    programOptions.value = list.map(p => ({ ...p, name: p.name || p.program_name || p.code || `Program ${p.id}` }))
  } catch (e) {
    programError.value = e?.message || 'Unknown error'
    programOptions.value = []
  } finally {
    programLoading.value = false
  }
}
watch(() => props.modelValue, (open) => { if (open) fetchPrograms() })

const selectedProgramLabel = computed(() => {
  if (!programToAddId.value) return ''
  const p = programOptions.value.find(x => String(x.id) === String(programToAddId.value))
  return p ? (p.name || p.code) : ''
})

/* -------- HOD options -------- */
const hodOptions = ref([])  // [{value, label}]
const hodKey = ref('')

async function fetchHods() {
  try {
    const res = await HODCRUD.getAllHODs()
    const rows = (res?.success && Array.isArray(res.data)) ? res.data : []
    hodOptions.value = rows.map(h => {
      const value = String(h.id ?? h.id_card ?? '')
      const label = h.latin_name?.trim() || h.full_name?.trim() || h.khmer_name?.trim() || value
      return { value, label }
    }).filter(x => x.value)
  } catch {
    hodOptions.value = []
  }
}
watch(() => props.modelValue, (open) => { if (open) fetchHods() })

/* -------- Form (json-server shape) -------- */
const form = reactive({
  code: '',
  department_name: '',
  description: '',
})

function resetForm() {
  form.code = ''
  form.department_name = ''
  form.description = ''
  programToAddId.value = ''
  errors.department_name = ''
  hodKey.value = ''
}
watch(() => props.modelValue, (open) => { if (!open) resetForm() })

function onClose() { if (!saving.value) emit('update:modelValue', false) }

/* Esc to close */
function onKey(e){ if (e.key === 'Escape') onClose() }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

/* ---- Save ---- */
async function save() {
  errors.department_name = form.department_name ? '' : 'Department name is required'
  if (errors.department_name) return

  const payload = {
    code: form.code || undefined,
    name: form.department_name,
    description: form.description || '',
    headId: hodKey.value || null,
    programId: programToAddId.value ? String(programToAddId.value) : null,
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  saving.value = true
  try {
    const { success, message } = await DepartmentCRUD.create(payload)
    if (!success) throw new Error(message || 'Create failed')
    emit('saved')
    emit('update:modelValue', false)
  } catch (e) {
    alert(`Create failed: ${e?.message || 'Unknown error'}`)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
