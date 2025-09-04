<template>
  <div class="flex flex-col gap-4 py-5">
    <!-- Top bar -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between px-5 gap-3">
      <div class="flex items-center gap-3 w-full md:w-auto">
        <!-- Search -->
        <div class="relative max-w-md w-full">
          <input
            v-model="search"
            type="text"
            placeholder="Search departments…"
            class="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Search />
          </span>
        </div>

        <!-- Program filter -->
        <select
          v-model="programFilter"
          class="rounded-xl border border-gray-300 px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All programs</option>
          <option v-for="opt in programOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>

      <div class="flex items-center gap-3">
        <div v-if="selectedIds.length" class="text-sm text-gray-600 font-medium">
          {{ selectedIds.length }} department{{ selectedIds.length > 1 ? 's' : '' }} selected
        </div>

        <button
          @click="onAdd"
          class="inline-flex items-center gap-2 rounded-lg bg-[#235AA6] text-white px-4 py-2.5 hover:bg-blue-700 transition"
        >
          <Plus /> Add Department
        </button>

        <button
          :disabled="exporting || loading"
          @click="onExport"
          class="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white text-gray-700 px-4 py-2.5 hover:bg-gray-50 transition disabled:opacity-60"
        >
          <Download /> {{ exporting ? 'Exporting…' : 'Export' }}
        </button>
      </div>
    </div>

    <!-- Error banner -->
    <div v-if="error" class="mx-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error }}
    </div>

    <!-- Listing -->
    <div class="mx-5 bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3">
                <input type="checkbox" class="rounded border-gray-300" :checked="allOnPageSelected" @change="toggleSelectAllOnPage" />
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department ID</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Program</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Head of Department</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>

          <tbody v-if="!loading && pagedRows.length" class="divide-y">
            <tr v-for="d in pagedRows" :key="d.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <input type="checkbox" class="rounded border-gray-300" :value="d.id" v-model="selectedIds" />
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-[#235AA6]">#{{ d.id }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <div class="font-medium text-gray-900">{{ d.name }}</div>
                <div class="text-gray-500 line-clamp-1">{{ d.description }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ d.__program }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ d.__hod }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="(d.__status === 'Active'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700') + ' inline-flex px-2 py-1 text-xs font-semibold rounded-full'">
                  {{ d.__status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <button class="p-1.5 rounded bg-blue-100 text-blue-700 hover:bg-blue-200" title="View" @click="onView(d)">
                    <Eye class="w-4 h-4" />
                  </button>
                  <button class="p-1.5 rounded bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-60"
                          title="Delete" @click="requestDelete(d)" :disabled="deletingId === d.id">
                    <X class="w-4 h-4" />
                  </button>
                  <!-- <button class="p-1.5 rounded bg-blue-100 text-blue-700 hover:bg-blue-200" title="Edit" @click="onEdit(d)">
                    <Edit class="w-4 h-4" />
                  </button> -->
                </div>
              </td>
            </tr>
          </tbody>

          <tbody v-else-if="loading">
            <tr><td colspan="7" class="px-6 py-10 text-center text-gray-500">Loading…</td></tr>
          </tbody>
          <tbody v-else>
            <tr><td colspan="7" class="px-6 py-10 text-center text-gray-500">No departments found.</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pagination -->
    <Pagination
      class="px-5"
      v-model:current-page="page"
      v-model:page-size="pageSize"
      :total-items="filteredRows.length"
      :page-size-options="[10, 25, 50, 100]"
      item-label="departments"
      @page-change="handlePageChange"
      @page-size-change="handlePageSizeChange"
    />

    <!-- Delete dialog -->
    <div v-if="showDeleteDialog" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
         @keydown.esc.prevent="closeDeleteDialog">
      <div class="bg-white w-full max-w-sm rounded-xl shadow-xl p-6" role="dialog" aria-modal="true">
        <div class="flex items-center gap-3 mb-3">
          <h3 class="text-lg font-semibold text-gray-900">Confirm Delete</h3>
        </div>
        <p class="text-sm text-gray-600 mb-6">
          Are you sure you want to delete
          <span class="font-medium">{{ deletingItem?.name }}</span>?
          This action cannot be undone.
        </p>
        <div class="flex justify-end gap-2">
          <button class="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
                  @click="closeDeleteDialog" :disabled="deletingId === deletingItem?.id">
            Cancel
          </button>
          <button class="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
                  @click="confirmDelete" :disabled="deletingId === deletingItem?.id">
            {{ deletingId === deletingItem?.id ? 'Deleting…' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>

    <AddDepartmentModal v-model="showAdd" @saved="handleDeptSaved" />
    <ViewDepartmentModal v-model="showView" :department="viewRow" />
    <EditDepartmentModal v-model="showEdit" :department="editRow" @saved="load" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { Plus, Download, Search, Eye, Edit, X } from 'lucide-vue-next'
import Pagination from '@/components/features/Pagination.vue'
import AddDepartmentModal from '@/components/admins/department/AddDepartmentModal.vue'
import ViewDepartmentModal from '@/components/admins/department/ViewDepartmentModal.vue'
import EditDepartmentModal from '@/components/admins/department/EditDepartmentModal.vue'

/* APIs */
import DepartmentCRUD from '@/stores/apis/DepartmentCRUD'
import ProgramCRUD   from '@/stores/apis/ProgramCRUD'
import HODCRUD       from '@/stores/apis/HeadOfDepartmentCRUD'

/* ---------------- State ---------------- */
const loading = ref(false)
const error = ref(null)
const raw = ref([]) // rows straight from server (one page)
const meta = ref({ current_page: 1, per_page: 25, total: 0, last_page: 1, from: 0, to: 0 })

const search = ref('')
const programFilter = ref('') // "" = all
const selectedIds = ref([])
const page = ref(1)
const pageSize = ref(25)
const deletingId = ref(null)
const exporting = ref(false)

const showAdd = ref(false)
const showDeleteDialog = ref(false)
const deletingItem = ref(null)

/* ---------------- Lookups ---------------- */
const programMap = ref(new Map())         // programId -> program object
const programsForDept = ref(new Map())    // departmentId -> [programs]
const hodMap = ref(new Map())             // hod key -> display name

async function buildProgramLookups() {
  try {
    const res = await ProgramCRUD.listAll()
    const arr = (res?.success && Array.isArray(res.data)) ? res.data : []
    const pm = new Map()
    const byDept = new Map()
    for (const p of arr) {
      const pid = String(p.id)
      pm.set(pid, p)
      const depKey = String(p.departmentId ?? '')
      if (!byDept.has(depKey)) byDept.set(depKey, [])
      byDept.get(depKey).push(p)
    }
    programMap.value = pm
    programsForDept.value = byDept
  } catch (e) {
    console.warn('Program lookup failed:', e?.message || e)
    programMap.value = new Map()
    programsForDept.value = new Map()
  }
}

async function buildHodLookup() {
  try {
    const res = await HODCRUD.getAllHODs()
    const arr = (res?.success && Array.isArray(res.data)) ? res.data : []
    const m = new Map()
    for (const h of arr) {
      const display = h.latin_name?.trim() || h.full_name?.trim() || h.khmer_name?.trim() || ''
      if (!display) continue
      for (const key of [h.id, h.id_card, h.code]) {
        if (key != null && key !== '') m.set(String(key), display)
      }
    }
    hodMap.value = m
  } catch (e) {
    console.warn('HOD lookup failed:', e?.message || e)
    hodMap.value = new Map()
  }
}

const programLabel = (dept) => {
  if (dept?.programId != null) {
    const p = programMap.value.get(String(dept.programId))
    if (p?.name) return p.name
    if (p?.code) return p.code
  }
  const candidates = programsForDept.value.get(String(dept?.id)) || []
  if (candidates.length) return candidates[0].name || candidates[0].code || 'N/A'
  return 'N/A'
}

const hodLabel = (headId) => {
  if (headId == null || headId === '') return 'Not Assigned'
  const key = String(headId)
  return hodMap.value.get(key) || `Head of Department ${key}`
}

/* options for the program dropdown */
const programOptions = computed(() => {
  const set = new Map()
  for (const [, p] of programMap.value) {
    set.set(String(p.id), p.name || p.code || `Program ${p.id}`)
  }
  return Array.from(set, ([value, label]) => ({ value, label }))
})

/* ---------------- Load (server page) ---------------- */
async function load() {
  loading.value = true
  error.value = null
  try {
    const { success, data, message, meta: m } = await DepartmentCRUD.getDepartments({
      page: page.value,
      per_page: pageSize.value,
      // still send q to server if you want, but client filter below is what user sees
      q: search.value.trim() || undefined,
    })
    if (!success) throw new Error(message || 'Failed')

    await Promise.all([buildProgramLookups(), buildHodLookup()])

    meta.value = m
    raw.value = (Array.isArray(data) ? data : []).map(d => ({
      ...d,
      __program: programLabel(d),
      __hod    : hodLabel(d.headId),
      __status : d.active ? 'Active' : 'Inactive',
    }))
  } catch (e) {
    error.value = e?.message || 'Load failed'
    raw.value = []
    console.error('Department load error:', e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

/* If you want to re-query the server when the user types, keep this.
   If you prefer purely client-side filter on current page, comment it out. */
let searchTimer
watch(search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { page.value = 1; /* load(); */ }, 250)
})

/* -------- Client-side FILTER (department-only search + program dropdown) -------- */
const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase()
  const pid = programFilter.value
  return raw.value.filter(r => {
    // program filter
    if (pid && String(r.programId ?? '') !== String(pid)) return false

    // department-only text search (no derived fields)
    if (!q) return true
    const name = String(r.name ?? '').toLowerCase()
    const code = String(r.code ?? '').toLowerCase()
    const desc = String(r.description ?? '').toLowerCase()
    return name.includes(q) || code.includes(q) || desc.includes(q)
  })
})

/* Data shown (server paginates; we filter the current page) */
const pagedRows = computed(() => filteredRows.value)

/* selection */
const allOnPageSelected = computed(
  () => pagedRows.value.length > 0 && pagedRows.value.every(d => selectedIds.value.includes(d.id))
)
function toggleSelectAllOnPage(e) {
  if (e.target.checked) {
    const ids = new Set(selectedIds.value)
    pagedRows.value.forEach(d => ids.add(d.id))
    selectedIds.value = Array.from(ids)
  } else {
    selectedIds.value = selectedIds.value.filter(id => !pagedRows.value.some(d => d.id === id))
  }
}

/* pagination handlers */
function handlePageChange(){ load() }
function handlePageSizeChange(){ page.value = 1; load() }

/* Delete */
function requestDelete(d) { deletingItem.value = d; showDeleteDialog.value = true }
function closeDeleteDialog() { showDeleteDialog.value = false; deletingItem.value = null }
async function confirmDelete() {
  const d = deletingItem.value
  if (!d) return
  deletingId.value = d.id
  error.value = null
  try {
    const { success, message } = await DepartmentCRUD.delete(d.id)
    if (!success) throw new Error(message || 'Delete failed')
    await load()
    closeDeleteDialog()
    selectedIds.value = selectedIds.value.filter(id => id !== d.id)
  } catch (e) {
    error.value = `Delete failed: ${e?.message || 'Unknown error'}`
    console.error('Delete error:', e)
  } finally {
    deletingId.value = null
  }
}

/* Export */
function onExport() {
  try {
    exporting.value = true
    const rows = pagedRows.value
    if (!rows.length) { alert('Nothing to export.'); return }
    const headers = ['Department ID','Code','Department','Description','Program','Head of Department','Status']
    const csvRows = [headers]
    for (const r of rows) {
      csvRows.push([
        r.id,
        r.code ?? '',
        sanitizeCSV(r.name),
        sanitizeCSV(r.description),
        sanitizeCSV(r.__program),
        sanitizeCSV(r.__hod),
        r.__status,
      ])
    }
    const csv = csvRows.map(r => r.map(fieldToCSV).join(',')).join('\r\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const dt = new Date()
    const ts = `${dt.getFullYear()}${String(dt.getMonth()+1).padStart(2,'0')}${String(dt.getDate()).padStart(2,'0')}_${String(dt.getHours()).padStart(2,'0')}${String(dt.getMinutes()).padStart(2,'0')}`
    a.href = url
    a.download = `departments_${ts}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } finally { exporting.value = false }
}
function sanitizeCSV(v){ return v == null ? '' : String(v) }
function fieldToCSV(v){ const s = String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s }

/* misc */

const showView = ref(false)
const viewRow  = ref(null)

function onView(d){
  viewRow.value = d
  showView.value = true
}
const showEdit = ref(false)
const editRow  = ref(null)
function onEdit(row){
  editRow.value = { ...row }         // pass a shallow copy so edits don’t mutate the table row until saved
  showEdit.value = true
}
// open the modal
function onAdd() {
  showAdd.value = true
}

// after the modal emits "saved", refresh the list (and optionally jump to page 1)
async function handleDeptSaved() {
  // page.value = 1   // uncomment if you want to jump back to the first page
  await load()
}

const openChip = ref(null)
function handleClickOutside(e) {
  const inMenuOrChip = e.target.closest('.rounded-lg.shadow-lg, .rounded-full')
  if (!inMenuOrChip) openChip.value = null
}
onMounted(() => document.addEventListener('click', handleClickOutside, true))
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside, true))
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

@media (max-width: 768px) {
  table { font-size: 12px; }
}
</style>
