<template>
  <div class="p-6">
    <!-- Header -->
    <div class="w-full flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div class="flex flex-row gap-x-2 md:w-[40%]">
        <Building class="text-2xl mt-1 font-semibold" />
        <div class="text-2xl font-semibold">Program</div>
      </div>

      <!-- Tools row (single line: search, dropdown, clear) + Create on the right -->
      <div class="w-full flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <!-- Left group -->
        <div class="flex flex-wrap items-center gap-2 flex-1">
          <!-- Search input (live) -->
          <input
            v-model="searchTerm"
            type="text"
            placeholder="Search program…"
            class="h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-[#235AA6] w-56"
          />

          <!-- Department dropdown (from json-server so it matches Edit) -->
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

    <!-- List -->
    <Accordion type="single" collapsible :default-value="defaultValue" class="w-full mt-3 space-y-2">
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
                    <AlertDialogAction @click="confirmDeleteProgram">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <!-- Edit program -->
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
                      <!-- Unassign department from program -->
                      <AlertDialog>
                        <AlertDialogTrigger as-child>
                          <button
                            :disabled="rowDeletingIds.has(row.departmentId)"
                            @click.stop="deptToUnassign = { programId: item.programId, departmentId: row.departmentId }"
                            class="inline-flex h-8 w-8 items-center justify-center rounded bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                            :title="rowDeletingIds.has(row.departmentId) ? 'Removing…' : 'Remove department from program'"
                          >
                            <X class="h-4 w-4" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove Department</AlertDialogTitle>
                            <AlertDialogDescription>
                              This detaches the department from this program (it is not deleted).
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction @click="confirmUnassignDepartment">Remove</AlertDialogAction>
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
</template>

<script setup>
import { ref, onMounted, computed, watch, onBeforeUnmount } from 'vue'
import axios from 'axios'
import AddProgramModal from '@/components/admins/program/AddProgramModal.vue'
import { Building, ChevronDown, Pencil, Plus, X } from 'lucide-vue-next'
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
import DepartmentCRUD from '@/stores/apis/DepartmentCRUD.js'

/* ---------- constants / helpers ---------- */
const JSON_BASE = 'http://localhost:3000'
const S = v => String(v ?? '')

/* ---------- state ---------- */
const defaultValue = ref('')
const openCreate = ref(false)
const openEdit = ref(false)
const checked = ref(false)

const allPrograms = ref([])
const programs = ref([])

const deletingIds = ref(new Set())
const rowDeletingIds = ref(new Set())
const programToDelete = ref(null)
const deptToUnassign = ref(null)
const editingProgram = ref(null)

/* search/filter */
const searchTerm = ref('')
const searching = ref(false)

/* resources for filter dropdown (json-server) */
const departments = ref([])
const deptMap = ref(new Map())
const loadingDepartments = ref(false)

/* derived relations (departments currently attached to each program) */
const departmentsByProgram = ref(new Map())

/* single dropdown filter */
const filterDeptId = ref('')

const hasAnyFilter = computed(() => !!(searchTerm.value.trim() || filterDeptId.value))

/* live search (debounced) */
const SEARCH_DEBOUNCE_MS = 250
let searchTimeout = null
watch(searchTerm, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => applyFiltersToList(), SEARCH_DEBOUNCE_MS)
})
onBeforeUnmount(() => clearTimeout(searchTimeout))

/* fetch */
async function fetchCatalog () {
  const [progRes, deptRes] = await Promise.all([
    ProgramCRUD.listAll(),        // programs
    ProgramCRUD.listDepartments() // departments with programId attached (json-server)
  ])

  programs.value = allPrograms.value = progRes.success ? progRes.data : []

  const depts = (deptRes.success ? deptRes.data : []).map(d => ({ ...d, id: S(d.id) }))
  deptMap.value = new Map(depts.map(d => [S(d.id), d]))

  // build departmentsByProgram from the attached list only
  const deptsByProg = new Map()
  for (const d of depts) {
    const pid = S(d.programId || '')
    if (!pid) continue
    if (!deptsByProg.has(pid)) deptsByProg.set(pid, [])
    deptsByProg.get(pid).push(d)
  }
  departmentsByProgram.value = deptsByProg

  applyFiltersToList()
}

function applyFiltersToList () {
  let rows = [...allPrograms.value]

  if (filterDeptId.value) {
    const wanted = S(filterDeptId.value)
    rows = rows.filter(p => (departmentsByProgram.value.get(S(p.id)) || []).some(d => S(d.id) === wanted))
  }

  const q = searchTerm.value.trim().toLowerCase()
  if (q) {
    rows = rows.filter(p => {
      const name = S(p.name ?? p.program_name).toLowerCase()
      const code = S(p.code ?? p.program_code).toLowerCase()
      return name.includes(q) || code.includes(q)
    })
  }

  programs.value = rows
  defaultValue.value = programs.value.length ? `program-${programs.value[0].id}` : ''
}

/* manual search button (optional) */
async function doSearch(){ searching.value = true; try{ applyFiltersToList() } finally{ searching.value = false } }

/* clear */
async function resetAll(){ searchTerm.value=''; filterDeptId.value=''; await fetchCatalog() }

