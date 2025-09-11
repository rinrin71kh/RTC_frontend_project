<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 z-[9999] flex items-center justify-center">
      <!-- Backdrop: clicking closes ONLY this parent modal -->
      <div class="absolute inset-0 bg-black/50" @click="editMode ? null : onClose" />

      <!-- Panel -->
      <div class="relative bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden" role="dialog" aria-modal="true">
        <!-- Header -->
        <div class="px-6 py-4 border-b">
          <h3 class="text-xl font-semibold text-gray-900">Department Details</h3>
        </div>

        <!-- Body -->
        <div class="px-6 py-5 space-y-6 max-h-[75vh] overflow-y-auto">
          <section>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-4">
                <div>
                  <div class="text-xs text-gray-500">Department ID</div>
                  <div class="text-sm font-medium text-gray-900">#{{ department?.id }}</div>
                </div>

                <div>
                  <div class="text-xs text-gray-500">Name</div>
                  <div v-if="!editMode" class="text-sm font-semibold text-gray-900">
                    {{ department?.name }}
                  </div>
                  <input v-else v-model="form.name" type="text" class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div>
                  <div class="text-xs text-gray-500">Program</div>
                  <div v-if="!editMode" class="text-sm font-medium text-gray-900">{{ programLabel }}</div>
                  <select v-else v-model="form.programId" class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option :value="null">N/A</option>
                    <option v-for="p in programs" :key="p.id" :value="String(p.id)">
                      {{ p.name || p.program_name || p.code || `Program ${p.id}` }}
                    </option>
                  </select>
                </div>

                <div>
                  <div class="text-xs text-gray-500">Status</div>
                  <span v-if="!editMode" :class="(department?.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700') + ' inline-flex px-2 py-1 text-xs font-semibold rounded-full'">
                    {{ department?.active ? 'Active' : 'Inactive' }}
                  </span>
                  <label v-else class="inline-flex items-center gap-2 text-sm">
                    <input type="checkbox" v-model="form.active" class="rounded border-gray-300" />
                    Active
                  </label>
                </div>
              </div>

              <div class="space-y-4">
                <div>
                  <div class="text-xs text-gray-500">Code</div>
                  <div v-if="!editMode" class="text-sm font-medium text-gray-900">{{ department?.code || '—' }}</div>
                  <input v-else v-model="form.code" type="text" class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div>
                  <div class="text-xs text-gray-500">Head of Department</div>
                  <div v-if="!editMode" class="text-sm font-medium text-gray-900">{{ hodResolved }}</div>
                  <select v-else v-model="form.headId" class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option :value="null">Not Assigned</option>
                    <option v-for="h in hods" :key="String(h.id ?? h.id_card ?? h.code ?? Math.random())" :value="String(h.id ?? h.id_card)">
                      {{ h.latin_name?.trim() || h.full_name?.trim() || h.khmer_name?.trim() || (h.id ?? h.id_card) }}
                    </option>
                  </select>
                </div>
              </div>

              <div class="md:col-span-2">
                <div class="text-xs text-gray-500">Description</div>
                <div v-if="!editMode" class="text-sm text-gray-800">{{ department?.description || '—' }}</div>
                <textarea v-else v-model="form.description" rows="4" class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </section>

          <!-- Sub-Departments -->
          <section>
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-gray-900" />
                <h4 class="font-semibold text-gray-900">Sub-Departments</h4>
              </div>
            </div>

            <div class="mb-3 flex items-center gap-2">
              <button class="px-3 py-2 rounded-lg border hover:bg-gray-50" @click="refreshSubDepts" title="Refresh">⟳</button>
              <button class="px-3 py-2 rounded-lg bg-[#235AA6] text-white hover:bg-[#1f4c93]" @click="openCreateSubDept">
                + New
              </button>
            </div>

            <div class="bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
              <table class="w-full">
                <thead class="bg-gray-100">
                  <tr>
                    <th class="px-4 py-2 text-left text-sm text-gray-600">ID</th>
                    <th class="px-4 py-2 text-left text-sm text-gray-600">Code</th>
                    <th class="px-4 py-2 text-left text-sm text-gray-600">Name</th>
                    <th class="px-4 py-2 text-left text-sm text-gray-600">Active</th>
                    <th class="px-4 py-2 text-left text-sm text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y">
                  <tr v-for="row in subDepts" :key="row.__key">
                    <td class="px-4 py-2 text-sm">#{{ row.id ?? '—' }}</td>
                    <td class="px-4 py-2 text-sm">{{ row.code || '—' }}</td>
                    <td class="px-4 py-2 text-sm">{{ row.name }}</td>
                    <td class="px-4 py-2 text-sm">
                      <span :class="(row.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700') + ' inline-flex px-2 py-1 text-xs font-semibold rounded-full'">
                        {{ row.active ? 'Active' : 'Inactive' }}
                      </span>
                    </td>
                    <td class="px-4 py-2 text-sm">
                      <div class="flex items-center gap-2">
                        <button class="px-2 py-1 rounded border hover:bg-gray-50" @click="openViewSubDept(row)">View</button>
                        <button class="px-2 py-1 rounded bg-blue-100 text-blue-700 hover:bg-blue-200" @click="openEditSubDept(row)">Edit</button>
                        <button class="px-2 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200" @click="askDelete(row)">Delete</button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="!subDepts.length">
                    <td colspan="5" class="px-4 py-6 text-center text-gray-500 text-sm">No sub-departments found</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t bg-gray-50 flex items-center justify-end gap-2">
          <button v-if="!editMode" class="px-3 py-2 rounded-lg border text-gray-700 hover:bg-gray-100" @click="enableEdit">Edit</button>
          <button v-if="editMode" class="px-3 py-2 rounded-lg bg-[#235AA6] text-white hover:bg-[#1f4c93] disabled:opacity-60" :disabled="savingDept" @click="saveDepartment">
            {{ savingDept ? 'Saving…' : 'Save' }}
          </button>
          <button class="px-3 py-2 rounded-lg border text-gray-700 hover:bg-gray-100" @click="editMode ? cancelEdit() : onClose()">
            {{ editMode ? 'Cancel' : 'Close' }}
          </button>
        </div>
      </div>

      <!-- Sub-Department Modal (query-driven) -->
      <CreateSubDepartmentModal
        v-model="showSubModal"
        :mode="subModalMode"
        :department="department"
        :sub-department="activeSubDept"
        :existing-codes="subDepts.map(s => s.code).filter(Boolean)"
        @saved="refreshSubDepts"
      />

      <!-- Delete Alert (query-driven) -->
      <transition name="fade">
        <div
          v-if="confirming"
          class="fixed inset-0 z-[10010] flex items-center justify-center"
          @keydown.esc.prevent="confirming = false"
        >
          <div class="absolute inset-0 bg-black/60" @click="confirming = false" />
          <div class="relative bg-white w-full max-w-md rounded-xl shadow-xl overflow-hidden">
            <div class="px-6 py-4 border-b">
              <h4 class="text-lg font-semibold">Delete sub-department?</h4>
            </div>
            <div class="px-6 py-4 text-sm text-gray-700">
              This action cannot be undone. This will permanently delete
              <span class="font-semibold">{{ confirmRow?.name || 'this item' }}</span>.
            </div>
            <div class="px-6 py-4 border-t bg-gray-50 flex items-center justify-end gap-2">
              <button class="px-3 py-2 rounded-lg border hover:bg-gray-100" @click="confirming = false">Cancel</button>
              <button
                class="px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                :disabled="deleting"
                @click="doDelete"
              >
                {{ deleting ? 'Deleting…' : 'Delete' }}
              </button>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </transition>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DepartmentCRUD from '@/stores/apis/DepartmentCRUD'
