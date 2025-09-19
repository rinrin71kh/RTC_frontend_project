<!-- EditDepartmentModal.vue -->
<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 z-[9999] flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="onClose" />
      <div class="relative bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden" role="dialog" aria-modal="true">
        <!-- Header -->
        <div class="px-6 py-4 border-b">
          <h3 class="text-xl font-semibold text-gray-900">Edit Department</h3>
        </div>

        <!-- Body -->
        <div class="px-6 py-5 max-h-[75vh] overflow-y-auto">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div class="text-xs text-gray-500">Department ID</div>
              <div class="text-sm font-medium text-gray-900">#{{ form.id }}</div>
            </div>

            <div>
              <label class="text-xs text-gray-500">
                Name <span class="text-red-500">*</span>
              </label>
              <input
                v-model.trim="form.name"
                :class="[
                  'w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500',
                  errors.name && 'border-red-400'
                ]"
                placeholder="Department name"
              />
              <p class="text-xs mt-1 h-4" :class="errors.name ? 'text-red-600' : 'opacity-0'">
                {{ errors.name || 'placeholder' }}
              </p>
            </div>

            <div>
              <label class="text-xs text-gray-500">Head of Department</label>
              <select
                v-model="form.hodUserId"
                class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option :value="''">Not Assigned</option>
                <option v-for="h in hodOptions" :key="h.value" :value="h.value">
                  {{ h.label }}
                </option>
              </select>
              <p class="text-xs text-gray-500 mt-1">
                Sends <code>{ user_id }</code> to <code>/managements/assign_head/:id</code> if changed.
              </p>
              <p v-if="unassignWarning" class="text-xs text-amber-600 mt-1">
                Unassign isn’t supported by the API; clearing the HOD won’t change the current assignment.
              </p>
            </div>

            <div class="md:col-span-2">
              <label class="text-xs text-gray-500">Description</label>
              <textarea
                v-model="form.description"
                rows="4"
                class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Short description"
              />
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t bg-gray-50 flex items-center justify-end gap-2">
          <button class="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                  @click="onClose" :disabled="saving">
            Cancel
          </button>
          <button class="px-4 py-2.5 rounded-lg bg-[#235AA6] text-white hover:bg-[#1f4c93] disabled:opacity-60"
                  @click="onSave" :disabled="saving">
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { reactive, ref, watch, onMounted, onBeforeUnmount, computed } from 'vue'
import axios from 'axios'

/* Props / Emits */
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  department : { type: Object, default: null }, // { id, department_name|name, description, department_head_id|head_of_department }
})
const emit = defineEmits(['update:modelValue','saved'])

/* -------- Base URL helpers (no localhost here) -------- */
const DEFAULT_BASE = (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '')

function resolveBase(val, fb = DEFAULT_BASE) {
  if (!val) return fb
  const s = String(val).trim()
  return (s.startsWith('{{') && s.endsWith('}}')) ? fb : s.replace(/\/+$/, '')
}

/** Safe join that works for absolute (https://…) and relative (/api) bases */
function joinUrl(base, path) {
  const b = resolveBase(base)
  const p = String(path || '')

  // Absolute base -> use URL to avoid `/https:/…`
  if (/^https?:\/\//i.test(b)) {
    const root = b.endsWith('/') ? b : b + '/'
    const rel  = p.replace(/^\//, '')
    return new URL(rel, root).toString()
  }
  // Relative base (e.g., /api) -> simple concat
  const sep = b.endsWith('/') ? '' : '/'
  return `${b}${sep}${p.replace(/^\//, '')}`
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '')

/* -------- State -------- */
const saving = ref(false)
const errors = reactive({ name: '' })
const form = reactive({ id:'', name:'', description:'', hodUserId:'' })

/* Track originals so we can detect changes */
const original = reactive({ name:'', description:'', hodUserId:'' })

/* Derived flags */
const changedCore = computed(() =>
  (form.name || '') !== (original.name || '') ||
  (form.description || '') !== (original.description || '')
)
const changedHod  = computed(() =>
  String(form.hodUserId || '') !== String(original.hodUserId || '')
)
/* If user tries to clear HOD but API has no unassign endpoint, warn them */
const unassignWarning = computed(() =>
  changedHod.value && !form.hodUserId && !!original.hodUserId
)

/* HOD options */
const hodOptions = ref([])
async function fetchHods(){
  try{
    const { data } = await axios.get(joinUrl(API_BASE, '/users/get_all_head'))
    const list = Array.isArray(data?.users) ? data.users : []
    hodOptions.value = list.map(u => ({ value: String(u.id), label: u.name || `User ${u.id}` }))
  }catch{
    hodOptions.value = []
  }
}

/* Hydrate form from prop */
function hydrate(){
  const d = props.department || {}
  const headId =
    d?.head_of_department?.id ? String(d.head_of_department.id)
    : (d?.department_head_id != null ? String(d.department_head_id) : '')

  form.id          = d.id ?? ''
  form.name        = d.name ?? d.department_name ?? ''
  form.description = d.description ?? ''
  form.hodUserId   = headId

  original.name        = form.name
  original.description = form.description
  original.hodUserId   = form.hodUserId

  errors.name = ''
}

function onClose(){ if(!saving.value) emit('update:modelValue', false) }

/* Save pipeline
   - Only PUT update_department if name/description changed
   - Only POST assign_head if HOD changed & form.hodUserId is truthy
   - If user cleared HOD, we skip (no unassign endpoint)
*/
async function onSave(){
  errors.name = form.name ? '' : 'Name is required'
  if (errors.name) return

  if (!changedCore.value && !changedHod.value) {
    emit('update:modelValue', false)
    return
  }

  saving.value = true
  const warnings = []

  try {
    // 1) Core update (only if changed)
    if (changedCore.value) {
      try {
        await axios.put(joinUrl(API_BASE, `/managements/update_department/${form.id}`), {
          department_name: form.name,
          description    : form.description || '',
        })
      } catch (e) {
        const msg = e?.response?.data?.message || e?.message || 'Update failed'
        const fieldErr =
          e?.response?.data?.errors?.department_name?.[0] ||
          (msg && /name/i.test(msg) ? msg : '')

        if (fieldErr) errors.name = fieldErr
        else alert(msg)

        saving.value = false
        return
      }
    }

    // 2) Assign HOD (only if changed) — unassign not supported
    if (changedHod.value && form.hodUserId) {
      try {
        await axios.post(joinUrl(API_BASE, `/managements/assign_head/${form.id}`), {
          user_id: Number(form.hodUserId)
        })
      } catch (e) {
        warnings.push(e?.response?.data?.message || e?.message || 'Failed to assign HOD')
      }
    }

    if (warnings.length) {
      alert(`Updated with warnings:\n- ${warnings.join('\n- ')}`)
    }

    emit('saved')
    emit('update:modelValue', false)
  } finally {
    saving.value = false
  }
}

/* Boot & watchers */
async function boot(){ hydrate(); await fetchHods() }
watch(() => props.modelValue, (open) => { if (open) boot() })
watch(() => props.department?.id, () => { if (props.modelValue) boot() })

/* ESC to close */
function onKey(e){ if (e.key === 'Escape') onClose() }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>


<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .2s }
.fade-enter-from, .fade-leave-to { opacity: 0 }
</style>
