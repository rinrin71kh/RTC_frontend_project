<template>
  <div class="p-6">
    <!-- Header -->
    <div class="w-full flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div class="flex flex-row gap-x-2 md:w-[40%]">
        <Building class="text-2xl mt-1 font-semibold" />
        <div class="text-2xl font-semibold">Program</div>
      </div>

      <!-- Tools row -->
      <div class="flex flex-col gap-2 md:flex-row md:items-center">
        <div class="flex flex-wrap items-center gap-2">
          <input
            v-model="searchTerm"
            @keyup.enter="doSearch"
            type="text"
            placeholder="Search program…"
            class="h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-[#235AA6] w-56"
          />
          <button
            @click="doSearch"
            :disabled="searching"
            class="h-10 inline-flex items-center gap-2 rounded-xl border px-3 text-gray-900 font-semibold
                   hover:bg-gray-50 active:bg-gray-100 disabled:opacity-60"
            title="Search programs"
          >
            <span v-if="searching" class="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></span>
            <span v-else>Search</span>
          </button>

          <button
            @click="openFilter = true; seedTempFilters()"
            class="h-10 inline-flex items-center gap-2 rounded-xl bg-gray-200 px-3 text-gray-900 font-semibold shadow hover:bg-gray-300"
            title="Filters"
          >
            <Filter class="h-4 w-4" />
            <span>Filters</span>
            <span
              v-if="activeFilterCount"
              class="ml-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#235AA6] px-1 text-xs text-white"
            >{{ activeFilterCount }}</span>
          </button>

          <button
            v-if="hasAnyFilter"
            @click="resetAll"
            class="h-10 inline-flex items-center gap-2 rounded-xl bg-gray-100 px-3 text-gray-900 font-semibold shadow hover:bg-gray-200"
            title="Clear search & filters"
          >
            Clear
          </button>
        </div>

        <!-- Create -->
        <button
          type="button"
          @click="openCreate = true"
          class="shrink-0 whitespace-nowrap inline-flex h-10 items-center gap-2 rounded-xl bg-[#235AA6] px-4 text-white font-semibold shadow
                hover:bg-[#1f4f93] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#235AA6]"
        >
          <Plus class="h-4 w-4" />
          <span class="text-sm">Create Program</span>
          <ChevronDown class="h-4 w-4" />
        </button>
      </div>
    </div>

    <!-- Active filter chips -->
    <div v-if="hasAnyFilter" class="mt-2 flex flex-wrap gap-2">
      <span v-if="searchTerm" class="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-sm">
        Search: “{{ searchTerm }}”
        <button @click="clearSearch" class="ml-1 rounded hover:bg-gray-100"><X class="h-3 w-3" /></button>
      </span>

      <span v-if="filterDeptId" class="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-sm">
        Dept: {{ deptNameById(filterDeptId) || '—' }}
        <button @click="clearDeptFilter" class="ml-1 rounded hover:bg-gray-100"><X class="h-3 w-3" /></button>
      </span>

      <span v-if="filterSubDeptId" class="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-sm">
        Sub: {{ subNameById(filterSubDeptId) || '—' }}
        <button @click="clearSubFilter" class="ml-1 rounded hover:bg-gray-100"><X class="h-3 w-3" /></button>
      </span>
    </div>

    <!-- One accordion per program -->
    <Accordion type="single" collapsible :default-value="defaultValue" class="w-full mt-3 space-y-2">
      <AccordionItem
        v-for="item in accordionItems"
        :key="item.value"
        :value="item.value"
      >
        <div class="rounded-lg border border-black overflow-hidden bg-white">
          <AccordionTrigger class="group flex w-full items-center justify-between px-3 py-2 [&>svg]:hidden">
            <div class="text-2xl font-semibold">
              {{ item.title }}
              <span class="text-sm text-gray-500 ml-2">(#{{ item.programId }})</span>
            </div>

            <div class="flex items-center gap-2">
              <!-- Header delete -->
              <AlertDialog>
                <AlertDialogTrigger as-child>
                  <button
                    @click.stop="programToDelete = item.programId"
                    :disabled="deletingIds.has(item.programId)"
                    class="inline-flex h-8 w-8 items-center justify-center rounded bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                    :title="deletingIds.has(item.programId) ? 'Deleting…' : 'Delete program'"
                  >
                    <X class="h-4 w-4" />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Program</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will delete the entire program. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction @click="confirmDelete">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <!-- Header edit -->
              <button
                @click.stop="openEditFor(item.baseProgram)"
                class="inline-flex h-8 w-8 items-center justify-center rounded bg-blue-500 text-white hover:bg-blue-600"
                title="Edit program"
              >
                <Pencil class="h-4 w-4" />
              </button>

              <ChevronDown class="h-5 w-5 transition-transform group-data-[state=open]:rotate-180" />
            </div>
          </AccordionTrigger>

          <AccordionContent class="p-0">
            <Table class="w-full">
              <TableHeader class="bg-gray-300">
                <TableRow>
                  <TableHead>
                    <div class="flex items-center gap-2 ml-3">
                      <Checkbox v-model:checked="checked" />
                      <span>ID</span>
                    </div>
                  </TableHead>
                  <TableHead><div class="text-center">Sub-department(s)</div></TableHead>
                  <TableHead><div class="text-center">Department(s)</div></TableHead>
                  <TableHead><div class="text-right mr-8">Action</div></TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                <!-- one row per department for this program -->
                <TableRow
                  v-for="row in item.rows"
                  :key="row.rowKey"
                >
                  <TableCell>
                    <div class="flex items-center gap-2 ml-3">
                      <Checkbox v-model:checked="checked" />
                      <span>#{{ item.programId }}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div class="text-center">
                      <span v-if="row.subNames && row.subNames.length">
                        {{ compactNames(row.subNames) }}
                      </span>
                      <span v-else>—</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div class="text-center">{{ row.departmentName || '—' }}</div>
                  </TableCell>

                  <TableCell class="text-right">
                    <div class="flex gap-2 justify-end mr-5">
                      <!-- Row delete (still deletes the whole program) -->
                      <AlertDialog>
                        <AlertDialogTrigger as-child>
                          <button
                            :disabled="deletingIds.has(item.programId)"
                            @click.stop="programToDelete = item.programId"
                            class="inline-flex h-8 w-8 items-center justify-center rounded bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                            :title="deletingIds.has(item.programId) ? 'Deleting…' : 'Delete program'"
                          >
                            <X class="h-4 w-4" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Program</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will delete the entire program. This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction @click="confirmDelete">Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <!-- Row edit -->
                      <button
                        class="inline-flex h-8 w-8 items-center justify-center rounded bg-blue-500 text-white hover:bg-blue-600"
                        @click="openEditFor(item.baseProgram)"
                        title="Edit program"
                      >
                        <Pencil class="h-4 w-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </AccordionContent>
        </div>
      </AccordionItem>
    </Accordion>
  </div>

  <!-- Create dialog -->
  <Dialog v-model:open="openCreate">
    <DialogContent class="max-w-none w-[80vw] sm:w-[80vw] sm:!max-w-[1000px] rounded-sm p-0">
      <div class="flex flex-col h-[85vh] bg-gray-50 rounded-sm overflow-hidden">
        <div class="sticky top-0 z-10 bg-white border-b rounded-t-sm flex items-center justify-between px-6 py-4">
          <button @click="openCreate = false" class="p-1 rounded hover:bg-gray-100" aria-label="Close">
            <X class="w-5 h-5" />
          </button>
          <DialogHeader class="p-0">
            <DialogTitle>Create Program</DialogTitle>
          </DialogHeader>
          <div class="w-5"></div>
        </div>
        <div class="flex-1 overflow-y-auto px-6 py-4">
          <AddProgramModal @success="onCreated" />
        </div>
      </div>
    </DialogContent>
  </Dialog>

  <!-- Update dialog -->
  <Dialog v-model:open="openEdit">
    <DialogContent class="max-w-none w-[80vw] sm:w-[80vw] sm:!max-w-[1000px] rounded-sm p-0">
      <div class="flex flex-col bg-gray-50 rounded-sm overflow-hidden max-h-[85vh]">
        <div class="sticky top-0 z-10 bg-white border-b rounded-t-sm flex items-center justify-between px-6 py-4">
          <button @click="openEdit = false" class="p-1 rounded hover:bg-gray-100" aria-label="Close">
            <X class="w-5 h-5" />
          </button>
          <DialogHeader class="p-0">
            <DialogTitle>Edit Program</DialogTitle>
          </DialogHeader>
          <div class="w-5"></div>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-4">
          <UpdateProgramModal
            v-if="editingProgram"
            :program="editingProgram"
            @success="onUpdated"
            @cancel="openEdit = false"
          />
        </div>
      </div>
    </DialogContent>
  </Dialog>

  <!-- Filter dialog -->
  <Dialog v-model:open="openFilter">
    <DialogContent class="max-w-none w-[90vw] sm:w-[500px] rounded-sm p-0">
      <div class="flex flex-col bg-gray-50 rounded-sm overflow-hidden">
        <div class="sticky top-0 z-10 bg-white border-b rounded-t-sm flex items-center justify-between px-4 py-3">
          <button @click="openFilter = false" class="p-1 rounded hover:bg-gray-100" aria-label="Close">
            <X class="w-5 h-5" />
          </button>
          <DialogHeader class="p-0"><DialogTitle>Filters</DialogTitle></DialogHeader>
          <div class="w-5"></div>
        </div>

        <div class="px-4 py-4 space-y-4">
          <div class="flex flex-col">
            <label class="text-sm font-medium mb-1">Department</label>
            <select
              v-model="tempFilterDeptId"
              @change="loadTempSubs"
              class="rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-[#235AA6] bg-white"
              :disabled="loadingDepartments"
            >
              <option value="">All departments</option>
              <option v-for="d in departments" :key="d.id" :value="String(d.id)">
                {{ d.department_name || d.name }}
              </option>
            </select>
          </div>

          <div class="flex flex-col" v-if="tempFilterDeptId">
            <label class="text-sm font-medium mb-1">Sub-department</label>
            <select
              v-model="tempFilterSubDeptId"
              class="rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-[#235AA6] bg-white"
              :disabled="loadingSubDepartments"
            >
              <option value="">All sub-departments</option>
              <option v-for="s in tempSubOptions" :key="s.id" :value="String(s.id)">
                {{ s.name }}
              </option>
            </select>
          </div>
        </div>

        <div class="border-t bg-white px-4 py-3 flex justify-between">
          <button
            class="rounded-xl bg-gray-100 px-4 py-2 font-semibold hover:bg-gray-200"
            @click="tempFilterDeptId = ''; tempFilterSubDeptId = ''"
          >
            Clear
          </button>
          <div class="flex gap-2">
            <button
              class="rounded-xl bg-gray-100 px-4 py-2 font-semibold hover:bg-gray-200"
              @click="openFilter = false"
            >
              Cancel
            </button>
            <button
              class="rounded-xl bg-[#235AA6] px-4 py-2 text-white font-semibold shadow"
              @click="applyTempFilters"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>

<script setup>
import { ref, onMounted, computed, watch, onBeforeUnmount } from 'vue'
import axios from 'axios'
import AddProgramModal from '@/components/admins/program/AddProgramModal.vue'
import { Building, ChevronDown, Pencil, Plus, X, Filter } from 'lucide-vue-next'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import UpdateProgramModal from '@/components/admins/program/UpdateProgramModal.vue'
import ProgramCRUD from '@/stores/apis/ProgramCRUD.js'

const defaultValue = ref('')
const openCreate = ref(false)
const openEdit = ref(false)
const checked = ref(false)

const allPrograms = ref([])
const programs = ref([])

const deletingIds = ref(new Set())
const programToDelete = ref(null)
const editingProgram = ref(null)

/* search/filter */
const searchTerm = ref('')
const searching = ref(false)

/* resources from JSON server */
const departments = ref([])
const deptMap = ref(new Map())              // id -> department
const subDepts = ref([])
const subDeptMap = ref(new Map())           // id -> subDept
const progSubLinks = ref([])                // [{ programId, subDepartmentId }]

/* derived relations */
const departmentsByProgram = ref(new Map()) // programId -> [departments]
const subDeptsByProgram = ref(new Map())    // programId -> [subDepartments]

/* filter dialog */
const subDepsByDept = ref(new Map())
const loadingDepartments = ref(false)
const loadingSubDepartments = ref(false)
const filterDeptId = ref('')
const filterSubDeptId = ref('')
const openFilter = ref(false)
const tempFilterDeptId = ref('')
const tempFilterSubDeptId = ref('')

const activeFilterCount = computed(() =>
  (searchTerm.value ? 1 : 0) + (filterDeptId.value ? 1 : 0) + (filterSubDeptId.value ? 1 : 0)
)
const hasAnyFilter = computed(() => activeFilterCount.value > 0)

/* load everything needed to render */
async function fetchCatalog () {
  const [progRes, deptRes, subRes, linkRes] = await Promise.all([
    ProgramCRUD.listAll(),
    ProgramCRUD.listDepartments(),
    ProgramCRUD.listSubDepartments(),
    ProgramCRUD.listProgramSubDepartments(),
  ])

  programs.value = allPrograms.value = progRes.success ? progRes.data : []

  departments.value = (deptRes.success ? deptRes.data : []).map(d => ({ ...d, id: String(d.id) }))
  deptMap.value = new Map(departments.value.map(d => [String(d.id), d]))

  subDepts.value = (subRes.success ? subRes.data : []).map(s => ({ ...s, id: String(s.id), departmentId: String(s.departmentId) }))
  subDeptMap.value = new Map(subDepts.value.map(s => [String(s.id), s]))

  progSubLinks.value = (linkRes.success ? linkRes.data : []).map(r => ({
    programId: String(r.programId),
    subDepartmentId: String(r.subDepartmentId),
  }))

  buildDerivedRelations()
  applyFiltersToList()
}

function buildDerivedRelations () {
  // program -> departments
  const deptsByProg = new Map()
  for (const d of departments.value) {
    const pid = String(d.programId || '')
    if (!pid) continue
    if (!deptsByProg.has(pid)) deptsByProg.set(pid, [])
    deptsByProg.get(pid).push(d)
  }
  departmentsByProgram.value = deptsByProg

  // program -> subDepartments (via explicit relations; if none, fallback via its departments)
  const explicit = new Map()
  for (const rel of progSubLinks.value) {
    const pid = rel.programId
    const sub = subDeptMap.value.get(rel.subDepartmentId)
    if (!sub) continue
    if (!explicit.has(pid)) explicit.set(pid, [])
    explicit.get(pid).push(sub)
  }

  const fallback = new Map()
  for (const [pid, deptList] of deptsByProg.entries()) {
    const subs = []
    for (const d of deptList) {
      subs.push(...subDepts.value.filter(s => s.departmentId === String(d.id)))
    }
    fallback.set(pid, subs)
  }

  const result = new Map()
  for (const p of allPrograms.value) {
    const pid = String(p.id)
    const list = (explicit.get(pid) && explicit.get(pid).length) ? explicit.get(pid) : (fallback.get(pid) || [])
    // dedupe
    const seen = new Set()
    result.set(pid, list.filter(s => !seen.has(s.id) && seen.add(s.id)))
  }
  subDeptsByProgram.value = result
}

/* filters + search */
function applyFiltersToList () {
  let rows = [...allPrograms.value]

  if (filterDeptId.value) {
    const wanted = String(filterDeptId.value)
    rows = rows.filter(p => (departmentsByProgram.value.get(String(p.id)) || []).some(d => String(d.id) === wanted))
  }

  if (filterSubDeptId.value) {
    const sid = String(filterSubDeptId.value)
    rows = rows.filter(p => (subDeptsByProgram.value.get(String(p.id)) || []).some(sd => sd.id === sid))
  }

  const q = searchTerm.value.trim().toLowerCase()
  if (q) {
    rows = rows.filter(p => {
      const name = String(p.name ?? p.program_name ?? '').toLowerCase()
      const code = String(p.code ?? p.program_code ?? '').toLowerCase()
      return name.includes(q) || code.includes(q)
    })
  }

  programs.value = rows
  defaultValue.value = programs.value.length ? `program-${programs.value[0].id}` : ''
}

/* compact names helper: first 3 + “ … ” */
function compactNames (arr) {
  if (!arr || !arr.length) return ''
  const names = arr.slice(0, 3)
  const s = names.join(', ')
  return arr.length > 3 ? `${s}, …` : s
}

/* lookups for chips */
function deptNameById (id) {
  return deptMap.value.get(String(id))?.name || deptMap.value.get(String(id))?.department_name
}
function subNameById (id) {
  return subDeptMap.value.get(String(id))?.name
}

/* search UX */
async function doSearch() { searching.value = true; try { applyFiltersToList() } finally { searching.value = false } }
const SEARCH_DEBOUNCE_MS = 350
let searchTimeout = null
watch(searchTerm, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => applyFiltersToList(), SEARCH_DEBOUNCE_MS)
})
onBeforeUnmount(() => clearTimeout(searchTimeout))

