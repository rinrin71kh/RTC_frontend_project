<!-- /src/pages/admins/SubjectManagement.vue -->
<template>
  <div class="flex flex-col gap-4 py-5">
    <!-- Header -->
    <div class="flex items-center justify-between px-5">
      <h1 class="text-2xl font-bold text-gray-900">Subject Management</h1>
      <div class="flex gap-2">
        <button
          @click="openAddModal"
          class="inline-flex items-center gap-2 rounded-md bg-[#235AA6] hover:bg-[#1e4a94] text-white px-4 py-2.5"
        >
          <Plus class="w-4 h-4" /> Add Subject
        </button>

        <button
          @click="exportData"
          :disabled="exporting || loading"
          class="inline-flex items-center gap-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 disabled:opacity-60"
        >
          <span
            v-if="exporting"
            class="inline-block h-4 w-4 border-2 border-white/80 border-t-transparent rounded-full animate-spin"
          ></span>
          <Download v-else class="w-4 h-4" />
          <span>{{ exporting ? 'Exporting…' : 'Export' }}</span>
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="px-5 flex flex-col gap-3">
      <div class="flex flex-col md:flex-row md:items-center gap-3">
        <!-- Search -->
        <div class="relative w-full md:max-w-xs mt-7">
          <input
            v-model="search"
            type="text"
            placeholder="Search"
            class="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            @input="debouncedFetch()"
          />
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>

        <!-- Department (only those that have programs) -->
        <div class="relative mt-7">
          <select
            v-model="filters.department_id"
            @change="onDeptFilterChange"
            class="rounded-lg border border-gray-300 px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            :disabled="loadingRefData"
          >
            <option value="">Department</option>
            <option v-for="d in departmentsWithPrograms" :key="d.id" :value="String(d.id)">{{ d.name }}</option>
          </select>
        </div>

        <!-- Program (depends on selected Department) -->
        <!-- Program (appears only after Department is selected) -->
        <transition name="fade">
          <div v-if="filters.department_id" class="relative mt-7">
            <select
              v-model="filters.program_id"
              @change="fetchSubjects(1)"
              class="rounded-lg border border-gray-300 px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">Program</option>
              <option v-for="p in filteredProgramOptions" :key="p.id" :value="String(p.id)">
                {{ p.name }}
              </option>
            </select>
          </div>
        </transition>

      </div>

      <!-- Active filter chips -->
      <div v-if="hasActiveFilters" class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-gray-600">Filters:</span>

        <button
          v-if="search && search.trim()"
          class="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs"
          @click="clearFilter('search')"
        >
          Search: “{{ search }}”
          <X class="w-3 h-3" />
        </button>

        <button
          v-if="filters.department_id"
          class="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs"
          @click="clearFilter('department_id')"
        >
          Dept: {{ departmentName(filters.department_id) }}
          <X class="w-3 h-3" />
        </button>

        <button
          v-if="filters.program_id"
          class="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs"
          @click="clearFilter('program_id')"
        >
          Program: {{ programName(filters.program_id) }}
          <X class="w-3 h-3" />
        </button>

        <button
          v-if="filters.total_hours !== '' && filters.total_hours != null"
          class="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs"
          @click="clearFilter('total_hours')"
        >
          Total: {{ hourLabel(filters.total_hours) }}
          <X class="w-3 h-3" />
        </button>

        <button
          class="ml-1 inline-flex items-center gap-1 rounded-full bg-gray-100 text-gray-700 px-3 py-1 text-xs hover:bg-gray-200"
          @click="clearAllFilters"
        >
          Clear all
          <X class="w-3 h-3" />
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="mx-5 bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-4 py-3">
                <input type="checkbox" class="rounded border-gray-300" @change="toggleSelectAll" />
              </th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Subject Code</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Subject Name</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Credit</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Total Hour</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Practice Hour</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Program</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Department</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="s in subjects" :key="s.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <input type="checkbox" v-model="selectedIds" :value="s.id" class="rounded border-gray-300" />
              </td>

              <td class="px-4 py-3 text-sm text-gray-900">{{ s.__code || '-' }}</td>

              <td class="px-4 py-3">
                <div class="text-sm font-medium text-gray-900">{{ s.__name || '-' }}</div>
                <div v-if="s.description" class="text-xs text-gray-500">{{ s.description }}</div>
              </td>

              <td class="px-4 py-3 text-sm">{{ formatCredit(s.credit) }}</td>
              <td class="px-4 py-3 text-sm">{{ formatHour(s.total_hours) }}</td>
              <td class="px-4 py-3 text-sm">{{ formatHour(s.practice_hours) }}</td>

              <td class="px-4 py-3 text-sm">{{ programNameFromSubject(s) }}</td>
              <td class="px-4 py-3 text-sm">{{ departmentNameFromSubject(s) }}</td>