/* accordion rows */
const accordionItems = computed(() =>
  programs.value.map(p => {
    const pid = S(p.id)
    const deptList = departmentsByProgram.value.get(pid) || []
    const rows = deptList.map(d => ({
      rowKey: `${pid}-${d.id}`,
      departmentId: S(d.id),
      departmentName: d.name || d.department_name || ''
    }))
    return {
      value: `program-${pid}`,
      title: p.name || p.program_name || '—',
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
    const { success, message } = await ProgramCRUD.delete(id)
    if (!success) throw new Error(message || 'Delete failed')
    await fetchCatalog()
  } catch (err) {
    alert(err?.message || 'Delete failed. Check console for details.')
    console.error('❌ Program delete failed:', err)
  } finally {
    const set = new Set(deletingIds.value); set.delete(id); deletingIds.value = set
    programToDelete.value = null
  }
}

/* ---------- HARD DETACH (json-server cleanup so Edit won't see the removed department) ---------- */
async function hardDetachDepartmentFromProgram(programId, departmentId) {
  const pid = S(programId)
  const did = S(departmentId)

  // 1) find subDepartments under this department
  const subDeps = await axios.get(`${JSON_BASE}/subDepartments`, { params: { departmentId: did } })
    .then(r => Array.isArray(r.data) ? r.data.map(x => S(x.id)) : [])
    .catch(() => [])

  const subSet = new Set(subDeps)

  // 2) delete programSubDepartments for this program where subDepartmentId in subSet
  const psd = await axios.get(`${JSON_BASE}/programSubDepartments`, { params: { programId: pid } })
    .then(r => Array.isArray(r.data) ? r.data : [])
    .catch(() => [])
  await Promise.all(
    psd.filter(x => subSet.has(S(x.subDepartmentId))).map(x =>
      axios.delete(`${JSON_BASE}/programSubDepartments/${x.id}`).catch(() => {})
    )
  )

  // 3) delete programSubjects for this program tied to those subDepartments
  const ps = await axios.get(`${JSON_BASE}/programSubjects`, { params: { programId: pid } })
    .then(r => Array.isArray(r.data) ? r.data : [])
    .catch(() => [])
  await Promise.all(
    ps.filter(x => subSet.has(S(x.subDepartmentId))).map(x =>
      axios.delete(`${JSON_BASE}/programSubjects/${x.id}`).catch(() => {})
    )
  )

  // 4) trim program snapshot: remove departmentId + semesters for this department
  const snap = await axios.get(`${JSON_BASE}/programs/${pid}`).then(r => r.data).catch(() => null)
  if (snap) {
    const newDeptIds = Array.isArray(snap.departmentIds)
      ? snap.departmentIds.map(S).filter(id => id !== did)
      : []
    const newSem = Array.isArray(snap.semestersByDepartment)
      ? snap.semestersByDepartment.filter(entry => S(entry.departmentId) !== did)
      : []
    await axios.patch(`${JSON_BASE}/programs/${pid}`, {
      departmentIds: newDeptIds,
      semestersByDepartment: newSem,
      updated_at: new Date().toISOString(),
    }).catch(() => {})
  }
}

/* unassign department (list action) */
async function confirmUnassignDepartment () {
  const payload = deptToUnassign.value
  if (!payload) return
  const { programId, departmentId } = payload
  try {
    // disable the one being removed
    const set = new Set(rowDeletingIds.value); set.add(departmentId); rowDeletingIds.value = set

    // 1) your existing API to clear programId on department
    const res = await DepartmentCRUD.unassignFromProgram(departmentId)
    if (!res.success) throw new Error(res.message || 'Failed to remove department from program')

    // 2) clean json-server relations so Edit will not resurrect it
    await hardDetachDepartmentFromProgram(programId, departmentId)

    // 3) refresh list
    await fetchCatalog()
  } catch (err) {
    alert(err?.message || 'Failed to remove department from program.')
    console.error('❌ Unassign department failed:', err)
  } finally {
    const set = new Set(rowDeletingIds.value); set.delete(departmentId); rowDeletingIds.value = set
    deptToUnassign.value = null
  }
}

/* OPEN EDIT: fetch the latest program payload so modal rehydrates correctly */
async function openEditFor(p) {
  try {
    const id = p?.id ?? p
    const res = await ProgramCRUD.getById(id)
    editingProgram.value = res.success ? { ...res.data } : { ...p }
  } catch {
    editingProgram.value = { ...p }
  }
  openEdit.value = true
}

function onCreated(newProgram){
  fetchCatalog()
  openCreate.value = false
  if (newProgram?.id) defaultValue.value = `program-${newProgram.id}`
}
function onUpdated(){
  fetchCatalog()
  openEdit.value = false
}

/* mount */
onMounted(async () => {
  // filter options loaded from json-server to match edit modal labels/ids
  try {
    loadingDepartments.value = true
    const res = await axios.get(`${JSON_BASE}/departments`, { params: { _limit: 2000 } }).catch(() => null)
    const arr = Array.isArray(res?.data) ? res.data : []
    departments.value = arr.map(d => ({ ...d, id: S(d.id) }))
  } finally {
    loadingDepartments.value = false
  }
  await fetchCatalog()
})
</script>
