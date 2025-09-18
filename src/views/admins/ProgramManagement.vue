<!-- /src/pages/admins/program/ProgramIndex.vue -->
<template>
  <div class="p-6">
    <!-- Header -->
    <div class="w-full flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div class="flex flex-row gap-x-2 md:w-[40%]">
        <Building class="text-2xl mt-1 font-semibold" />
        <div class="text-2xl font-semibold">Program</div>
      </div>

      <!-- Tools -->
      <div class="w-full flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div class="flex flex-wrap items-center gap-2 flex-1">
          <input
            v-model="searchTerm"
            type="text"
            placeholder="Search program…"
            class="h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-[#235AA6] w-56"
          />

          <select
            v-model="filterDeptId"
            @change="applyFiltersToList"
            class="h-10 rounded-xl border px-3 outline-none bg-white focus:ring-2 focus:ring-[#235AA6] min-w-[14rem]"
            :disabled="loadingDepartments"
            title="Filter by department"
          >
            <option value="">All departments</option>
            <option v-for="d in departments" :key="d.id" :value="String(d.id)">
              {{ d.department_name || d.name }}
            </option>
          </select>

          <button
            v-if="hasAnyFilter"
            @click="resetAll"
            class="h-10 inline-flex items-center gap-2 rounded-xl bg-gray-100 px-3 text-gray-900 font-semibold shadow hover:bg-gray-200"
            title="Clear search & filters"
          >
            Clear
          </button>
        </div>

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

    <!-- List -->
    <Accordion type="single" collapsible v-model="accordionOpen" class="w-full mt-3 space-y-2">
      <AccordionItem v-for="item in accordionItems" :key="item.value" :value="item.value">
        <div class="rounded-lg border border-black overflow-hidden bg-white">
          <AccordionTrigger class="group flex w-full items-center justify-between px-3 py-2 [&>svg]:hidden">
            <div class="text-2xl font-semibold">
              {{ item.title }}
              <span class="text-sm text-gray-500 ml-2">(#{{ item.programId }})</span>
            </div>

            <div class="flex items-center gap-2">
              <!-- Delete whole program -->
              <AlertDialog>
                <AlertDialogTrigger as-child>
                  <button
                    @click.stop="programToDelete = item.programId"
                    :disabled="deletingIds.has(item.programId)"
                    class="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 px-2.5 py-1.5 transition-colors"
                    :title="deletingIds.has(item.programId) ? 'Deleting…' : 'Delete program'"
                  >
                    <Trash2 class="h-4 w-4" />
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
                    <AlertDialogAction @click="confirmDeleteProgram">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <!-- Edit program -->
              <button
                @click.stop="openEditFor(item.baseProgram)"
                class="inline-flex items-center justify-center rounded-md border border-blue-200 text-blue-600 hover:bg-blue-50 px-2.5 py-1.5 transition-colors"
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
                  <TableHead><div class="text-center">Department</div></TableHead>
                  <TableHead><div class="text-right mr-8">Action</div></TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                <TableRow v-for="row in item.rows" :key="row.rowKey">
                  <TableCell>
                    <div class="flex items-center gap-2 ml-3">
                      <Checkbox v-model:checked="checked" />
                      <span>#{{ item.programId }}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div class="text-center">{{ row.departmentName || '—' }}</div>
                  </TableCell>

                  <TableCell class="text-right">
                    <div class="flex gap-2 justify-end mr-5">
                      <!-- Unassign department (not provided by the current API) -->
                      <AlertDialog>
                        <AlertDialogTrigger as-child>
                          <button
                            :disabled="rowDeletingIds.has(row.departmentId)"
                            @click.stop="notifyUnassignUnsupported"
                            class="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 px-2.5 py-1.5 transition-colors"
                            :title="'Remove department from program'"
                          >
                            <Trash2 class="h-4 w-4" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Not Available</AlertDialogTitle>
                            <AlertDialogDescription>
                              The current API doesn’t support detaching a department from a program. Please add an endpoint if you want this action here.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Close</AlertDialogCancel>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>

                <TableRow v-if="!item.rows.length">
                  <TableCell colspan="3">
                    <div class="text-center text-sm text-gray-500 py-4">No departments linked to this program.</div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </AccordionContent>
        </div>
      </AccordionItem>
    </Accordion>
  </div>

  <!-- Create -->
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

  <!-- Update -->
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
</template>

<script setup>
import { ref, onMounted, computed, watch, onBeforeUnmount } from 'vue'
import axios from 'axios'
import AddProgramModal from '@/components/admins/program/AddProgramModal.vue'
import { Building, ChevronDown, Pencil, Plus, X,Eye ,Trash2} from 'lucide-vue-next'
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

// Configure your bases (adjust to your env as needed)
const API_BASE = '/api'          // {{base_url}}
const API_BASE_TABLES = '/api'   // {{base_url2}}

const S = v => String(v ?? '')

/* ---------- state ---------- */
const openCreate = ref(false)
const openEdit = ref(false)
const checked = ref(false)

/* programs */
const allPrograms = ref([])     // normalized array
const programs = ref([])

/* simple dept lookup built from list results */
const deptIndex = ref(new Map())  // Map<deptId(string), {id, department_name,...}>

/* accordion controlled value */
const accordionOpen = ref('')  // '' = closed

/* delete / unassign state */
const deletingIds = ref(new Set())
const rowDeletingIds = ref(new Set())
const programToDelete = ref(null)
// kept for UI parity
const deptToUnassign = ref(null)
const editingProgram = ref(null)

/* search/filter */
const searchTerm = ref('')
const searching = ref(false)

/* departments dropdown */
const departments = ref([])        // [{id, department_name}]
const loadingDepartments = ref(false)

/* derived: departments attached to each program (1 row per program) */
const departmentsByProgram = ref(new Map()) // Map<programId, [{id,name}]>

/* single dropdown filter */
const filterDeptId = ref('')

const hasAnyFilter = computed(() => !!(searchTerm.value.trim() || filterDeptId.value))

/* -------- Helpers to normalize data shapes -------- */
function buildDeptIndexFromPrograms(list) {
  const map = new Map(deptIndex.value) // keep what we already know
  for (const p of list) {
    const d = p?.department
    if (d?.id) {
      const id = S(d.id)
      if (!map.has(id)) {
        map.set(id, { id, department_name: d.department_name, ...d })
      }
    }
  }
  deptIndex.value = map
  // refresh dropdown options (unique, sorted by name)
  const arr = Array.from(map.values())
    .sort((a,b) => (a.department_name||'').localeCompare(b.department_name||''))
  departments.value = arr
}

function normalizePrograms(list) {
  // Make sure objects have consistent keys
  return (list || []).map(p => ({
    id: p.id,
    program_name: p.program_name,
    degree_level: p.degree_level,
    duration_years: p.duration_years,
    department_id: p.department_id ?? p.department?.id ?? null,
    sub_department_id: p.sub_department_id ?? null,
    // carry the nested dept if present (from list/filter endpoints)
    department: p.department ?? null,
  }))
}

function rebuildDepartmentsByProgram() {
  const map = new Map()
  for (const p of programs.value) {
    const pid = S(p.id)
    let name = '—'
    let deptId = null
    if (p.department && p.department.department_name) {
      name = p.department.department_name
      deptId = S(p.department.id)
    } else if (p.department_id && deptIndex.value.has(S(p.department_id))) {
      name = deptIndex.value.get(S(p.department_id)).department_name || '—'
      deptId = S(p.department_id)
    }
    const rows = deptId ? [{ id: deptId, name }] : []
    map.set(pid, rows)
  }
  departmentsByProgram.value = map
}

/* live search (debounced to server) */
const SEARCH_DEBOUNCE_MS = 300
let searchTimeout = null
watch(searchTerm, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => applyFiltersToList(), SEARCH_DEBOUNCE_MS)
})
onBeforeUnmount(() => clearTimeout(searchTimeout))

