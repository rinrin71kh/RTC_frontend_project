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
          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <!-- Row 1 -->
            <div class="space-y-1">
              <div class="text-xs text-gray-500">Department ID</div>
              <div class="text-sm font-medium text-gray-900">#{{ form.id }}</div>
              <span class="block h-4"></span>
            </div>
            <div class="space-y-1">
              <label class="text-xs text-gray-500">Code</label>
              <input v-model.trim="form.code" class="h-11 w-full rounded-lg border px-3 outline-none focus:ring-2 focus:ring-blue-500" />
              <span class="block h-4"></span>
            </div>

            <!-- Row 2 -->
            <div class="space-y-1">
              <label class="text-xs text-gray-500">Name</label>
              <input
                v-model.trim="form.name"
                :class="[
                  'h-11 w-full rounded-lg border px-3 outline-none focus:ring-2 focus:ring-blue-500',
                  errors.name && 'border-red-400'
                ]"
              />
              <p class="text-xs mt-1 h-4" :class="errors.name ? 'text-red-600' : 'opacity-0'">
                {{ errors.name || 'placeholder' }}
              </p>
            </div>
            <div class="space-y-1">
              <label class="text-xs text-gray-500">Head of Department</label>
              <select v-model="form.headId" class="h-11 w-full rounded-lg border px-3 outline-none focus:ring-2 focus:ring-blue-500">
                <option :value="''">Not Assigned</option>
                <option v-for="h in hodOptions" :key="h.value" :value="h.value">{{ h.label }}</option>
              </select>
              <span class="block h-4"></span>
            </div>

            <!-- Row 3 -->
            <div class="space-y-1">
              <label class="text-xs text-gray-500">Program</label>
              <div class="flex gap-2">
                <select
                  v-model="form.programId"
                  class="h-11 w-full rounded-lg border px-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
                  :disabled="programLoading"
                >
                  <option v-for="p in programOptions" :key="p.value" :value="p.value">{{ p.label }}</option>
                </select>
                <button
                  type="button"
                  class="h-11 shrink-0 px-3 rounded-lg border hover:bg-gray-50"
                  :disabled="programLoading"
                  @click="fetchPrograms"
                  title="Refresh programs"
                >⟳</button>
              </div>
              <span class="block h-4"></span>
            </div>

            <div class="space-y-1">
              <label class="text-xs text-gray-500">Status</label>
              <label class="h-11 inline-flex items-center gap-2 text-sm">
                <input type="checkbox" v-model="form.active" class="rounded border-gray-300" />
                Active
              </label>
              <span class="block h-4"></span>
            </div>

            <!-- Description (full width) -->
            <div class="md:col-span-2 space-y-1">
              <label class="text-xs text-gray-500">Description</label>
              <textarea v-model="form.description" rows="5" class="w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <!-- Sub-Departments trigger slot (optional) -->
          <slot name="subdeps"></slot>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t bg-gray-50 flex items-center justify-end gap-2">
          <button class="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100" @click="onClose" :disabled="saving">
            Cancel
          </button>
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
import DepartmentCRUD from '@/stores/apis/DepartmentCRUD'
import ProgramCRUD from '@/stores/apis/ProgramCRUD'
import HODCRUD from '@/stores/apis/HeadOfDepartmentCRUD'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  department : { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue','saved'])

const saving = ref(false)
const errors = reactive({ name: '' })

const form = reactive({
  id: '',
  code: '',
  name: '',
  description: '',
  programId: '',
  headId: '',
  active: true,
})

const programOptions = ref([])
const programLoading = ref(false)
const hodOptions = ref([])

function hydrate() {
  const d = props.department || {}
  form.id          = d.id ?? ''
  form.code        = d.code ?? ''
  form.name        = d.name ?? ''
  form.description = d.description ?? ''
  form.programId   = d.programId ? String(d.programId) : ''
  form.headId      = d.headId ? String(d.headId) : ''
  form.active      = !!d.active
}

async function fetchPrograms() {
  programLoading.value = true
  try {
    const res = await ProgramCRUD.listAll()
    const arr = (res?.success && Array.isArray(res.data)) ? res.data : []
    programOptions.value = arr.map(p => ({ value: String(p.id), label: p.name || p.program_name || p.code || `Program ${p.id}` }))
  } finally { programLoading.value = false }
}

async function fetchHods() {
  const res = await HODCRUD.getAllHODs().catch(() => null)
  const rows = (res?.success && Array.isArray(res.data)) ? res.data : []
  hodOptions.value = rows.map(h => {
    const value = String(h.id ?? h.id_card ?? '')
    const label = h.latin_name?.trim() || h.full_name?.trim() || h.khmer_name?.trim() || value
    return { value, label }
  }).filter(x => x.value)
}

function onClose(){ if(!saving.value) emit('update:modelValue', false) }

async function onSave() {
  errors.name = form.name ? '' : 'Name is required'
  if (errors.name) return

  const payload = {
    code: form.code || undefined,
    name: form.name,
    description: form.description || '',
    headId: form.headId || null,
    programId: form.programId || null,
    active: !!form.active,
    updated_at: new Date().toISOString(),
  }

  saving.value = true
  try {
    const { success, message } =
      (DepartmentCRUD.update ? await DepartmentCRUD.update(form.id, payload)
                             : await DepartmentCRUD.edit(form.id, payload))
    if (!success) throw new Error(message || 'Update failed')
    emit('saved')
    emit('update:modelValue', false)
  } catch (e) {
    alert(`Update failed: ${e?.message || 'Unknown error'}`)
  } finally { saving.value = false }
}

async function boot() {
  hydrate()
  await Promise.all([fetchPrograms(), fetchHods()])
}

watch(() => props.modelValue, (open) => { if (open) boot() })
watch(() => props.department?.id, () => { if (props.modelValue) boot() })

function onKey(e){ if (e.key === 'Escape') onClose() }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
