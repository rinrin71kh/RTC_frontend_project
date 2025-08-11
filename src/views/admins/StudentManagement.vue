<template>
  <div class="flex flex-col gap-4 py-5">
    <!-- Top bar -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between px-5">
      <!-- Search -->
      <div class="relative max-w-md w-full">
        <input v-model="search" type="text" placeholder="Search"
          class="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500" />
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M21 21l-4.35-4.35M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
          </svg>
        </span>
      </div>

      <!-- Button -->
      <div class="flex gap-3">
        <button @click="openAdd"
          class="self-start md:self-auto inline-flex items-center gap-2 rounded-lg bg-[#235AA6] text-white px-4 py-2.5 transition">
          <Plus />
          Add Student
        </button>

        <!-- Export -->
        <button @click="exportCsv"
          class="self-start md:self-auto inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 transition">
          <Download />
          Export
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap items-center gap-3 px-5">
      <div v-for="f in filterDefs" :key="f.key" class="relative">
        <!-- pill as trigger -->
        <button type="button"
          class="inline-flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-2 py-1.5 cursor-pointer hover:bg-gray-50"
          @click="toggleDropdown(f.key)">
          <span class="text-sm font-bold">
            {{ filters[f.key] === 'All' ? f.label : filters[f.key] }}

          </span>
          <ChevronDown class="transition-transform duration-200" :class="{ 'rotate-180': activeDropdown === f.key }" />
        </button>

        <!-- dropdown menu -->
        <div v-if="activeDropdown === f.key"
          class="absolute left-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
          <ul class="py-1 max-h-60 overflow-auto">
            <li v-for="opt in f.options" :key="opt">
              <button type="button" class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                @click="selectOption(f.key, opt)">
                {{ opt }}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <button @click="clearFilters" class="ml-auto text-sm text-gray-600 hover:text-gray-900">
        Clear
      </button>
    </div>


    <!-- Table -->
    <div class="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr class="text-xs uppercase text-gray-500">
            <th class="w-10 px-3 py-3">
              <input type="checkbox" v-model="selectAll" @change="toggleSelectAll" />
            </th>
            <th class="px-3 py-3 text-left font-medium">ID</th>
            <th class="px-3 py-3 text-left font-medium">Fullname</th>
            <th class="px-3 py-3 text-left font-medium">Last/Firstname</th>
            <th class="px-3 py-3 text-left font-medium">Date of Birth</th>
            <th class="px-3 py-3 text-left font-medium">Gender</th>
            <th class="px-3 py-3 text-left font-medium">Department</th>
            <th class="px-3 py-3 text-left font-medium">Section</th>
            <th class="px-3 py-3 text-left font-medium">Grade</th>
            <th class="px-3 py-3 text-left font-medium">Action</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-gray-100 text-sm">
          <tr v-for="row in pagedRows" :key="row.id" class="hover:bg-gray-50">
            <td class="px-3 py-3">
              <input type="checkbox" v-model="selectedIds" :value="row.id" />
            </td>
            <td class="px-3 py-3 text-gray-700">
              <span class="font-medium text-gray-700">#{{ row.id }}</span>
            </td>
            <td class="px-3 py-3 text-gray-700">{{ row.fullname }}</td>
            <td class="px-3 py-3 text-gray-700">{{ row.lastname }} {{ row.firstname }}</td>
            <td class="px-3 py-3 text-gray-700">{{ row.dob }}</td>
            <td class="px-3 py-3 text-gray-700">{{ row.gender }}</td>
            <td class="px-3 py-3 text-gray-700">{{ row.department }}</td>
            <td class="px-3 py-3 text-gray-700">{{ row.section }}</td>
            <td class="px-3 py-3 text-gray-700">
              <span class="inline-flex items-center gap-1">
                <span class="text-xs text-gray-500">{{ row.gradeCount }} time</span>
                <span class="rounded-md bg-blue-50 text-blue-600 text-xs px-2 py-0.5">{{ row.grade }}</span>
              </span>
            </td>
            <td class="px-3 py-3 text-gray-700">
              <div class="flex items-center gap-2">
                <button
                  class="inline-flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 px-2.5 py-1.5"
                  title="View" @click="view(row)">
                  <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 5c-7 0-10 7-10 7s3 7 10 7 10-7 10-7-3-7-10-7Zm0 12a5 5 0 1 1 0-10 5 5 0 0 1 0 10Z" />
                  </svg>
                </button>
                <button
                  class="inline-flex items-center justify-center rounded-md border border-blue-200 text-blue-600 hover:bg-blue-50 px-2.5 py-1.5"
                  title="Edit" @click="edit(row)">
                  <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Zm2 2h-.5v-.5l9.6-9.6.5.5-9.6 9.6Z" />
                    <path
                      d="M20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83Z" />
                  </svg>
                </button>
                <button
                  class="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 px-2.5 py-1.5"
                  title="Delete" @click="remove(row)">
                  <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="currentColor">
                    <path
                      d="M9 3h6a1 1 0 0 1 1 1v1h4a1 1 0 1 1 0 2h-1v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7H4a1 1 0 1 1 0-2h4V4a1 1 0 0 1 1-1Zm1 4a1 1 0 1 0-2 0v10a1 1 0 1 0 2 0V7Zm6 0a1 1 0 1 0-2 0v10a1 1 0 1 0 2 0V7Z" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="!pagedRows.length">
            <td colspan="10" class="px-3 py-12 text-center text-gray-500">
              No students found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="flex items-center justify-center gap-2">
      <div class="text-sm text-gray-600">
        Showing <span class="font-medium">{{ pageStart + 1 }}</span>–<span class="font-medium">{{ pageEnd }}</span>
        of <span class="font-medium">{{ filteredRows.length }}</span>
      </div>

      <div class="flex items-center gap-1">
        <button
          class="min-w-9 h-9 px-3 rounded-lg bg-white border border-gray-300 text-gray-700 disabled:opacity-50 hover:bg-gray-50"
          :disabled="page === 1" @click="page = 1">«</button>
        <button
          class="min-w-9 h-9 px-3 rounded-lg bg-white border border-gray-300 text-gray-700 disabled:opacity-50 hover:bg-gray-50"
          :disabled="page === 1" @click="page--">Prev</button>

        <button v-for="n in pagesToShow" :key="n" class="min-w-9 h-9 px-3 rounded-lg text-sm"
          :class="n === page ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'"
          @click="page = n">
          {{ n }}
        </button>

        <button
          class="min-w-9 h-9 px-3 rounded-lg bg-white border border-gray-300 text-gray-700 disabled:opacity-50 hover:bg-gray-50"
          :disabled="page === totalPages" @click="page++">Next</button>
        <button
          class="min-w-9 h-9 px-3 rounded-lg bg-white border border-gray-300 text-gray-700 disabled:opacity-50 hover:bg-gray-50"
          :disabled="page === totalPages" @click="page = totalPages">»</button>

        <select v-model.number="pageSize" class="ml-2 rounded-lg border border-gray-300 text-sm px-2 py-1.5">
          <option :value="10">10</option>
          <option :value="25">25</option>
          <option :value="50">50</option>
        </select>
      </div>
    </div>

    <!-- Add Student Modal -->
    <AddStudentModal :showAdd="showAddModal" :rows="rows" :filterDefs="filterDefs" @close="closeAddModal" />
  </div>