/* -------- API calls -------- */
async function apiListAllPrograms() {
  const { data } = await axios.get(`${API_BASE_TABLES}/managements/get_all_program`)
  return normalizePrograms(data?.programs || [])
}

async function apiListProgramsByDepartment(deptId) {
  const { data } = await axios.get(
    `${API_BASE_TABLES}/managements/get_program_by`,
    { params: { department_id: deptId } }
  )
  return normalizePrograms(data?.programs || [])
}

async function apiSearchPrograms(q) {
  const { data } = await axios.get(
    `${API_BASE}/managements/search_paginate_program`,
    { params: { search: q } }
  )
  // search returns pagination wrapper { programs: { data: [...] } }
  const list = data?.programs?.data || []
  return normalizePrograms(list)
}

async function apiDeleteProgram(id) {
  await axios.delete(`${API_BASE}/managements/remove_program/${id}`)
}

/* -------- Fetch + apply filters -------- */
async function fetchCatalog(initial = false) {
  // Always start by loading the "all programs" list (seeds deptIndex and dropdown)
  const list = await apiListAllPrograms()
  allPrograms.value = list
  programs.value = list
  buildDeptIndexFromPrograms(list)
  rebuildDepartmentsByProgram()

  // Open first item on initial load
  if (initial) {
    accordionOpen.value = programs.value.length ? `program-${programs.value[0].id}` : ''
  }
}