<td class="px-3 py-3 text-gray-700">
  <div class="flex items-center gap-2 action-buttons">
    <!-- View -->
    <button
      class="inline-flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 px-2.5 py-1.5 transition-colors"
      title="View"
      @click="viewSubject(s)"
    >
      <Eye class="size-4" />
    </button>

    <!-- Edit -->
    <button
      class="inline-flex items-center justify-center rounded-md border border-blue-200 text-blue-600 hover:bg-blue-50 px-2.5 py-1.5 transition-colors"
      title="Edit"
      @click="editSubject(s)"
    >
      <Pencil class="size-4" />
    </button>

    <!-- Delete -->
    <AlertDialog>
      <AlertDialogTrigger as-child>
        <button
          @click.stop="subjectToDelete = s"
          :disabled="deletingIds.has(s.id)"
          class="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 px-2.5 py-1.5 transition-colors disabled:opacity-50"
          :title="deletingIds.has(s.id) ? 'Deleting…' : 'Delete subject'"
        >
          <Trash2 class="size-4" />
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Subject</AlertDialogTitle>
          <AlertDialogDescription>
            This will delete <strong>{{ s.__name || 'this subject' }}</strong>. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction @click="confirmDelete" class="bg-red-600 hover:bg-red-700 text-white">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    <!-- (Optional) extra custom actions slot could go here if you add one later -->
  </div>
</td>

            </tr>

            <tr v-if="loading">
              <td colspan="9" class="px-4 py-6 text-center text-sm text-gray-500">Loading…</td>
            </tr>
            <tr v-if="!loading && subjects.length === 0">
              <td colspan="9" class="px-4 py-6 text-center text-sm text-gray-500">No subjects found</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pagination -->
    <div class="flex items-center justify-between px-5 py-2">
      <div class="flex items-center gap-2">
        <button
          class="px-3 h-9 rounded-md border text-sm bg-white hover:bg-gray-50 disabled:opacity-50"
          :disabled="meta.current_page === 1 || loading"
          @click="fetchSubjects(meta.current_page - 1)"
        >Prev</button>

        <button class="min-w-[36px] h-9 px-3 rounded-md text-sm font-semibold text-white bg-blue-600" disabled>
          {{ meta.current_page }}
        </button>

        <button
          class="px-3 h-9 rounded-md border text-sm bg-white hover:bg-gray-50 disabled:opacity-50"
          :disabled="meta.current_page >= totalPages || loading"
          @click="fetchSubjects(meta.current_page + 1)"
        >Next</button>
      </div>

      <div class="flex items-center gap-2">
        <select
          v-model.number="pageSize"
          class="rounded-md border border-gray-300 px-2 py-1.5 bg-white"
          @change="onChangePageSize"
        >
          <option :value="10">10</option>
          <option :value="25">25</option>
          <option :value="50">50</option>
          <option :value="100">100</option>
        </select>
      </div>
    </div>

    <div class="px-5 text-sm text-gray-700">
      Showing {{ meta.from || 0 }} to {{ meta.to || 0 }} of {{ meta.total || 0 }} subjects
    </div>

    <!-- MODALS -->
    <AddSubject v-model="openAdd" @created="onCreated" />
    <ViewSubject
  v-model="openView"
  :subject="activeSubject"
  @edit="onEditFromView"     
  @updated="onUpdated"       
