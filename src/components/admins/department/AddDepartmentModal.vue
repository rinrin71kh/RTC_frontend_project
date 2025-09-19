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
              <!-- <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Department Code</label>
                <input
                  v-model="form.code"
                  type="text"
                  placeholder="Enter Department Code"
                  class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div> -->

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
                  v-model="hodUserId"
                  class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Not Assigned</option>
                  <option v-for="h in hodOptions" :key="h.value" :value="h.value">
                    {{ h.label }}
                  </option>
                </select>
                <!-- <p class="text-xs text-gray-500 mt-1">Optional. Sends <code>user_id</code> to the assign endpoint.</p> -->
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
          </div>

          <!-- Sub-departments (section card) -->
          <div class="border rounded-xl">
            <div class="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
              <div class="flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-gray-900"></span>
                <h4 class="font-semibold text-gray-900">Sub-departments</h4>
              </div>
              <button type="button" class="px-3 py-1.5 rounded-lg border hover:bg-gray-100" @click="addSubDep">+ Add sub-department</button>
            </div>

            <div class="p-4 space-y-3">
              <div v-if="!subDeps.length" class="text-sm text-gray-500">No sub-departments. Add one if needed.</div>

              <div v-for="(sd, i) in subDeps" :key="i" class="rounded-lg border p-3">
                <div class="flex items-start gap-3">
                  <div class="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        Name <span class="text-red-500" v-if="sd._errName">*</span>
                      </label>
                      <input
                        v-model.trim="sd.name"
                        type="text"
                        placeholder="e.g., Web Development"
                        class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        :class="sd._errName ? 'border-red-400' : 'border-gray-300'"
                      />
                      <p v-if="sd._errName" class="text-xs text-red-600 mt-1">Name is required.</p>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <input
                        v-model="sd.description"
                        type="text"
                        placeholder="Short description"
                        class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    class="self-start p-2 rounded-lg border hover:bg-gray-50"
                    @click="removeSubDep(i)"
                    aria-label="Remove"
                    :disabled="saving"
                  >✕</button>
                </div>
              </div>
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
import { ref, reactive, watch, onMounted, onBeforeUnmount } from 'vue'
import axios from 'axios'

/* Props / Emits */
const props = defineProps({ modelValue: { type: Boolean, default: false } })
const emit = defineEmits(['update:modelValue', 'saved'])

/* ---------------- Base URLs helpers ---------------- */
const DEFAULT_BASE = (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '')

function resolveBase(val, fallback = DEFAULT_BASE) {
  if (!val) return fallback
  const s = String(val).trim()
  if (s.startsWith('{{') && s.endsWith('}}')) return fallback
  return s.replace(/\/+$/,'')
}

/** Safe join that preserves https:// and never prefixes your site origin. */
function joinUrl(base, path) {
  const b = resolveBase(base)
  const p = String(path || '')

  // Absolute base (https://…)
  if (/^https?:\/\//i.test(b)) {
    const root = b.endsWith('/') ? b : b + '/'
    const rel  = p.replace(/^\//, '')
    return new URL(rel, root).toString()
  }
  // Relative base (/api)
  const sep = b.endsWith('/') ? '' : '/'
  return `${b}${sep}${p.replace(/^\//, '')}`
}

const API_BASE  = (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '')
const API_BASE2 = (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '') // add dept + create subdept

/* ---------------- State ---------------- */
const saving = ref(false)
const errors = reactive({ department_name: '' })

/* -------- HOD options from /users/get_all_head (value is user_id) -------- */
const hodOptions = ref([])  // [{ value, label }]
const hodUserId  = ref('')

async function fetchHods() {
  try {
    const url = joinUrl(API_BASE, '/users/get_all_head')
    const { data } = await axios.get(url)
    const list = Array.isArray(data?.users) ? data.users : []
    hodOptions.value = list.map(u => ({
      value: String(u.id),
      label: u.name || `User ${u.id}`,
    }))
  } catch (e) {
    console.error('[AddDepartmentModal] fetchHods error:', e)
    hodOptions.value = []
  }
}
watch(() => props.modelValue, (open) => { if (open) fetchHods() })

/* -------- Form -------- */
const form = reactive({
  code: '',
  department_name: '',
  description: '',
})

/* -------- Sub-departments -------- */
const subDeps = ref([]) // [{ name:'', description:'', _errName:false }]
function addSubDep() { subDeps.value.push({ name: '', description: '', _errName: false }) }
function removeSubDep(i) { subDeps.value.splice(i, 1) }

/* -------- Utilities -------- */
function resetForm() {
  form.code = ''
  form.department_name = ''
  form.description = ''
  errors.department_name = ''
  hodUserId.value = ''
  subDeps.value = []
}
function onClose() { if (!saving.value) emit('update:modelValue', false) }

/* Esc to close */
function onKey(e){ if (e.key === 'Escape') onClose() }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

/* ---- Save pipeline ----
   1) POST API_BASE2  /managements/add_new_department
      { department_name, description }
   2) POST API_BASE   /managements/assign_head/:deptId   (if hodUserId provided) { user_id }
   3) POST API_BASE2  /managements/create_sub_department (for each sd) { name, department_id, description }
*/
async function save() {
  // Validate
  errors.department_name = form.department_name ? '' : 'Department name is required'
  let subErr = false
  subDeps.value.forEach(sd => { sd._errName = !sd.name?.trim(); subErr ||= sd._errName })
  if (errors.department_name || subErr) return

  saving.value = true
  let createdDeptId = null
  const warnings = []

  try {
    // 1) Create department
    const createUrl = joinUrl(API_BASE2, '/managements/add_new_department')
    const createPayload = {
      department_name: form.department_name,
      description: form.description || '',
    }
    const { data: createRes } = await axios.post(createUrl, createPayload)
    createdDeptId = createRes?.Department?.id ?? createRes?.department?.id ?? createRes?.id
    if (!createdDeptId) throw new Error('Create department: missing ID in response')

    // 2) Assign head (optional)
    if (hodUserId.value) {
      const assignUrl = joinUrl(API_BASE, `/managements/assign_head/${createdDeptId}`)
      try {
        await axios.post(assignUrl, { user_id: Number(hodUserId.value) })
      } catch (e) {
        warnings.push(`Assign head: ${e?.response?.data?.message || e?.message || 'failed'}`)
      }
    }

    // 3) Create sub-departments (optional)
    const validSubs = subDeps.value.filter(sd => sd.name && sd.name.trim())
    if (validSubs.length) {
      const subUrl = joinUrl(API_BASE2, '/managements/create_sub_department')
      const reqs = validSubs.map(sd =>
        axios.post(subUrl, {
          name: sd.name.trim(),
          department_id: createdDeptId,
          description: sd.description || '',
        }).catch(e => ({ _err: e }))
      )
      const results = await Promise.all(reqs)
      results.forEach((r, idx) => {
        if (r && r._err) {
          const sd = validSubs[idx]
          warnings.push(`Sub "${sd.name}": ${r._err?.response?.data?.message || r._err?.message || 'failed'}`)
        }
      })
    }

    // Done
    if (warnings.length) {
      alert(`Saved with warnings:\n- ${warnings.join('\n- ')}`)
    }
    emit('saved')
    emit('update:modelValue', false)
  } catch (e) {
    alert(`Create failed: ${e?.response?.data?.message || e?.message || 'Unknown error'}`)
  } finally {
    saving.value = false
  }
}
</script>


<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