</template>

<script setup>
import { ChevronDown, Download, Plus } from 'lucide-vue-next'
import { ref, reactive, computed, watch } from 'vue'
import AddStudentModal from '@/components/admins/AddStudentModal.vue'

/** ------- Fake data (replace with API) ------- */
const rows = ref(
  Array.from({ length: 53 }).map((_, i) => ({
    id: String(109833 + i),
    fullname: 'Piseth',
    firstname: 'Aba',
    lastname: 'ABA',
    dob: new Date(2023, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28)).toLocaleDateString(),
    gender: Math.random() > 0.5 ? 'M' : 'F',
    department: 'ITC',
    section: ['RTC', 'RTA', 'RTB'][Math.floor(Math.random() * 3)],
    gradeCount: 1,
    grade: ['A', 'B', 'C'][Math.floor(Math.random() * 3)],
  }))
)

/** ------- Search + Filters ------- */
/** ------- Search + Filters ------- */
const search = ref('')

// Add Student Modal state
const showAddModal = ref(false)

const openAdd = () => {
  showAddModal.value = true
}

const closeAddModal = () => {
  showAddModal.value = false
}

const activeDropdown = ref(null)
const toggleDropdown = (key) => {
  activeDropdown.value = activeDropdown.value === key ? null : key
}
const selectOption = (key, val) => {
  filters[key] = val
  activeDropdown.value = null
}