/>

<EditSubject
  v-model="openEdit"
  :subject="activeSubject"
  @updated="onUpdated"       
/>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick, watch } from 'vue'
import api from '@/stores/apis/axios' // ← use the tokenified axios instance
import { Plus, Download, Search, Eye, Edit, Trash2, X, Pencil } from 'lucide-vue-next'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

import AddSubject from '@/components/admins/subject/AddSubject.vue'
import ViewSubject from '@/components/admins/subject/ViewSubject.vue'
import EditSubject from '@/components/admins/subject/EditSubject.vue'

/* ===== API base (only used for non-auth things like file names) ===== */
const BASE  = (import.meta.env.VITE_API_BASE_URL || '{{base_url}}').replace(/\/+$/, '')

/* ===== state ===== */
const loading = ref(false)
const exporting = ref(false)
const subjects = ref([])
const meta = ref({ current_page: 1, from: 0, to: 0, total: 0, per_page: 25, last_page: 1 })
const selectedIds = ref([])
const search = ref('')
const pageSize = ref(25)

/* Filters (client-side) */
const filters = ref({ department_id: '', program_id: '', credit: '', total_hours: '' })
const filterHours = ref('')

/* delete dialog */
const subjectToDelete = ref(null)
const deletingIds = ref(new Set())

/* reference data */
const loadingRefData = ref(false)
const departments = ref([])  // {id, name}
const programs = ref([])     // {id, name, department_id}
const deptMap = ref(new Map())
const programMap = ref(new Map())

/* departments that actually have at least one program */
const deptIdsWithPrograms = computed(() => {
  const set = new Set()
  for (const p of programs.value) {
    const d = Number(p.department_id)
    if (Number.isFinite(d)) set.add(d)
  }
  return set
})
const departmentsWithPrograms = computed(() =>
  departments.value.filter(d => deptIdsWithPrograms.value.has(Number(d.id)))
)

/* Program options: only when a department is selected */
const filteredProgramOptions = computed(() => {
  if (!filters.value.department_id) return []
  const dep = String(filters.value.department_id)
  return programs.value.filter(p => String(p.department_id ?? '') === dep)
})

/* modals */
const openAdd = ref(false)
const openView = ref(false)
const openEdit = ref(false)
const activeSubject = ref({})

/* ===== helpers ===== */
function formatCredit (n) {
  const num = Number(n ?? 0)
  if (!Number.isFinite(num)) return '0.00'
  if (Number.isInteger(num)) return num.toFixed(2)
  const hundred = Math.round((num % 1) * 100)
  if (hundred === 50) return (Math.floor(num) + 0.5).toString()
  return num.toFixed(2).replace(/\.?0+$/, '')
}
function formatHour (v) {
  const n = Number(v ?? 0)
  if (!Number.isFinite(n)) return '0'
  return n % 1 === 0 ? String(n) : n.toFixed(2).replace(/\.00$/, '')
}

/* Prefer name embedded on the subject (after edit emit), then fall back to maps */
function departmentNameFromSubject (s) {
  const inline = s.department_name ?? s.department?.department_name ?? s.department?.name
  if (inline) return inline

  let depId = s.department_id ?? s.departmentId ?? s.department?.id
  if (!depId) {
    const pid = s.program_id ?? s.programId ?? s.program?.id
    if (pid) depId = programMap.value.get(String(pid))?.department_id ?? null
  }
  if (!depId) return '-'
  return deptMap.value.get(String(depId))?.name ?? `#${depId}`
}

function programNameFromSubject (s) {
  const inline = s.program_name ?? s.program?.program_name ?? s.program?.name
  if (inline) return inline
  const pid = s.program_id ?? s.programId ?? s.program?.id
  if (!pid) return '-'
  return programMap.value.get(String(pid))?.name ?? `#${pid}`
}

