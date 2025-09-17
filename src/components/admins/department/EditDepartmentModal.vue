<!-- EditDepartmentModal.vue -->
<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 z-[9999] flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="onClose" />
      <div class="relative bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden" role="dialog" aria-modal="true">
        <div class="px-6 py-4 border-b">
          <h3 class="text-xl font-semibold text-gray-900">Edit Department</h3>
        </div>

        <div class="px-6 py-5 max-h-[75vh] overflow-y-auto">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div class="text-xs text-gray-500">Department ID</div>
              <div class="text-sm font-medium text-gray-900">#{{ form.id }}</div>
            </div>

            <div>
              <label class="text-xs text-gray-500">Name <span class="text-red-500">*</span></label>
              <input v-model.trim="form.name" :class="['w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500', errors.name && 'border-red-400']" />
              <p class="text-xs mt-1 h-4" :class="errors.name ? 'text-red-600' : 'opacity-0'">{{ errors.name || 'placeholder' }}</p>
            </div>

            <div>
              <label class="text-xs text-gray-500">Head of Department</label>
              <select v-model="form.hodUserId" class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option :value="''">Not Assigned</option>
                <option v-for="h in hodOptions" :key="h.value" :value="h.value">{{ h.label }}</option>
              </select>
              <p class="text-xs text-gray-500 mt-1">Sends <code>user_id</code> to assign endpoint if changed.</p>
            </div>

            <div class="md:col-span-2">
              <label class="text-xs text-gray-500">Description</label>
              <textarea v-model="form.description" rows="4" class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        </div>

        <div class="px-6 py-4 border-t bg-gray-50 flex items-center justify-end gap-2">
          <button class="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100" @click="onClose" :disabled="saving">Cancel</button>
          <button class="px-4 py-2.5 rounded-lg bg-[#235AA6] text-white hover:bg-[#1f4c93] disabled:opacity-60" @click="onSave" :disabled="saving">
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { reactive, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import axios from 'axios'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  department : { type: Object, default: null }, // { id, name, description, head_of_department? }
})
const emit = defineEmits(['update:modelValue','saved'])

/* Base URL helpers */
const DEFAULT_BASE = '/api'
function resolveBase(val, fb = DEFAULT_BASE) {
  if (!val) return fb
  const s = String(val).trim()
  return (s.startsWith('{{') && s.endsWith('}}')) ? fb : s.replace(/\/+$/,'')
}
function joinUrl(base, path) {
  const b = resolveBase(base)
  const p = path.startsWith('/') ? path.slice(1) : path
  return `/${[b.replace(/^\//,''), p].filter(Boolean).join('/')}`.replace(/\/{2,}/g,'/')
}
const API_BASE = resolveBase(import.meta.env.VITE_API_BASE ?? '{{base_url}}', DEFAULT_BASE)

/* State */
const saving = ref(false)
const errors = reactive({ name: '' })
const form = reactive({ id:'', name:'', description:'', hodUserId:'' })
let originalHodUserId = ''

/* HOD list */
const hodOptions = ref([])
async function fetchHods(){
  try{
    const { data } = await axios.get(joinUrl(API_BASE, '/users/get_all_head'))
    const users = Array.isArray(data?.users) ? data.users : []
    hodOptions.value = users.map(u => ({ value: String(u.id), label: u.name || `User ${u.id}` }))
  }catch{ hodOptions.value = [] }
}

function hydrate(){
  const d = props.department || {}
  form.id          = d.id ?? ''
  form.name        = d.name ?? d.department_name ?? ''
  form.description = d.description ?? ''
  originalHodUserId =
    d?.head_of_department?.id ? String(d.head_of_department.id)
    : (d?.department_head_id != null ? String(d.department_head_id) : '')
  form.hodUserId = originalHodUserId
}

function onClose(){ if(!saving.value) emit('update:modelValue', false) }

async function onSave(){
  errors.name = form.name ? '' : 'Name is required'
  if (errors.name) return

  saving.value = true
  const warnings = []
  try{
    await axios.put(joinUrl(API_BASE, `/managements/update_department/${form.id}`), {
      department_name: form.name,
      description    : form.description || ''
    })
    const newHod = String(form.hodUserId || '')
    if (newHod && newHod !== originalHodUserId){
      try{
        await axios.post(joinUrl(API_BASE, `/managements/assign_head/${form.id}`), { user_id: Number(newHod) })
      }catch(e){ warnings.push(e?.response?.data?.message || e?.message || 'Failed to assign HOD') }
    }
    if (warnings.length) alert(`Updated with warnings:\n- ${warnings.join('\n- ')}`)
    emit('saved'); emit('update:modelValue', false)
  }catch(e){
    alert(`Update failed: ${e?.response?.data?.message || e?.message || 'Unknown error'}`)
  }finally{ saving.value = false }
}

async function boot(){ hydrate(); await fetchHods() }
watch(() => props.modelValue, (open) => { if (open) boot() })
watch(() => props.department?.id, () => { if (props.modelValue) boot() })

function onKey(e){ if (e.key === 'Escape') onClose() }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .2s }
.fade-enter-from, .fade-leave-to { opacity: 0 }
</style>