/* filter dialog helpers (uses your admin endpoints to fetch options for a chosen dept) */
const tempSubOptions = computed(() => {
  const id = Number(tempFilterDeptId.value || 0)
  return id && subDepsByDept.value.get(id) ? subDepsByDept.value.get(id) : []
})
function seedTempFilters(){ tempFilterDeptId.value = filterDeptId.value || ''; tempFilterSubDeptId.value = filterSubDeptId.value || '' }
async function loadTempSubs(){
  tempFilterSubDeptId.value = ''
  const id = Number(tempFilterDeptId.value || 0)
  if (!id) return
  loadingSubDepartments.value = true
  try {
    const { data } = await axios.get('/api/managements/get_all_sub_department', { params: { department_id: id } })
    const arr = Array.isArray(data?.all_sub_departments) ? data.all_sub_departments : []
    subDepsByDept.value.set(id, arr)
  } finally { loadingSubDepartments.value = false }
}
async function applyTempFilters(){ filterDeptId.value = tempFilterDeptId.value || ''; filterSubDeptId.value = tempFilterSubDeptId.value || ''; openFilter.value = false; applyFiltersToList() }
async function clearSearch(){ searchTerm.value = ''; applyFiltersToList() }
async function clearDeptFilter(){ filterDeptId.value = ''; filterSubDeptId.value = ''; applyFiltersToList() }
async function clearSubFilter(){ filterSubDeptId.value = ''; applyFiltersToList() }
async function resetAll(){ searchTerm.value=''; filterDeptId.value=''; filterSubDeptId.value=''; await fetchCatalog() }