function departmentName (id) {
  return deptMap.value.get(String(id))?.name ?? id
}
function programName (id) {
  return programMap.value.get(String(id))?.name ?? id
}
const approxEq = (a, b, eps = 1e-9) => Math.abs(Number(a) - Number(b)) <= eps
const hasClientFilters = () =>
  !!(filters.value.department_id ||
     filters.value.program_id ||
     (filters.value.credit !== '' && filters.value.credit != null) ||
     (filters.value.total_hours !== '' && filters.value.total_hours != null))

/* filter chips visibility */
const hasActiveFilters = computed(() =>
  !!(
    (search.value && search.value.trim()) ||
    filters.value.department_id ||
    filters.value.program_id ||
    (filters.value.credit !== '' && filters.value.credit != null) ||
    (filters.value.total_hours !== '' && filters.value.total_hours != null)
  )
)

/* ===== reference data ===== */
async function fetchRefData () {
  loadingRefData.value = true
  try {
    const [{ data: dres }, { data: pres }] = await Promise.all([
      api.get('/managements/get_all_department'),
      api.get('/managements/get_all_program'),
    ])

    const dlist = Array.isArray(dres?.all_department) ? dres.all_department : []
    departments.value = dlist.map(d => ({ id: Number(d.id), name: String(d.department_name) }))
    deptMap.value = new Map(departments.value.map(d => [String(d.id), d]))

    const plist = Array.isArray(pres?.programs) ? pres.programs : []
    programs.value = plist.map(p => ({
      id: Number(p.id),
      name: String(p.program_name),
      department_id: p.department_id,
    }))
    programMap.value = new Map(programs.value.map(p => [String(p.id), p]))

    if (filters.value.department_id && filters.value.program_id) {
      const ok = programs.value.some(p =>
        String(p.id) === String(filters.value.program_id) &&
        String(p.department_id) === String(filters.value.department_id)
      )
      if (!ok) filters.value.program_id = ''
    }
  } catch (e) {
    console.error('Failed to load departments/programs', e)
    departments.value = []
    programs.value = []
    deptMap.value = new Map()
    programMap.value = new Map()
  } finally {
    loadingRefData.value = false
  }
}
function onDeptFilterChange () {
  if (filters.value.program_id) {
    const p = programMap.value.get(String(filters.value.program_id))
    if (!p || String(p.department_id ?? '') !== String(filters.value.department_id ?? '')) {
      filters.value.program_id = ''
    }
  }
  fetchSubjects(1)
}

/* ===== subjects data ===== */
const MAX_PAGES_TO_PULL = 50

async function fetchOnePage(page, q) {
  const isSearch = !!(q && q.trim())
  const url = isSearch
    ? '/managements/search_paginate_subjects'
    : '/managements/get_all_subjects'

  const params = { page }
  if (isSearch) params.search = q.trim()

  const { data } = await api.get(url, { params })
  const p = data?.subjects || {}
  const rows = Array.isArray(p.data) ? p.data : []
  const meta = {
    current_page: p.current_page ?? page,
    from: p.from ?? (rows.length ? 1 : 0),
    to: p.to ?? rows.length,
    total: p.total ?? rows.length,
    per_page: p.per_page ?? rows.length,
    last_page: p.last_page ?? 1,
  }
  return { rows, meta }
}

