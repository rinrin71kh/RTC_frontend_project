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
          class="inline-flex items-center gap-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5"
        >
          <Download class="w-4 h-4" /> Export
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="px-5 flex flex-col md:flex-row md:items-center gap-3">
      <div class="relative w-full md:max-w-xs">
        <input
          v-model="search"
          type="text"
          placeholder="Search"
          class="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
          @input="debouncedFetch()"
        />
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      </div>

      <div class="relative">
        <select
          v-model="filters.department_id"
          @change="fetchSubjects(1)"
          class="rounded-lg border border-gray-300 px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          :disabled="loadingDepartments"
        >
          <option value="">Department</option>
          <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
        </select>
      </div>

      <div class="relative">
        <select
          v-model="filters.credit"
          @change="fetchSubjects(1)"
          class="rounded-lg border border-gray-300 px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">Credit</option>
          <option v-for="n in [1,2,3,4,5,6]" :key="n" :value="n">{{ n }}</option>
        </select>
      </div>

      <div class="relative">
        <select
          v-model="filters.total_hours"
          @change="fetchSubjects(1)"
          class="rounded-lg border border-gray-300 px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">Total Time</option>
          <option :value="0">0</option>
          <option :value="15">15</option>
          <option :value="30">30</option>
          <option :value="45">45</option>
          <option :value="60">60</option>
        </select>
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
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Department</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="s in subjects" :key="s.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <input type="checkbox" v-model="selectedIds" :value="s.id" class="rounded border-gray-300" />
              </td>
              <td class="px-4 py-3 text-sm text-gray-900">{{ s.subject_code || '-' }}</td>
              <td class="px-4 py-3">
                <div class="text-sm font-medium text-gray-900">{{ s.subject_name }}</div>
                <div v-if="s.description" class="text-xs text-gray-500">{{ s.description }}</div>
              </td>
              <td class="px-4 py-3 text-sm">{{ s.credit ?? 0 }}</td>
              <td class="px-4 py-3 text-sm">{{ s.total_hours ?? 0 }}</td>
              <td class="px-4 py-3 text-sm">{{ s.practice_hours ?? 0 }}</td>
              <td class="px-4 py-3 text-sm">{{ departmentName(s.department_id) }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <button @click="viewSubject(s)" class="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50" title="View">
                    <Eye class="w-4 h-4" />
                  </button>
                  <button @click="editSubject(s)" class="text-yellow-600 hover:text-yellow-800 p-1 rounded hover:bg-yellow-50" title="Edit">
                    <Edit class="w-4 h-4" />
                  </button>
                  <button @click="deleteSubject(s)" class="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50" title="Delete">
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="loading">
              <td colspan="8" class="px-4 py-6 text-center text-sm text-gray-500">Loading…</td>
            </tr>
            <tr v-if="!loading && subjects.length === 0">
              <td colspan="8" class="px-4 py-6 text-center text-sm text-gray-500">No subjects found</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pagination -->
    <div class="flex items-center justify-center gap-2 px-5">
      <button
        class="px-2 py-1 rounded-md border text-sm bg-white hover:bg-gray-50 disabled:opacity-50"
        :disabled="meta.current_page === 1"
        @click="fetchSubjects(meta.current_page - 1)"
        aria-label="Previous page"
      >‹</button>

      <button
        v-for="page in visiblePages"
        :key="`p-${page}-${meta.current_page}`"
        @click="typeof page === 'number' && fetchSubjects(page)"
        class="min-w-[28px] h-8 px-2 rounded-md text-sm"
        :class="[
          page === meta.current_page ? 'text-blue-600 font-semibold' : 'text-gray-700 hover:bg-gray-100',
          page === '...' ? 'cursor-default' : ''
        ]"
        :disabled="page === '...'"
      >{{ page }}</button>

      <button
        class="px-2 py-1 rounded-md border text-sm bg-white hover:bg-gray-50 disabled:opacity-50"
        :disabled="meta.current_page === totalPages"
        @click="fetchSubjects(meta.current_page + 1)"
        aria-label="Next page"
      >›</button>
    </div>

    <!-- Footer summary -->
    <div class="px-5 text-sm text-gray-700">
      Showing {{ meta.from || 0 }} to {{ meta.to || 0 }} of {{ meta.total || 0 }} subjects
    </div>

    <!-- MODALS -->
    <AddSubject v-model="openAdd" @created="onCreated" />
    <ViewSubject v-model="openView" :subject="activeSubject" />
    <EditSubject v-model="openEdit" :subject="activeSubject" @updated="onUpdated" />

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { Plus, Download, Search, Eye, Edit, Trash2 } from 'lucide-vue-next'
import AddSubject from '@/components/admins/subject/AddSubject.vue'
import ViewSubject from '@/components/admins/subject/ViewSubject.vue'
import EditSubject from '@/components/admins/subject/EditSubject.vue'
import { nextTick } from 'vue'
/* state */
const loading = ref(false)
const subjects = ref([])
const meta = ref({ current_page: 1, from: 0, to: 0, total: 0, per_page: 10 })
const selectedIds = ref([])
const search = ref('')
const filters = ref({ department_id: '', credit: '', total_hours: '' })