import ProgramCRUD from '@/stores/apis/ProgramCRUD'
import HODCRUD from '@/stores/apis/HeadOfDepartmentCRUD'
import CreateSubDepartmentModal from './CreateSubDepartmentModal.vue'

/* Props / Emits */
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  department : { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue', 'saved'])

const route = useRoute()
const router = useRouter()

/* Local state */
const editMode = ref(false)
const savingDept = ref(false)

const programs = ref([])
const hods = ref([])
const subDepts = ref([])

/* Query-driven sub modal state */
const subMode = computed({
  get: () => route.query.sub ?? null, // 'create' | 'edit' | 'view' | null
  set: (v) => {
    const q = { ...route.query }
    if (!v) { delete q.sub; delete q.subId }
    else { q.sub = v }
    router.replace({ query: q })
  }
})
const showSubModal = computed({
  get: () => ['create','edit','view'].includes(String(subMode.value || '')),
  set: (v) => { if (!v) subMode.value = null }
})
const subModalMode = computed(() => {
  const m = String(subMode.value || '')
  return m === 'edit' ? 'edit' : m === 'view' ? 'view' : 'create'
})
const activeSubDept = computed(() => {
  const sid = route.query.subId
  if (!sid) return null
  return subDepts.value.find(s => String(s.id) === String(sid)) || null
})

function openCreateSubDept(){ router.replace({ query: { ...route.query, sub: 'create' } }) }
function openEditSubDept(row){ router.replace({ query: { ...route.query, sub: 'edit', subId: row.id } }) }
function openViewSubDept(row){ router.replace({ query: { ...route.query, sub: 'view', subId: row.id } }) }

/* Delete alert dialog via query */
const confirming = computed({
  get: () => !!route.query.confirmId,
  set: (v) => {
    const q = { ...route.query }
    if (!v) delete q.confirmId
    router.replace({ query: q })
  }
})
const confirmRow = computed(() => {
  const id = route.query.confirmId
  if (!id) return null
  return subDepts.value.find(s => String(s.id) === String(id)) || null
})
const deleting = ref(false)
function askDelete(row){ router.replace({ query: { ...route.query, confirmId: row.id } }) }
async function doDelete(){
  const row = confirmRow.value
  if (!row?.id) return
  deleting.value = true
  try {
    const res = await fetch(`${BASE}/subDepartments/${row.id}`, { method:'DELETE' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    subDepts.value = subDepts.value.filter(r => r.id !== row.id)
    confirming.value = false
  } catch (e) {
    alert(`Delete failed: ${e?.message || 'Unknown error'}`)
  } finally {
    deleting.value = false
  }
}

/* Labels */
const programLabel = computed(() => {
  const d = props.department
  if (!d) return '—'
  if (d.programId != null) {
    const p = programs.value.find(x => String(x.id) === String(d.programId))
    if (p) return p.name || p.program_name || p.code || `Program ${p.id}`
  }
  return 'N/A'
})
const hodResolved = computed(() => {
  const d = props.department
  if (!d || !d.headId) return 'Not Assigned'
  const h = hods.value.find(x => String(x.id ?? x.id_card ?? '') === String(d.headId))
  if (!h) return `Head of Department ${d.headId}`
  return h.latin_name?.trim() || h.full_name?.trim() || h.khmer_name?.trim() || `Head of Department ${d.headId}`
})

/* Helpers */
function onClose(){ emit('update:modelValue', false) }
function enableEdit(){ editMode.value = true; copyIntoForm(props.department) }
function cancelEdit(){ editMode.value = false }

const form = reactive({ id:null, code:'', name:'', description:'', headId:null, programId:null, active:true })
function copyIntoForm(d){
  form.id = d?.id ?? null
  form.code = d?.code ?? ''
  form.name = d?.name ?? ''
  form.description = d?.description ?? ''
  form.headId = d?.headId ?? null
  form.programId = d?.programId != null ? String(d.programId) : null
  form.active = !!d?.active
}

async function saveDepartment(){
  if (!form.id) return
  savingDept.value = true
  try {
    const payload = {
      code: form.code || undefined,
      name: form.name,
      description: form.description || '',
      headId: form.headId || null,
      programId: form.programId ? String(form.programId) : null,
      active: !!form.active,
    }
    const { success, message } = await DepartmentCRUD.update(form.id, payload)
    if (!success) throw new Error(message || 'Update failed')
    Object.assign(props.department, payload)
    editMode.value = false
    emit('saved')
  } catch (e) { alert(`Save failed: ${e?.message || 'Unknown error'}`) }
  finally { savingDept.value = false }
}

/* Sub-departments (json-server for demo) */
const BASE = 'http://localhost:3000'

function decorate(rows){
  return rows.map(r => ({ ...r, __key: `${r.id}-${Math.random().toString(36).slice(2,7)}` }))
}
async function refreshSubDepts(){
  const d = props.department
  if (!d?.id) { subDepts.value = []; return }
  try {
    const res = await fetch(`${BASE}/subDepartments?departmentId=${encodeURIComponent(d.id)}`)
    const data = await res.json()
    subDepts.value = decorate(Array.isArray(data) ? data : [])
  } catch { subDepts.value = [] }
}

/* Lookups */
async function loadPrograms(){ const res = await ProgramCRUD.listAll().catch(()=>null); programs.value = (res?.success && Array.isArray(res.data)) ? res.data : [] }
async function loadHods(){ const res = await HODCRUD.getAllHODs().catch(()=>null); hods.value = (res?.success && Array.isArray(res.data)) ? res.data : [] }
async function loadAll(){ copyIntoForm(props.department || {}); await Promise.all([loadPrograms(), loadHods(), refreshSubDepts()]) }

/* Open/close + react to department change */
watch(() => props.modelValue, (open) => { if (open) loadAll(); else editMode.value = false })
watch(() => props.department?.id, () => { if (props.modelValue) loadAll() })

/* ESC to close (only parent) */
function onKey(e){ if (e.key === 'Escape') (editMode.value ? cancelEdit() : onClose()) }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
