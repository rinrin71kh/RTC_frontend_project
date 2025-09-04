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

        <!-- Department -->
        <div class="relative mt-7">
          <select
            v-model="filters.department_id"
            @change="fetchSubjects(1)"
            class="rounded-lg border border-gray-300 px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            :disabled="loadingDepartments"
          >
            <option value="">Department</option>
            <option v-for="d in departments" :key="d.id" :value="String(d.id)">{{ d.name }}</option>
          </select>
        </div>

        <!-- Credit -->
        <div class="relative mt-7">
          <select
            v-model.number="filters.credit"
            @change="fetchSubjects(1)"
            class="rounded-lg border border-gray-300 px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Credit</option>
            <option v-for="n in [1,2,3,4,5,6]" :key="n" :value="n">{{ formatCredit(n) }}</option>
          </select>
        </div>

        <!-- Total Time filter (Hours or H:M:S) -->
        <div class="relative">
          <div class="flex items-center justify-between mb-1">
            <span class="text-sm text-gray-700">Total Time</span>
            <div class="flex items-center gap-1 text-xs">
              <button
                type="button"
                class="px-2 py-1 rounded border"
                :class="filterTimeMode==='h' ? 'bg-gray-100' : 'bg-white'"
                @click="setTimeMode('h')"
              >Hours</button>
              <button
                type="button"
                class="px-2 py-1 rounded border"
                :class="filterTimeMode==='hms' ? 'bg-gray-100' : 'bg-white'"
                @click="setTimeMode('hms')"
              >H:M:S</button>
            </div>
          </div>

          <!-- Hours (decimal) -->
          <div v-if="filterTimeMode==='h'" class="flex items-center gap-2">
            <input
              v-model.number="filterHoursDecimal"
              type="number" min="0" step="0.25"
              placeholder="e.g., 1.5"
              class="w-40 rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- H:M:S -->
          <div v-else class="flex items-center gap-2">
            <input
              v-model.number="fH"
              type="number" min="0"
              placeholder="h"
              class="w-20 rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span>:</span>
            <input
              v-model.number="fM"
              type="number" min="0" max="59"
              placeholder="m"
              class="w-20 rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span>:</span>
            <input
              v-model.number="fS"
              type="number" min="0" max="59"
              placeholder="s"
              class="w-20 rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <p v-if="filters.total_hours !== '' && filters.total_hours != null" class="mt-1 text-xs text-gray-500">
            Filtering by <strong>{{ filters.total_hours }}</strong> minutes.
          </p>
        </div>
      </div>

      <!-- Active filter chips -->
      <div v-if="hasActiveFilters" class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-gray-600">Filters:</span>

        <!-- Search chip -->
        <button
          v-if="search && search.trim()"
          class="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs"
          @click="clearFilter('search')"
        >
          Search: “{{ search }}”
          <X class="w-3 h-3" />
        </button>

        <!-- Department -->
        <button
          v-if="filters.department_id"
          class="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs"
          @click="clearFilter('department_id')"
        >
          Dept: {{ departmentName(filters.department_id) }}
          <X class="w-3 h-3" />
        </button>

        <!-- Credit -->
        <button
          v-if="filters.credit !== '' && filters.credit != null"
          class="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs"
          @click="clearFilter('credit')"
        >
          Credit: {{ formatCredit(filters.credit) }}
          <X class="w-3 h-3" />
        </button>

        <!-- Total time -->
        <button
          v-if="filters.total_hours !== '' && filters.total_hours != null"
          class="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs"
          @click="clearFilter('total_hours')"
        >
          Total: {{ filters.total_hours }} min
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

              <td class="px-4 py-3 text-sm">{{ formatHourish(s.total_hours) }}</td>
              <td class="px-4 py-3 text-sm">{{ formatHourish(s.practice_hours) }}</td>

              <td class="px-4 py-3 text-sm">{{ departmentNameFromSubject(s) }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <button @click="viewSubject(s)" class="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50" title="View">
                    <Eye class="w-4 h-4" />
                  </button>
                  <button @click="editSubject(s)" class="text-yellow-600 hover:text-yellow-800 p-1 rounded hover:bg-yellow-50" title="Edit">
                    <Edit class="w-4 h-4" />
                  </button>

                  <AlertDialog>
                    <AlertDialogTrigger as-child>
                      <button
                        @click.stop="subjectToDelete = s"
                        :disabled="deletingIds.has(s.id)"
                        class="inline-flex h-8 w-8 items-center justify-center rounded bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                        :title="deletingIds.has(s.id) ? 'Deleting…' : 'Delete subject'"
                      >
                        <Trash2 class="w-4 h-4" />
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
                        <AlertDialogAction @click="confirmDelete">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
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
    <ViewSubject v-model="openView" :subject="activeSubject" @edit="onEditFromView" />
    <EditSubject v-model="openEdit" :subject="activeSubject" @updated="onUpdated" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick, watch } from 'vue'
import { Plus, Download, Search, Eye, Edit, Trash2, X } from 'lucide-vue-next'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