/* Accordion binding: build rows per department */
const accordionItems = computed(() =>
  programs.value.map(p => {
    const pid = String(p.id)
    const deptList = departmentsByProgram.value.get(pid) || []
    const subsForProgram = subDeptsByProgram.value.get(pid) || []

    // One row per department; sub-depts filtered to that department
    const rows = (deptList.length ? deptList : [null]).map(d => {
      const subNames = (d
        ? subsForProgram.filter(s => s.departmentId === String(d.id))
        : subsForProgram
      ).map(s => s.name).filter(Boolean)

      return {
        rowKey: `${pid}-${d ? d.id : 'nodept'}`,
        departmentName: d ? (d.name || d.department_name) : (deptList[0]?.name || deptList[0]?.department_name || ''),
        subNames
      }
    })

    return {
      value: `program-${pid}`,
      title: p.name || p.program_name || '—',
      programId: pid,
      baseProgram: p,
      rows
    }
  })
)

/* DELETE via CRUD */
async function confirmDelete() {
  if (!programToDelete.value) return
  const id = programToDelete.value
  try {
    const set = new Set(deletingIds.value); set.add(id); deletingIds.value = set
    const { success, message } = await ProgramCRUD.delete(id)
    if (!success) throw new Error(message || 'Delete failed')
    await fetchCatalog()
  } catch (err) {
    alert(err?.message || 'Delete failed. Check console for details.')
    console.error('❌ Delete failed:', err)
  } finally {
    const set = new Set(deletingIds.value); set.delete(id); deletingIds.value = set
    programToDelete.value = null
  }
}

function openEditFor(p){ editingProgram.value = { ...p }; openEdit.value = true }
function onCreated(newProgram){ fetchCatalog(); openCreate.value = false; if (newProgram?.id) defaultValue.value = `program-${newProgram.id}` }
function onUpdated(){ fetchCatalog(); openEdit.value = false }

/* mount */
onMounted(async () => {
  // (optional) preload list for filter dialog labels
  try {
    loadingDepartments.value = true
    const res = await axios.get('/api/managements/get_all_department')
    const arr = Array.isArray(res?.data?.all_department) ? res.data.all_department : []
    departments.value = [...departments.value, ...arr.map(d => ({ ...d, id: String(d.id) }))] // merge labels if needed
  } finally {
    loadingDepartments.value = false
  }
  await fetchCatalog()
})
</script>
