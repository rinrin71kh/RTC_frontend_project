<template>
  <div class="flex flex-col gap-4 py-5">
    <!-- Top bar (matches Student Management) -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between px-5">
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

      <!-- Actions + selection indicator -->
      <div class="flex flex-col md:flex-row md:items-center gap-3 mt-3 md:mt-0">
        <div v-if="selectedIds.length" class="text-sm text-gray-600 font-medium">
          {{ selectedIds.length }} department{{ selectedIds.length > 1 ? 's' : '' }} selected
        </div>

        <div class="flex gap-3">
          <button
            @click="onAdd"
            class="self-start md:self-auto inline-flex items-center gap-2 rounded-lg bg-[#235AA6] text-white px-4 py-2.5 hover:bg-blue-700 transition"
          >
            <Plus />
            Add Department
          </button>

          <button
            :disabled="exporting || loading"
            @click="onExport"
            class="self-start md:self-auto inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white text-gray-700 px-4 py-2.5 hover:bg-gray-50 transition disabled:opacity-60"
          >
            <Download />
            {{ exporting ? 'Exporting…' : 'Export' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Filters: pill chips (Program, Section) -->
    <div class="px-5">
      <div class="w-full rounded-xl px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <div class="text-sm font-medium text-gray-700 mr-1 shrink-0">Filters</div>

        <!-- Program chip -->
        <div class="relative shrink-0">
          <button
            class="h-10 pl-4 pr-3 rounded-full border border-gray-300 bg-white text-gray-800 flex items-center gap-2 hover:bg-gray-50"
            @click="toggleChip('program')"
            @keydown.enter.prevent="toggleChip('program')"
          >
            <span class="font-medium">Program</span>
            <span v-if="filters.program !== 'All'" class="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
              {{ filters.program }}
            </span>
            <svg class="w-4 h-4 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clip-rule="evenodd"/>
            </svg>
          </button>

          <div
            v-show="openChip === 'program'"
            class="absolute z-30 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden"
          >
            <ul class="py-1 text-sm">
              <li v-for="opt in programOptions" :key="'prog-'+opt">
                <button
                  class="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center justify-between"
                  :class="filters.program === opt ? 'bg-blue-50 text-blue-700' : ''"
                  @click="setFilter('program', opt)"
                >
                  <span>{{ opt }}</span>
                  <span v-if="opt !== 'All'" class="text-[11px] text-gray-500">({{ programCount(opt) }})</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <!-- Section chip -->
        <div class="relative shrink-0">
          <button
            class="h-10 pl-4 pr-3 rounded-full border border-gray-300 bg-white text-gray-800 flex items-center gap-2 hover:bg-gray-50"
            @click="toggleChip('section')"
            @keydown.enter.prevent="toggleChip('section')"
          >
            <span class="font-medium">Section</span>
            <span v-if="filters.section !== 'All'" class="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
              {{ filters.section }}
            </span>
            <svg class="w-4 h-4 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clip-rule="evenodd"/>
            </svg>
          </button>

          <div
            v-show="openChip === 'section'"
            class="absolute z-30 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden"
          >
            <ul class="py-1 text-sm">
              <li v-for="opt in sectionOptions" :key="'sec-'+opt">
                <button
                  class="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center justify-between"
                  :class="filters.section === opt ? 'bg-blue-50 text-blue-700' : ''"
                  @click="setFilter('section', opt)"
                >
                  <span>{{ opt }}</span>
                  <span v-if="opt !== 'All'" class="text-[11px] text-gray-500">({{ sectionCount(opt) }})</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div class="flex-1"></div>

        <!-- Clear -->
        <button @click="clearFilters" class="h-9 px-3 rounded-full text-slate-500 text-sm shrink-0">
          Clear
        </button>
      </div>
    </div>

    <!-- Error banner -->
    <div v-if="error" class="mx-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error }}
    </div>

    <!-- Listing (table) -->
    <div class="mx-5 bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3">
                <input
                  type="checkbox"
                  class="rounded border-gray-300"
                  :checked="allOnPageSelected"
                  @change="toggleSelectAllOnPage"
                />
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department ID</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Program</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Section</th>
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
                <div class="font-medium text-gray-900">{{ d.department_name }}</div>
                <div class="text-gray-500 line-clamp-1">{{ d.description }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ d.__program }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ d.__section }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ d.__hod }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="(d.__status === 'Active'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700') + ' inline-flex px-2 py-1 text-xs font-semibold rounded-full'"
                >
                  {{ d.__status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <button class="p-1.5 rounded bg-blue-100 text-blue-700 hover:bg-blue-200" title="View" @click="onView(d)">
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    class="p-1.5 rounded bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-60"
                    title="Delete"
                    @click="requestDelete(d)"
                    :disabled="deletingId === d.id"
                  >
                    <X class="w-4 h-4" />
                  </button>
                  <button class="p-1.5 rounded bg-blue-100 text-blue-700 hover:bg-blue-200" title="Edit" @click="onEdit(d)">
                    <Edit class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>

          <!-- States -->
          <tbody v-else-if="loading">
            <tr>
              <td colspan="8" class="px-6 py-10 text-center text-gray-500">Loading…</td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr>
              <td colspan="8" class="px-6 py-10 text-center text-gray-500">No departments found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pagination (same as students) -->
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

    <!-- Delete Confirmation Dialog -->
    <div
      v-if="showDeleteDialog"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      @keydown.esc.prevent="closeDeleteDialog"
    >
      <div class="bg-white w-full max-w-sm rounded-xl shadow-xl p-6" role="dialog" aria-modal="true">
        <div class="flex items-center gap-3 mb-3">
          <h3 class="text-lg font-semibold text-gray-900">Confirm Delete</h3>
        </div>
        <p class="text-sm text-gray-600 mb-6">
          Are you sure you want to delete
          <span class="font-medium">{{ deletingItem?.department_name }}</span>?
          This action cannot be undone.
        </p>

        <div class="flex justify-end gap-2">
          <button class="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100" @click="closeDeleteDialog" :disabled="deletingId === deletingItem?.id">
            Cancel
          </button>
          <button class="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-60" @click="confirmDelete" :disabled="deletingId === deletingItem?.id">
            {{ deletingId === deletingItem?.id ? 'Deleting…' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Add Department Modal -->
    <AddDepartmentModal v-model="showAdd" :api-base="API_BASE" @saved="handleDeptSaved" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { Plus, Download, Search, Eye, Edit, X } from 'lucide-vue-next'
import Pagination from '@/components/features/Pagination.vue'
import AddDepartmentModal from '@/components/admins/department/AddDepartmentModal.vue'

/* ---------------- Env / API base ---------------- */
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

/* ---------------- Helpers ---------------- */
const getProgram = (d) =>
  d?.program ?? d?.program_name ?? d?.program_code ?? d?.programs?.[0]?.program_name ?? 'N/A'

const getSection = (d) =>
  d?.section ?? d?.sub_department ?? d?.sub_department?.name ?? 'N/A'

const getHodLabel = (d) => {
  // prefer explicit name if provided by API
  const name =
    d?.head_of_department ??
    d?.department_head_name ??
    d?.department_head?.name ??
    d?.department_head?.full_name

  if (name && String(name).trim()) return String(name)

  // otherwise fallback to id “Head of Department {id}”
  const id =
    d?.department_head_id ??
    d?.department_head?.id

  if (id !== undefined && id !== null && String(id) !== '') {
    return `Head of Department ${id}`
  }
  return 'Not Assigned'
}

const hasHeadAssigned = (d) => {
  const id =
    d?.department_head_id ??
    d?.department_head?.id
  const name =
    d?.head_of_department ??
    d?.department_head_name ??
    d?.department_head?.name ??
    d?.department_head?.full_name
  return (id !== undefined && id !== null && String(id) !== '') || (name && String(name).trim())
}

/* ---------------- State ---------------- */
const loading = ref(false)
const error = ref(null)
const raw = ref([])
const search = ref('')
const selectedIds = ref([])
const page = ref(1)
const pageSize = ref(25)
const deletingId = ref(null)
const exporting = ref(false)

/* Add modal state */
const showAdd = ref(false)

/* delete dialog state */
const showDeleteDialog = ref(false)
const deletingItem = ref(null)

/* Filters (chips) */
const filters = ref({
  program: 'All',
  section: 'All',
})

/* chip dropdown state */
const openChip = ref(null)          // 'program' | 'section' | null

function toggleChip(which) { openChip.value = openChip.value === which ? null : which }
function setFilter(key, value) { filters.value = { ...filters.value, [key]: value }; openChip.value = null }
function handleClickOutside(e) {
  const inMenuOrChip = e.target.closest('.rounded-lg.shadow-lg, .rounded-full')
  if (!inMenuOrChip) openChip.value = null
}
onMounted(() => document.addEventListener('click', handleClickOutside, true))
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside, true))

/* ---------------- API ---------------- */
async function load() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch(`${API_BASE}/managements/get_all_department`, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    raw.value = (Array.isArray(data?.all_department) ? data.all_department : []).map(d => ({
      ...d,
      __program: getProgram(d),
      __section: getSection(d),
      __hod    : getHodLabel(d),
      __status : hasHeadAssigned(d) ? 'Active' : 'Inactive',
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

/* Distinct options (auto from data) */
const programOptions = computed(() => {
  const set = new Set(raw.value.map(r => r.__program).filter(Boolean))
  const arr = Array.from(set).sort((a,b) => a.localeCompare(b))
  return ['All', ...arr]
})
const sectionOptions = computed(() => {
  const set = new Set(raw.value.map(r => r.__section).filter(Boolean))
  const arr = Array.from(set).sort((a,b) => a.localeCompare(b))
  return ['All', ...arr]
})

/* counts for dropdown badges */
const programCount = (opt) => opt === 'All' ? raw.value.length : raw.value.filter(r => r.__program === opt).length
const sectionCount = (opt) => opt === 'All' ? raw.value.length : raw.value.filter(r => r.__section === opt).length

/* ---------------- Delete (with dialog) ---------------- */
function requestDelete(d) { deletingItem.value = d; showDeleteDialog.value = true }
function closeDeleteDialog() { showDeleteDialog.value = false; deletingItem.value = null }
async function confirmDelete() {
  const d = deletingItem.value
  if (!d) return
  deletingId.value = d.id
  error.value = null
  try {
    const res = await fetch(`${API_BASE}/managements/delete_department/${d.id}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) {
      let msg = `HTTP ${res.status}`
      try { const j = await res.json(); if (j?.message) msg = j.message } catch {}
      throw new Error(msg)
    }
    raw.value = raw.value.filter(x => x.id !== d.id)
    selectedIds.value = selectedIds.value.filter(id => id !== d.id)
    closeDeleteDialog()
  } catch (e) {
    error.value = `Delete failed: ${e?.message || 'Unknown error'}`
    console.error('Delete error:', e)
  } finally {
    deletingId.value = null
  }
}

/* ---------------- Export (CSV for Excel) ---------------- */
function onExport() {
  try {
    exporting.value = true
    const rows = filteredRows.value
    if (!rows.length) { alert('Nothing to export.'); return }
    const headers = ['Department ID','Department','Description','Program','Section','Head of Department','Status']
    const csvRows = [headers]
    for (const r of rows) {
      csvRows.push([
        r.id,
        sanitizeCSV(r.department_name),
        sanitizeCSV(r.description),
        sanitizeCSV(r.__program),
        sanitizeCSV(r.__section),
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
  } finally {
    exporting.value = false
  }
}
function sanitizeCSV(v){ return v == null ? '' : String(v) }
function fieldToCSV(v){ const s = String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s }

/* ---------------- Search + Filters + Pagination ---------------- */
const filteredRows = computed(() => {
  let list = raw.value

  const q = search.value.trim().toLowerCase()
  if (q) {
    list = list.filter(d =>
      String(d.id).includes(q) ||
      d.department_name?.toLowerCase().includes(q) ||
      d.description?.toLowerCase().includes(q) ||
      d.__hod?.toLowerCase?.().includes(q)
    )
  }

  if (filters.value.program !== 'All') {
    list = list.filter(d => d.__program === filters.value.program)
  }
  if (filters.value.section !== 'All') {
    list = list.filter(d => d.__section === filters.value.section)
  }

  return list
})

const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredRows.value.slice(start, start + pageSize.value)
})

watch([filteredRows, pageSize], () => { page.value = 1 })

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
function handlePageChange(){ /* handled by v-model */ }
function handlePageSizeChange(){ /* handled by v-model */ }

/* Add modal actions */
function onAdd(){ showAdd.value = true }
async function handleDeptSaved(){ await load() }

/* misc actions */
function clearFilters() {
  filters.value = { program: 'All', section: 'All' }
  search.value = ''
  openChip.value = null
}
function onView(d){ console.log('view', d) }
function onEdit(d){ console.log('edit', d) }
</script>

<style scoped>
/* hide scrollbar in chip row for cleaner look */
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

/* keep table readable on small screens like students */
@media (max-width: 768px) {
  table { font-size: 12px; }
}
</style>