import AddSubject from '@/components/admins/subject/AddSubject.vue'
import ViewSubject from '@/components/admins/subject/ViewSubject.vue'
import EditSubject from '@/components/admins/subject/EditSubject.vue'
import SubjectCRUD from '@/stores/apis/SubjectCRUD.js'

/* state */
const loading = ref(false)
const exporting = ref(false)
const subjects = ref([])
const meta = ref({ current_page: 1, from: 0, to: 0, total: 0, per_page: 25, last_page: 1 })
const selectedIds = ref([])
const search = ref('')
const pageSize = ref(25)

/* Filters */
const filters = ref({ department_id: '', credit: '', total_hours: '' })

/* Total time filter mode + inputs */
const filterTimeMode = ref('h') // 'h' | 'hms'
const filterHoursDecimal = ref('')
const fH = ref(''); const fM = ref(''); const fS = ref('')

function setTimeMode(mode) {
  filterTimeMode.value = mode
}

/* delete dialog */
const subjectToDelete = ref(null)
const deletingIds = ref(new Set())

/* departments & sub-departments */
const loadingDepartments = ref(false)
const departments = ref([])
const subDepartments = ref([])
const deptMap = ref(new Map())
const subDeptMap = ref(new Map())

/* modals */
const openAdd = ref(false)
const openView = ref(false)
const openEdit = ref(false)
const activeSubject = ref({})

/* formatting helpers */
function formatCredit (n) {
  const num = Number(n ?? 0)
  if (!Number.isFinite(num)) return '0.00'
  if (Number.isInteger(num)) return num.toFixed(2)
  const hundred = Math.round((num % 1) * 100)
  if (hundred === 50) return (Math.floor(num) + 0.5).toString()
  return num.toFixed(2).replace(/\.?0+$/, '')
}
function formatHourish (v) {
  const n = Number(v ?? 0)
  if (!Number.isFinite(n) || n <= 0) return '0'
  if (Number.isInteger(n) && n >= 24) {
    const h = Math.floor(n / 60)
    const m = n % 60
    if (h && m) return `${h}h${m}mn`
    if (h) return `${h}h`
    return `${m}mn`
  }
  const h = Math.floor(n)
  const m = Math.round((n - h) * 60)
  if (h && m) return `${h}h${m}mn`
  if (h) return `${h}h`
  return `${m}mn`
}

/* load depts + sub-depts */
async function fetchDepartments () {
  loadingDepartments.value = true
  try {
    const [resDept, resSub] = await Promise.all([
      SubjectCRUD.getAllDepartments(),
      SubjectCRUD.getAllSubDepartments()
    ])
    departments.value = resDept?.success && Array.isArray(resDept.data) ? resDept.data : []
    deptMap.value = new Map(departments.value.map(d => [String(d.id), d]))
    subDepartments.value = resSub?.success && Array.isArray(resSub.data) ? resSub.data : []
    subDeptMap.value = new Map(subDepartments.value.map(sd => [String(sd.id), sd]))
  } finally {
    loadingDepartments.value = false
  }
}
function departmentNameFromSubject (s) {
  const subId = s.sub_department_id ?? s.subDepartmentId
  const sd = subDeptMap.value.get(String(subId))
  const depId = s.department_id ?? s.departmentId ?? sd?.department_id ?? sd?.departmentId
  if (!depId) return '-'
  return deptMap.value.get(String(depId))?.name ?? '-'
}
function departmentName (id) {
  return deptMap.value.get(String(id))?.name ?? id
}

/* active chips visibility */
const hasActiveFilters = computed(() =>
  !!(
    (search.value && search.value.trim()) ||
    filters.value.department_id ||
    (filters.value.credit !== '' && filters.value.credit != null) ||
    (filters.value.total_hours !== '' && filters.value.total_hours != null)
  )
)