async function applyFiltersToList() {
  const q = searchTerm.value.trim()
  const deptId = S(filterDeptId.value || '')

  searching.value = true
  try {
    // 4 cases:
    // 1) search + filter: search server, then client-filter by department_id
    // 2) search only: search server
    // 3) filter only: server filter endpoint
    // 4) none: list all
    let list = []
    if (q && deptId) {
      list = await apiSearchPrograms(q)
      list = list.filter(p => S(p.department_id) === deptId)
    } else if (q && !deptId) {
      list = await apiSearchPrograms(q)
    } else if (!q && deptId) {
      list = await apiListProgramsByDepartment(deptId)
    } else {
      list = await apiListAllPrograms()
    }

    // update indices, then UI maps
    buildDeptIndexFromPrograms(list)
    programs.value = list
    rebuildDepartmentsByProgram()
  } catch (e) {
    console.error('applyFiltersToList failed:', e)
  } finally {
    searching.value = false
  }
}

/* manual search button (optional, kept for parity) */
async function doSearch(){ await applyFiltersToList() }

/* clear */
async function resetAll(){
  searchTerm.value = ''
  filterDeptId.value = ''
  await fetchCatalog()
}

/* accordion rows computed for UI */
const accordionItems = computed(() =>
  programs.value.map(p => {
    const pid = S(p.id)
    const deptList = departmentsByProgram.value.get(pid) || []
    const rows = deptList.map(d => ({
      rowKey: `${pid}-${d.id}`,
      departmentId: S(d.id),
      departmentName: d.name || ''
    }))
    return {
      value: `program-${pid}`,
      title: p.program_name || '—',
      programId: pid,
      baseProgram: p,
      rows
    }
  })
)

/* program delete */
async function confirmDeleteProgram() {
  if (!programToDelete.value) return
  const id = programToDelete.value
  try {
    const set = new Set(deletingIds.value); set.add(id); deletingIds.value = set
    await apiDeleteProgram(id)
    await applyFiltersToList() // keep current filters in place after delete
  } catch (err) {
    alert(err?.response?.data?.message || err?.message || 'Delete failed. Check console for details.')
    console.error('❌ Program delete failed:', err)
  } finally {
    const set = new Set(deletingIds.value); set.delete(id); deletingIds.value = set
    programToDelete.value = null
  }
}

/* unassign department: not supported by provided API */
function notifyUnassignUnsupported () {
  alert('Detaching a department from a program is not supported by the current API.')
}

/* OPEN EDIT */
async function openEditFor(p) {
  // If you later expose a "get by id" endpoint, you can fetch it here.
  editingProgram.value = { ...p }
  openEdit.value = true
}

function onCreated(newProgram){
  fetchCatalog()
  openCreate.value = false
  if (newProgram?.id) accordionOpen.value = `program-${newProgram.id}`
}
async function onUpdated(){
  await applyFiltersToList()
  openEdit.value = false
}

/* mount */
onMounted(async () => {
  loadingDepartments.value = true
  try {
    await fetchCatalog(true) // initial load also seeds dropdown from server data
  } finally {
    loadingDepartments.value = false
  }
})
</script>