/* departments */
const loadingDepartments = ref(false)
const departments = ref([])
const deptMap = ref(new Map())

/* modals */
const openAdd = ref(false)
const openView = ref(false)
const openEdit = ref(false)
const activeSubject = ref({}) 

/* depts */
async function fetchDepartments () {
  loadingDepartments.value = true
  try {
    const res = await axios.get('/api/managements/get_all_department')
    departments.value = Array.isArray(res?.data?.all_department) ? res.data.all_department : []
    deptMap.value = new Map(departments.value.map(d => [String(d.id), d]))
  } finally {
    loadingDepartments.value = false
  }
}
function departmentName (id) {
  if (!id && id !== 0) return '-'
  const d = deptMap.value.get(String(id))
  return d?.name ?? '-'
}

/* data */
async function fetchSubjects (page = 1) {
  loading.value = true
  try {
    const params = {
      page,
      ...(search.value.trim() ? { search: search.value.trim() } : {}),
      ...(filters.value.department_id ? { department_id: filters.value.department_id } : {}),
      ...(filters.value.credit ? { credit: filters.value.credit } : {}),
      ...(filters.value.total_hours !== '' && filters.value.total_hours != null
        ? { total_hours: filters.value.total_hours }
        : {})
    }
    const { data } = await axios.get('/api/managements/get_all_subjects', { params })
    const p = data?.subjects
    subjects.value = Array.isArray(p?.data) ? p.data : []
    meta.value = {
      current_page: p?.current_page ?? 1,
      from: p?.from ?? 0,
      to: p?.to ?? 0,
      total: p?.total ?? 0,
      per_page: p?.per_page ?? 10
    }
    selectedIds.value = []
  } catch (e) {
    console.error('Failed to load subjects', e)
    subjects.value = []
    meta.value = { current_page: 1, from: 0, to: 0, total: 0, per_page: 10 }
  } finally { loading.value = false }
}

/* pagination */
const totalPages = computed(() => {
  const per = Number(meta.value.per_page || 10)
  const total = Number(meta.value.total || 0)
  return Math.max(1, Math.ceil(total / per))
})
const visiblePages = computed(() => {
  const current = meta.value.current_page
  const total = totalPages.value
  const delta = 2
  const range = []
  const out = []
  let last
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) range.push(i)
  }
  for (const p of range) {
    if (last) {
      if (p - last === 2) out.push(last + 1)
      else if (p - last > 1) out.push('...')
    }
    out.push(p); last = p
  }
  return out
})

/* actions */
function toggleSelectAll (e) { selectedIds.value = e.target.checked ? subjects.value.map(s => s.id) : [] }
let debounceTimer
function debouncedFetch () { clearTimeout(debounceTimer); debounceTimer = setTimeout(() => fetchSubjects(1), 400) }
function openAddModal () { openAdd.value = true }
function onCreated () { fetchSubjects(1) }

function viewSubject (s) {
  activeSubject.value = { ...s }   // ensure it's a plain object
  nextTick(() => {                 // open after DOM queues the subject change
    openView.value = true
  })
}
function editSubject (s) {
  activeSubject.value = { ...s }
  nextTick(() => { openEdit.value = true })
}

function onUpdated () {
  fetchSubjects(meta.value.current_page) // refresh list
}
// function editSubject (s) { console.log('Edit subject:', s) }
function deleteSubject (s) {
  if (confirm(`Delete "${s.subject_name}"?`)) {
    console.log('Delete subject:', s.id)
    fetchSubjects(meta.value.current_page)
  }
}
function exportData () { console.log('Export subjects data') }

/* init */
onMounted(async () => { await fetchDepartments(); fetchSubjects(1) })
</script>