// 1) Define filterDefs first
const filterDefs = [
  { key: 'academicYear', label: 'Academic Year', options: ['All', '2022-2023', '2023-2024', '2024-2025'] },
  { key: 'department', label: 'Department', options: ['All', 'ITC', 'Business', 'Arts'] },
  { key: 'section', label: 'Section', options: ['All', 'RTC', 'RTA', 'RTB'] },
  { key: 'origin', label: 'Origin', options: ['All', 'Local', 'International'] },
  { key: 'gender', label: 'Gender', options: ['All', 'M', 'F'] },
  { key: 'grade', label: 'Grade', options: ['All', 'A', 'B', 'C', 'D', 'F'] },
  { key: 'promotion', label: 'Promotion', options: ['All', 'Promoted', 'Repeat'] },
  { key: 'shift', label: 'Shift', options: ['All', 'Morning', 'Afternoon', 'Evening'] },
  { key: 'scoreRange', label: 'Score Range', options: ['All', '90-100', '80-89', '70-79', '<70'] },
  { key: 'passfail', label: 'Pass/Fail', options: ['All', 'Pass', 'Fail'] },
]

// 2) Now safe to read filterDefs
const getCurrentAcademicYear = () => {
  const ay = filterDefs.find(f => f.key === 'academicYear')
  const years = (ay?.options || []).filter(o => o !== 'All')
  return years.length ? years[years.length - 1] : 'All'
}

// 3) Init filters
const filters = reactive({
  academicYear: getCurrentAcademicYear(), // e.g. "2024-2025"
  department: 'All',
  section: 'All',
  origin: 'All',
  gender: 'All',
  grade: 'All',
  promotion: 'All',
  shift: 'All',
  scoreRange: 'All',
  passfail: 'All',
})

// 4) Keep AY on clear
function clearFilters() {
  Object.assign(filters, {
    academicYear: getCurrentAcademicYear(),
    department: 'All',
    section: 'All',
    origin: 'All',
    gender: 'All',
    grade: 'All',
    promotion: 'All',
    shift: 'All',
    scoreRange: 'All',
    passfail: 'All',
  })
  search.value = ''
}



/** ------- Selection ------- */
const selectedIds = ref([])
const selectAll = ref(false)
function toggleSelectAll() {
  if (selectAll.value) selectedIds.value = filteredRows.value.map(r => r.id)
  else selectedIds.value = []
}

/** ------- Filtering / Searching ------- */
const filteredRows = computed(() => {
  let list = rows.value

  const q = search.value.trim().toLowerCase()
  if (q) {
    list = list.filter(r =>
      r.id.toLowerCase().includes(q) ||
      r.fullname.toLowerCase().includes(q) ||
      r.firstname.toLowerCase().includes(q) ||
      r.lastname.toLowerCase().includes(q) ||
      r.department.toLowerCase().includes(q)
    )
  }

  if (filters.section !== 'All') list = list.filter(r => r.section === filters.section)
  if (filters.gender !== 'All') list = list.filter(r => r.gender === filters.gender)
  if (filters.grade !== 'All') list = list.filter(r => r.grade === filters.grade)

  return list
})

/** ------- Pagination ------- */
const page = ref(1)
const pageSize = ref(25)
const totalPages = computed(() => Math.max(1, Math.ceil(filteredRows.value.length / pageSize.value)))
const pageStart = computed(() => (page.value - 1) * pageSize.value)
const pageEnd = computed(() => Math.min(filteredRows.value.length, pageStart.value + pageSize.value))
const pagedRows = computed(() => filteredRows.value.slice(pageStart.value, pageEnd.value))
const pagesToShow = computed(() => {
  const range = []
  const max = totalPages.value
  const cur = page.value
  const start = Math.max(1, cur - 2)
  const end = Math.min(max, cur + 2)
  for (let n = start; n <= end; n++) range.push(n)
  return range
})
watch([filteredRows, pageSize], () => { page.value = 1 })

/** ------- Actions ------- */
function view(row) { console.log('view', row) }
function edit(row) { console.log('edit', row) }
function remove(row) { rows.value = rows.value.filter(r => r.id !== row.id) }
function exportCsv() {
  const header = ['ID', 'Fullname', 'Last/Firstname', 'DOB', 'Gender', 'Department', 'Section', 'Grade Count', 'Grade']
  const body = filteredRows.value.map(r => [r.id, r.fullname, `${r.lastname} ${r.firstname}`, r.dob, r.gender, r.department, r.section, r.gradeCount, r.grade])
  const csv = [header, ...body].map(r => r.map(x => `"${String(x).replaceAll('"', '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'students.csv'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
@media (max-width: 768px) {
  table {
    font-size: 12px;
  }
}
</style>