async function fetchSubjects (page = 1) {
  loading.value = true
  try {
    const q = (search.value || '').trim()

    const first = await fetchOnePage(page, q)
    let rows = first.rows
    let serverMeta = first.meta

    if (hasClientFilters()) {
      const all = [...rows]
      const lastPage = Number(serverMeta.last_page || 1)
      const limit = Math.min(lastPage, MAX_PAGES_TO_PULL)
      for (let p = 1; p <= limit; p++) {
        if (p === page) continue
        const more = await fetchOnePage(p, q)
        all.push(...more.rows)
      }
      rows = all
    }

    const normalized = rows.map(r => {
      const code = r.subject_code ?? r.code ?? r.subjectCode ?? r.course_code
      const name = r.subject_name ?? r.name ?? r.title ?? r.subject ?? r.subjectName
      const totalHours = r.total_hours ?? r.total_hour ?? r.totalTime ?? r.totalHours ?? 0
      const practiceHours = r.practice_hours ?? r.practice_hour ?? r.practiceTime ?? r.practiceHours ?? 0

      const pid = r.program_id ?? r.programId ?? r.program?.id ?? null
      let did = r.department_id ?? r.departmentId ?? r.department?.id ?? null
      if (!did && pid) {
        const pm = programMap.value.get(String(pid))
        if (pm) did = pm.department_id ?? null
      }

      return {
        ...r,
        subject_code: code || '',
        subject_name: name || '',
        program_id: pid,
        department_id: did,
        total_hours: totalHours,
        practice_hours: practiceHours,
        __code: code || '-',
        __name: name || '-',
      }
    })

    // Client-side filters
    let list = normalized
    if (filters.value.department_id) {
      const wanted = String(filters.value.department_id)
      list = list.filter(r => String(r.department_id ?? '') === wanted)
    }
    if (filters.value.program_id) {
      const wanted = String(filters.value.program_id)
      list = list.filter(r => String(r.program_id ?? '') === wanted)
    }
    if (filters.value.credit !== '' && filters.value.credit != null) {
      list = list.filter(r => approxEq(r.credit, filters.value.credit))
    }
    if (filters.value.total_hours !== '' && filters.value.total_hours != null) {
      list = list.filter(r => approxEq(r.total_hours, filters.value.total_hours))
    }

    // Client search fallback
    if (q) {
      const ql = q.toLowerCase()
      list = list.filter(r => {
        const hay = [
          r.__code,
          r.__name,
          r.description,
          programNameFromSubject(r),
          departmentNameFromSubject(r),
        ].map(x => String(x || '').toLowerCase()).join(' ')
        return hay.includes(ql)
      })
    }

    // Pagination
    if (hasClientFilters()) {
      const start = (page - 1) * pageSize.value
      const end = start + pageSize.value
      subjects.value = list.slice(start, end)
      const total = list.length
      meta.value = {
        current_page: page,
        from: total ? start + 1 : 0,
        to: Math.min(end, total),
        total,
        per_page: pageSize.value,
        last_page: Math.max(1, Math.ceil(total / pageSize.value)),
      }
    } else {
      subjects.value = list
      meta.value = {
        current_page: serverMeta.current_page ?? page,
        from: serverMeta.from ?? ((page - 1) * (serverMeta.per_page || pageSize.value) + 1),
        to: serverMeta.to ?? ((page - 1) * (serverMeta.per_page || pageSize.value) + list.length),
        total: serverMeta.total ?? list.length,
        per_page: serverMeta.per_page ?? pageSize.value,
        last_page: serverMeta.last_page ?? Math.max(1, Math.ceil((serverMeta.total ?? list.length) / (serverMeta.per_page ?? pageSize.value))),
      }
    }

    selectedIds.value = []
  } catch (e) {
    console.error('Failed to load subjects', e)
    subjects.value = []
    meta.value = { current_page: 1, from: 0, to: 0, total: 0, per_page: pageSize.value, last_page: 1 }
  } finally {
    loading.value = false
  }
}

/* ---- EXPORT ---- */
async function exportData () {
  if (exporting.value) return
  exporting.value = true
  try {
    const q = (search.value || '').trim()
    const params = {}
    if (q) params.search = q

    // use api instance so token is sent
    const { data } = await api.get('/managements/export_subjects', { params, responseType: 'blob' })
    if (!(data instanceof Blob)) throw new Error('No file returned')
    const blob = new Blob([data], { type: 'text/csv;charset=utf-8;' })
    const dl = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = dl
    a.download = `subjects-${new Date().toISOString().slice(0,16).replace(/[:T]/g,'')}.csv`
    a.click()
    window.URL.revokeObjectURL(dl)
  } catch (e) {
    console.warn('Export endpoint not available yet.', e)
    alert('Export is not available yet on the server.')
  } finally {
    exporting.value = false
  }
}

/* Pagination */
const totalPages = computed(() => {
  const per = Number(meta.value.per_page || pageSize.value || 10)
  const total = Number(meta.value.total || 0)
  return Math.max(1, Math.ceil(total / per))
})
function onChangePageSize () {
  meta.value.per_page = pageSize.value
  fetchSubjects(1)
}

