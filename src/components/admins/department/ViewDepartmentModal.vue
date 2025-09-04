<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 z-[9999] flex items-center justify-center">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/50" @click="onClose" />

      <!-- Panel -->
      <div
        class="relative bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        <!-- Header -->
        <div class="px-6 py-4 border-b flex items-center justify-between">
          <h3 class="text-xl font-semibold text-gray-900">Department Details</h3>

          <div class="flex items-center gap-2">
            <button
              v-if="!editMode"
              class="px-3 py-2 rounded-lg border text-gray-700 hover:bg-gray-50"
              @click="enableEdit"
            >
              Edit
            </button>
            <button
              v-else
              class="px-3 py-2 rounded-lg bg-[#235AA6] text-white hover:bg-[#1f4c93] disabled:opacity-60"
              :disabled="savingDept"
              @click="saveDepartment"
              title="Save changes"
            >
              {{ savingDept ? 'Saving…' : 'Save' }}
            </button>
            <button
              class="px-3 py-2 rounded-lg border text-gray-700 hover:bg-gray-100"
              @click="editMode ? cancelEdit() : onClose()"
            >
              {{ editMode ? 'Cancel' : 'Close' }}
            </button>
          </div>
        </div>

        <!-- Body -->
        <div class="px-6 py-5 space-y-6 max-h-[75vh] overflow-y-auto">
          <!-- Two-column info (visually consistent left/right) -->
          <section>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Left column -->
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
                  <input
                    v-else
                    v-model="form.name"
                    type="text"
                    class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <div class="text-xs text-gray-500">Program</div>
                  <div v-if="!editMode" class="text-sm font-medium text-gray-900">
                    {{ programLabel }}
                  </div>
                  <select
                    v-else
                    v-model="form.programId"
                    class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option :value="null">N/A</option>
                    <option v-for="p in programs" :key="p.id" :value="String(p.id)">
                      {{ p.name || p.program_name || p.code || `Program ${p.id}` }}
                    </option>
                  </select>
                </div>

                <div>
                  <div class="text-xs text-gray-500">Status</div>
                  <span
                    v-if="!editMode"
                    :class="(department?.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700') + ' inline-flex px-2 py-1 text-xs font-semibold rounded-full'"
                  >
                    {{ department?.active ? 'Active' : 'Inactive' }}
                  </span>
                  <label v-else class="inline-flex items-center gap-2 text-sm">
                    <input type="checkbox" v-model="form.active" class="rounded border-gray-300" />
                    Active
                  </label>
                </div>
              </div>

              <!-- Right column -->
              <div class="space-y-4">
                <div>
                  <div class="text-xs text-gray-500">Code</div>
                  <div v-if="!editMode" class="text-sm font-medium text-gray-900">
                    {{ department?.code || '—' }}
                  </div>
                  <input
                    v-else
                    v-model="form.code"
                    type="text"
                    class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <div class="text-xs text-gray-500">Description</div>
                  <div v-if="!editMode" class="text-sm text-gray-800">
                    {{ department?.description || '—' }}
                  </div>
                  <textarea
                    v-else
                    v-model="form.description"
                    rows="3"
                    class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <div class="text-xs text-gray-500">Head of Department</div>
                  <div v-if="!editMode" class="text-sm font-medium text-gray-900">
                    {{ hodResolved }}
                  </div>
                  <select
                    v-else
                    v-model="form.headId"
                    class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option :value="null">Not Assigned</option>
                    <option
                      v-for="h in hods"
                      :key="String(h.id ?? h.id_card ?? h.code ?? Math.random())"
                      :value="String(h.id ?? h.id_card)"
                    >
                      {{ h.latin_name?.trim() || h.full_name?.trim() || h.khmer_name?.trim() || (h.id ?? h.id_card) }}
                    </option>
                  </select>
                </div>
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

              <div class="flex items-center gap-2">
                <button
                  class="px-3 py-2 rounded-lg border hover:bg-gray-50"
                  @click="refreshSubDepts"
                  title="Refresh"
                >⟳</button>
                <button
                  class="px-3 py-2 rounded-lg bg-[#235AA6] text-white hover:bg-[#1f4c93]"
                  @click="addNewSubDept"
                >
                  + New
                </button>
              </div>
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

                    <!-- Code -->
                    <td class="px-4 py-2 text-sm">
                      <span v-if="!row.__edit">{{ row.code || '—' }}</span>
                      <input
                        v-else
                        v-model="row.code"
                        type="text"
                        class="w-full rounded-md border px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </td>

                    <!-- Name -->
                    <td class="px-4 py-2 text-sm">
                      <span v-if="!row.__edit">{{ row.name }}</span>
                      <input
                        v-else
                        v-model="row.name"
                        type="text"
                        class="w-full rounded-md border px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </td>

                    <!-- Active -->
                    <td class="px-4 py-2 text-sm">
                      <span v-if="!row.__edit" :class="(row.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700') + ' inline-flex px-2 py-1 text-xs font-semibold rounded-full'">
                        {{ row.active ? 'Active' : 'Inactive' }}
                      </span>
                      <label v-else class="inline-flex items-center gap-2 text-sm">
                        <input type="checkbox" v-model="row.active" class="rounded border-gray-300" />
                        Active
                      </label>
                    </td>

                    <!-- Actions -->
                    <td class="px-4 py-2 text-sm">
                      <div class="flex items-center gap-2">
                        <button
                          v-if="!row.__edit"
                          class="px-2 py-1 rounded bg-blue-100 text-blue-700 hover:bg-blue-200"
                          @click="row.__edit = true"
                          title="Edit"
                        >Edit</button>

                        <button
                          v-else
                          class="px-2 py-1 rounded bg-[#235AA6] text-white hover:bg-[#1f4c93] disabled:opacity-60"
                          :disabled="row.__saving"
                          @click="saveSubDept(row)"
                        >
                          {{ row.__saving ? 'Saving…' : 'Save' }}
                        </button>

                        <button
                          v-if="row.__edit"
                          class="px-2 py-1 rounded border hover:bg-gray-50"
                          @click="cancelSubEdit(row)"
                        >Cancel</button>

                        <button
                          v-if="!row.__new"
                          class="px-2 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200"
                          @click="deleteSubDept(row)"
                          title="Delete"
                        >Delete</button>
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
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  department : { type: Object, default: null }, // row object from the table
})
const emit = defineEmits(['update:modelValue', 'saved'])

