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
        <!-- Program filter removed -->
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
              <!-- <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Program</th> -->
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
              <!-- <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ d.__program }}</td> -->
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ d.__hod.name }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="(d.__status === 'Active'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700') + ' inline-flex px-2 py-1 text-xs font-semibold rounded-full'">
                  {{ d.__status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <button class="inline-flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 px-2.5 py-1.5 transition-colors" title="View" @click="onView(d)">
                    <Eye class="w-4 h-4" />
                  </button>
                  <button class="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 px-2.5 py-1.5 transition-colors"
                          title="Delete" @click="requestDelete(d)" :disabled="deletingId === d.id">
                    <Trash2 class="w-4 h-4" />
                  </button>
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
      :total-items="pagedTotal"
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

    <!-- Modals -->
    <AddDepartmentModal v-model="showAdd" @saved="handleDeptSaved" />
    <EditDepartmentModal v-model="showEdit" :department="editRow" @saved="loadAll" />

    <!-- View modal (route-driven) -->
    <ViewDepartmentModal
      :model-value="isViewOpen"
      :department="viewRow"
      @update:modelValue="val => { if (!val) closeView() }"
      @saved="handleViewSaved"   
    />

  </div>
</template>

<script setup>
import { ref, computed, watch, watchEffect, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { Plus, Download, Search, Eye, X, Trash2 } from 'lucide-vue-next'
import Pagination from '@/components/features/Pagination.vue'
import AddDepartmentModal from '@/components/admins/department/AddDepartmentModal.vue'
import ViewDepartmentModal from '@/components/admins/department/ViewDepartmentModal.vue'
import EditDepartmentModal from '@/components/admins/department/EditDepartmentModal.vue'

/* ======================= Base URLs (robust + SAFE join) ======================= */
const DEFAULT_BASE = (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '')

function resolveBase(val, fallback = DEFAULT_BASE) {
  if (!val) return fallback
  const s = String(val).trim()
  if (s.startsWith('{{') && s.endsWith('}}')) return fallback
  return s.replace(/\/+$/,'')
}

/** Safe join that preserves protocols and works with absolute or relative bases. */
function joinUrl(base, path) {
  const b = resolveBase(base)
  const p = String(path || '')

  // Absolute API base (e.g., "https://ccunlms.com/api_smis_hospital/api")
  if (/^https?:\/\//i.test(b)) {
    const rel = p.replace(/^\//, '')       // make relative before URL()
    const root = b.endsWith('/') ? b : b + '/'
    return new URL(rel, root).toString()   // -> "https://…/managements/…"
  }

  // Relative base (e.g., "/api")
  const sep = b.endsWith('/') ? '' : '/'
  return `${b}${sep}${p.replace(/^\//, '')}` // -> "/api/managements/…"
}

const API_BASE  = (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '') // search + delete
const API_BASE2 = (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '') // list-all

/* ======================= Router ======================= */
const route = useRoute()
const router = useRouter()

/* ======================= State ======================= */
const loading = ref(false)
const error = ref(null)
const raw = ref([])            // array currently displayed (either all or search result)

const search = ref('')         // server-side search query
const selectedIds = ref([])
const page = ref(1)
const pageSize = ref(25)
const deletingId = ref(null)
const exporting = ref(false)

const showAdd = ref(false)
const showEdit = ref(false)
const editRow  = ref(null)

const showDeleteDialog = ref(false)
const deletingItem = ref(null)

/* ======================= View modal (route-driven) ======================= */
const isViewOpen = computed(() => !!route.params.deptId)
const viewRow = ref(null)
function onView(d){
  router.push({ name: 'AdminDepartmentDetails', params: { lang: route.params.lang, deptId: d.id } })
}
function closeView(){
  router.push({ name: 'AdminDepartmentManagement', params: { lang: route.params.lang } })
}
watchEffect(() => {
  const id = route.params.deptId
  if (!id) { viewRow.value = null; return }
  viewRow.value = raw.value.find(r => String(r.id) === String(id)) || null
})

/* ======================= Normalizers ======================= */
function toRow(it) {
  return {
    id: it.id,
    code: it.code ?? '',
    name: it.department_name ?? it.name ?? '',
    description: it.description ?? '',
    programId: it.programId ?? null,
    headId: it.department_head_id ?? it.headId ?? null,
    __program: '—',
    __hod: it.head_of_department ?? 'Not Assigned',
    __status: 'Active',
    active: true,
    _raw: it,
  }
}

/* ======================= Loaders ======================= */
async function loadAll() {
  loading.value = true
  error.value = null
  const url = joinUrl(API_BASE2, '/managements/get_all_department')
  try {
    const { data } = await axios.get(url)
    const arr = Array.isArray(data?.all_department) ? data.all_department : []
    raw.value = arr.map(toRow)
    if (!raw.value.length) error.value = 'No departments found.'
  } catch (e) {
    console.error('[Department] list-all error:', e)
    error.value = e?.response?.data?.message || e?.message || 'Load failed'
    raw.value = []
  } finally {
    loading.value = false
  }
}

async function loadSearch(q) {
  loading.value = true
  error.value = null
  const url = joinUrl(API_BASE, '/managements/search_department')
  try {
    const { data } = await axios.get(url, { params: { search: q } })
    const arr = Array.isArray(data?.departments?.data) ? data.departments.data : []
    raw.value = arr.map(toRow)
    if (!raw.value.length) error.value = `No results for "${q}".`
  } catch (e) {
    console.error('[Department] search error:', e)
    error.value = e?.response?.data?.message || e?.message || 'Search failed'
    raw.value = []
  } finally {
    loading.value = false
  }
}

/* Decide which endpoint to hit based on search */
async function load() {
  const q = search.value.trim()
  page.value = 1
  if (q) return loadSearch(q)
  return loadAll()
}
onMounted(load)

/* Debounce server search on typing */
let searchTimer
watch(search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(load, 300)
})

/* ======================= Pagination (client-side over current raw) ======================= */
const pagedTotal = computed(() => raw.value.length)
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return raw.value.slice(start, end)
})
function handlePageChange(){ /* client-side only */ }
function handlePageSizeChange(){ page.value = 1 }

/* ======================= Selection ======================= */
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

/* ======================= Delete ======================= */
function requestDelete(d) { deletingItem.value = d; showDeleteDialog.value = true }
function closeDeleteDialog() { showDeleteDialog.value = false; deletingItem.value = null }

async function confirmDelete() {
  const d = deletingItem.value
  if (!d) return
  deletingId.value = d.id
  error.value = null

  const delUrl = joinUrl(API_BASE, `/managements/delete_department/${d.id}`)
  try {
    await axios.delete(delUrl)
    raw.value = raw.value.filter(row => row.id !== d.id)
    selectedIds.value = selectedIds.value.filter(id => id !== d.id)
    closeDeleteDialog()
  } catch (e) {
    console.error('[Department] delete error:', e)
    error.value = `Delete failed: ${e?.response?.data?.message || e?.message || 'Unknown error'}`
  } finally {
    deletingId.value = null
  }
}

/* ======================= Export ======================= */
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

/* ======================= Edit & Add ======================= */
function onAdd() { showAdd.value = true }
async function handleDeptSaved() { await load() }
function onEdit(row){ editRow.value = { ...row }; showEdit.value = true }
function handleViewSaved(payload) {
  if (!payload?.id) { load(); return }
  const idx = raw.value.findIndex(r => String(r.id) === String(payload.id))
  if (idx !== -1) {
    const curr = raw.value[idx]
    raw.value[idx] = {
      ...curr,
      name: payload.name ?? curr.name,
      description: payload.description ?? curr.description,
      headId: payload.department_head_id ?? curr.headId,
      __hod: payload.head_of_department || curr.__hod,
      _raw: { ...curr._raw, ...payload },
    }
  } else {
    load()
  }
}

/* ======================= Misc ======================= */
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