/* Delete */
async function confirmDelete () {
  const s = subjectToDelete.value
  if (!s) return
  try {
    deletingIds.value.add(s.id)
    await api.delete(`/managements/remove_subject/${s.id}`)
    await fetchSubjects(meta.value.current_page)
  } catch (e) {
    console.error('Delete failed', e)
    alert('Failed to delete subject')
  } finally {
    deletingIds.value.delete(s.id)
    subjectToDelete.value = null
  }
}

/* misc */
function toggleSelectAll (e) {
  selectedIds.value = e.target.checked ? subjects.value.map(s => s.id) : []
}
let debounceTimer
function debouncedFetch () { clearTimeout(debounceTimer); debounceTimer = setTimeout(() => fetchSubjects(1), 300) }
function openAddModal () { openAdd.value = true }
function onCreated () { fetchSubjects(1) }
function viewSubject (s) { activeSubject.value = { ...s }; nextTick(() => { openView.value = true }) }
function editSubject (s) { activeSubject.value = { ...s }; nextTick(() => { openEdit.value = true }) }

/* total hours input watcher */
let timeDebounce
watch(filterHours, (val) => {
  clearTimeout(timeDebounce)
  timeDebounce = setTimeout(() => {
    const isEmpty = val === '' || val == null || (typeof val === 'string' && val.trim() === '')
    if (isEmpty) {
      filters.value.total_hours = ''
      fetchSubjects(1)
      return
    }
    const parsed = typeof val === 'number' ? val : parseFloat(String(val))
    filters.value.total_hours = (Number.isFinite(parsed) && parsed >= 0) ? parsed : ''
    fetchSubjects(1)
  }, 250)
})

function clearFilter (key) {
  if (key === 'search') { search.value = ''; debouncedFetch(); return }
  if (key === 'department_id') filters.value.department_id = ''
  if (key === 'program_id') filters.value.program_id = ''
  if (key === 'credit') filters.value.credit = ''
  if (key === 'total_hours') { filters.value.total_hours = ''; filterHours.value = '' }
  fetchSubjects(1)
}
function clearAllFilters () {
  search.value = ''
  filters.value = { department_id: '', program_id: '', credit: '', total_hours: '' }
  filterHours.value = ''
  fetchSubjects(1)
}

/* init */
onMounted(async () => {
  await fetchRefData()
  fetchSubjects(1)
})
function onEditFromView (s) {
  activeSubject.value = { ...(s || activeSubject.value) }
  openView.value = false
  nextTick(() => { openEdit.value = true })
}
/* After edit: patch current list immediately so Program/Department names update */
function onUpdated (updated) {
  if (!updated) { fetchSubjects(meta.value.current_page); return }

  // enrich with names so the row shows friendly labels right away
  const pid = updated.program_id ?? updated.programId ?? updated.program?.id
  if (pid) {
    const pm = programMap.value.get(String(pid))
    if (pm) {
      updated.program_name = pm.name
      updated.program = { ...(updated.program || {}), id: pm.id, name: pm.name, department_id: pm.department_id }
      // also backfill department if needed
      if (!updated.department_id && pm.department_id) updated.department_id = pm.department_id
    }
  }
  const did = updated.department_id ?? updated.departmentId ?? updated.department?.id
  if (did) {
    const dm = deptMap.value.get(String(did))
    if (dm) {
      updated.department_name = dm.name
      updated.department = { ...(updated.department || {}), id: dm.id, name: dm.name }
    }
  }

  // patch current page row
  const idx = subjects.value.findIndex(s => Number(s.id) === Number(updated.id))
  if (idx !== -1) {
    subjects.value[idx] = { ...subjects.value[idx], ...updated }
  }

  // keep currently open modal subject in sync
  activeSubject.value = { ...activeSubject.value, ...updated }
}


// function onEditFromView (s) {
//   activeSubject.value = { ...(s || activeSubject.value) }
//   openView.value = false
//   nextTick(() => { openEdit.value = true })
// }
</script>