/* Local state */
const editMode = ref(false)
const savingDept = ref(false)

const programs = ref([])
const hods = ref([])
const subDepts = ref([])

/* Editable copy for department */
const form = reactive({
  id: null,
  code: '',
  name: '',
  description: '',
  headId: null,
  programId: null,
  active: true,
})

/* --- Labels --- */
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
function enableEdit(){
  editMode.value = true
  copyIntoForm(props.department)
}
function cancelEdit(){
  editMode.value = false
}

/* copy department -> form */
function copyIntoForm(d){
  form.id = d?.id ?? null
  form.code = d?.code ?? ''
  form.name = d?.name ?? ''
  form.description = d?.description ?? ''
  form.headId = d?.headId ?? null
  form.programId = d?.programId != null ? String(d.programId) : null
  form.active = !!d?.active
}

/* save department */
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

    // reflect back to view
    Object.assign(props.department, payload)
    editMode.value = false
    emit('saved') // let parent refresh, if desired
  } catch (e) {
    alert(`Save failed: ${e?.message || 'Unknown error'}`)
  } finally {
    savingDept.value = false
  }
}

/* --- Sub-departments CRUD (json-server) --- */
const BASE = 'http://localhost:3000'

function decorate(rows){
  return rows.map(r => ({
    ...r,
    __edit: false,
    __new: false,
    __saving: false,
    __key: `${r.id}-${Math.random().toString(36).slice(2,7)}`
  }))
}

async function refreshSubDepts(){
  const d = props.department
  if (!d?.id) { subDepts.value = []; return }
  try {
    const res = await fetch(`${BASE}/subDepartments?departmentId=${encodeURIComponent(d.id)}`)
    const data = await res.json()
    subDepts.value = decorate(Array.isArray(data) ? data : [])
  } catch {
    subDepts.value = []
  }
}

function addNewSubDept(){
  const tmp = {
    id: null,
    code: '',
    name: '',
    departmentId: props.department?.id,
    active: true,
    __edit: true,
    __new: true,
    __saving: false,
    __key: `new-${Date.now()}`
  }
  subDepts.value = [tmp, ...subDepts.value]
}

function cancelSubEdit(row){
  if (row.__new){
    subDepts.value = subDepts.value.filter(r => r !== row)
  } else {
    row.__edit = false
    refreshSubDepts()
  }
}

async function saveSubDept(row){
  if (!props.department?.id) return
  row.__saving = true
  try {
    if (row.__new){
      const payload = {
        code: row.code || '',
        name: row.name || '',
        departmentId: props.department.id,
        active: !!row.active
      }
      const res = await fetch(`${BASE}/subDepartments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
    } else {
      const payload = {
        code: row.code || '',
        name: row.name || '',
        departmentId: props.department.id,
        active: !!row.active
      }
      const res = await fetch(`${BASE}/subDepartments/${row.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
    }
    await refreshSubDepts()
  } catch (e) {
    alert(`Save sub-department failed: ${e?.message || 'Unknown error'}`)
  } finally {
    row.__saving = false
  }
}

async function deleteSubDept(row){
  if (!row?.id) { // unsaved new row
    subDepts.value = subDepts.value.filter(r => r !== row)
    return
  }
  if (!confirm('Delete this sub-department?')) return
  try {
    const res = await fetch(`${BASE}/subDepartments/${row.id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    subDepts.value = subDepts.value.filter(r => r !== row)
  } catch (e) {
    alert(`Delete failed: ${e?.message || 'Unknown error'}`)
  }
}

/* Load lookups */
async function loadPrograms() {
  const res = await ProgramCRUD.listAll().catch(() => null)
  programs.value = (res?.success && Array.isArray(res.data)) ? res.data : []
}
async function loadHods() {
  const res = await HODCRUD.getAllHODs().catch(() => null)
  hods.value = (res?.success && Array.isArray(res.data)) ? res.data : []
}
async function loadAll() {
  copyIntoForm(props.department || {})
  await Promise.all([loadPrograms(), loadHods(), refreshSubDepts()])
}

/* Open/close + react to department change */
watch(() => props.modelValue, (open) => { if (open) loadAll(); else editMode.value = false })
watch(() => props.department?.id, () => { if (props.modelValue) loadAll() })

/* ESC to close */
function onKey(e){ if (e.key === 'Escape') (editMode.value ? cancelEdit() : onClose()) }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