/* data */
async function fetchSubjects (page = 1) {
  loading.value = true
  try {
    const serverParams = {
      page,
      per_page: pageSize.value,
      _page: page,
      _limit: pageSize.value,
      ...(search.value.trim() ? { q: search.value.trim() } : {}),
      ...(filters.value.credit !== '' && filters.value.credit != null ? { credit: filters.value.credit } : {}),
      ...(filters.value.total_hours !== '' && filters.value.total_hours != null
        ? { totalHours: filters.value.total_hours, total_hours: filters.value.total_hours }
        : {}),
    }

    // department is client-side filter
    const hasDeptFilter = !!filters.value.department_id
    if (hasDeptFilter) {
      serverParams._page = 1
      serverParams._limit = 10000
    }

    const res = await SubjectCRUD.getSubjects(serverParams)
    let rows = Array.isArray(res.data) ? res.data : []

    if (hasDeptFilter) {
      const wantedDeptId = String(filters.value.department_id)
      rows = rows.filter(r => {
        const sd = subDeptMap.value.get(String(r.subDepartmentId ?? r.sub_department_id))
        const depId = String(sd?.departmentId ?? sd?.department_id ?? r.departmentId ?? r.department_id ?? '')
        return depId && depId === wantedDeptId
      })
    }

    const normalized = rows.map(r => {
      const code = r.subject_code ?? r.code ?? r.subjectCode ?? r.course_code
      const name = r.subject_name ?? r.name ?? r.title ?? r.subject ?? r.subjectName
      const totalMinutes = r.total_hours ?? r.total_hour ?? r.totalTime ?? r.totalHours ?? 0
      const practiceMinutes = r.practice_hours ?? r.practice_hour ?? r.practiceTime ?? r.practiceHours ?? 0
      return {
        ...r,
        subject_code: code || '',
        subject_name: name || '',
        program_id: r.program_id ?? r.programId ?? r.program?.id ?? null,
        sub_department_id: r.sub_department_id ?? r.subDepartmentId ?? r.subDepartment?.id ?? null,
        department_id: r.department_id ?? r.departmentId ?? r.department?.id ?? null,
        total_hours: totalMinutes,
        practice_hours: practiceMinutes,
        __code: code || '-',
        __name: name || '-',
      }
    })

    // client-side search fallback (code/name/desc/department)
    let list = normalized
    const q = (search.value || '').trim().toLowerCase()
    if (q) {
      list = list.filter(r => {
        const hay = [
          r.__code,
          r.__name,
          r.description,
          departmentNameFromSubject(r)
        ].map(x => String(x || '').toLowerCase()).join(' ')
        return hay.includes(q)
      })
    }

    if (hasDeptFilter) {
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
      const m = res.meta || {}
      meta.value = {
        current_page: m.current_page ?? page,
        from: m.from ?? ((page - 1) * pageSize.value + 1),
        to: m.to ?? ((page - 1) * pageSize.value + list.length),
        total: m.total ?? list.length,
        per_page: m.per_page ?? pageSize.value,
        last_page: m.last_page ?? Math.max(1, Math.ceil((m.total ?? list.length) / (m.per_page ?? pageSize.value))),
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
    const res = await SubjectCRUD.exportSubjectsCSV({
      ...(search.value.trim() ? { q: search.value.trim() } : {}),
      ...(filters.value.credit !== '' && filters.value.credit != null ? { credit: filters.value.credit } : {}),
      ...(filters.value.total_hours !== '' && filters.value.total_hours != null ? { totalHours: filters.value.total_hours } : {}),
    })
    if (!res.success) alert(res.message || 'Export failed. Please try again.')
  } catch (e) {
    console.error('Export failed', e)
    alert('Export failed. Please try again.')
  } finally {
    exporting.value = false
  }
}

/* pagination */
const totalPages = computed(() => {
  const per = Number(meta.value.per_page || pageSize.value || 10)
  const total = Number(meta.value.total || 0)
  return Math.max(1, Math.ceil(total / per))
})
function onChangePageSize () {
  meta.value.per_page = pageSize.value
  fetchSubjects(1)
}

/* delete */
async function confirmDelete () {
  const s = subjectToDelete.value
  if (!s) return
  try {
    deletingIds.value.add(s.id)
    const res = await SubjectCRUD.deleteSubject(s.id)
    if (!res.success) alert(res.message || 'Failed to delete subject')
    await fetchSubjects(meta.value.current_page)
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

/* ----- Total time auto-apply ----- */
let timeDebounce
function applyTotalTimeAuto () {
  clearTimeout(timeDebounce)
  timeDebounce = setTimeout(() => {
    let minutes = ''
    if (filterTimeMode.value === 'h') {
      const h = Number(filterHoursDecimal.value)
      if (Number.isFinite(h) && h >= 0) minutes = Math.round(h * 60)
    } else {
      const H = Math.max(0, Number(fH.value) || 0)
      let M = Math.max(0, Number(fM.value) || 0)
      let S = Math.max(0, Number(fS.value) || 0)
      if (M > 59) M = 59
      if (S > 59) S = 59
      minutes = H * 60 + M + Math.floor(S / 60)
    }
    filters.value.total_hours = minutes === '' ? '' : minutes
    fetchSubjects(1)
  }, 250)
}
watch([filterHoursDecimal, fH, fM, fS, filterTimeMode], applyTotalTimeAuto)

/* filter chips */
function clearFilter (key) {
  if (key === 'search') { search.value = ''; debouncedFetch(); return }
  if (key === 'department_id') filters.value.department_id = ''
  if (key === 'credit') filters.value.credit = ''
  if (key === 'total_hours') {
    filters.value.total_hours = ''
    filterHoursDecimal.value = ''
    fH.value = ''; fM.value = ''; fS.value = ''
  }
  fetchSubjects(1)
}
function clearAllFilters () {
  search.value = ''
  filters.value = { department_id: '', credit: '', total_hours: '' }
  filterHoursDecimal.value = ''
  fH.value = ''; fM.value = ''; fS.value = ''
  fetchSubjects(1)
}

/* init */
onMounted(async () => {
  await fetchDepartments()
  fetchSubjects(1)
})
function onUpdated () {
  fetchSubjects(meta.value.current_page)
}
function onEditFromView (s) {
  activeSubject.value = { ...(s || activeSubject.value) }
  openView.value = false
  nextTick(() => { openEdit.value = true })
}
</script>
