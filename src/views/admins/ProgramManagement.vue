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

          <!-- Department dropdown -->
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

          <!-- Clear (same line) -->
          <button
            v-if="hasAnyFilter"
            @click="resetAll"
            class="h-10 inline-flex items-center gap-2 rounded-xl bg-gray-100 px-3 text-gray-900 font-semibold shadow hover:bg-gray-200"
            title="Clear search & filters"
          >
            Clear
          </button>
        </div>

        <!-- Right group: Create button pinned right -->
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

                     <!-- <button
                        class="inline-flex h-8 w-8 items-center justify-center rounded bg-blue-500 text-white hover:bg-blue-600"
                        @click="openEditFor(item.baseProgram)"
                        title="Edit program"
                      >
                        <Pencil class="h-4 w-4" />
                      </button>-->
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

/* resources */
const departments = ref([])
const deptMap = ref(new Map())
const loadingDepartments = ref(false)

/* derived relations */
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
    ProgramCRUD.listAll(),
    ProgramCRUD.listDepartments(),
  ])

  programs.value = allPrograms.value = progRes.success ? progRes.data : []

  departments.value = (deptRes.success ? deptRes.data : []).map(d => ({ ...d, id: String(d.id) }))
  deptMap.value = new Map(departments.value.map(d => [String(d.id), d]))

  buildDerivedRelations()
  applyFiltersToList()
}

function buildDerivedRelations () {
  const deptsByProg = new Map()
  for (const d of departments.value) {
    const pid = String(d.programId || '')
    if (!pid) continue
    if (!deptsByProg.has(pid)) deptsByProg.set(pid, [])
    deptsByProg.get(pid).push(d)
  }
  departmentsByProgram.value = deptsByProg
}

/* filtering */
function applyFiltersToList () {
  let rows = [...allPrograms.value]

  if (filterDeptId.value) {
    const wanted = String(filterDeptId.value)
    rows = rows.filter(p => (departmentsByProgram.value.get(String(p.id)) || []).some(d => String(d.id) === wanted))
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

function deptNameById (id) {
  return deptMap.value.get(String(id))?.name || deptMap.value.get(String(id))?.department_name
}

/* manual search click kept for accessibility (but unused now) */
async function doSearch() { searching.value = true; try { applyFiltersToList() } finally { searching.value = false } }

/* clear */
async function resetAll(){ searchTerm.value=''; filterDeptId.value=''; await fetchCatalog() }

/* accordion rows */
const accordionItems = computed(() =>
  programs.value.map(p => {
    const pid = String(p.id)
    const deptList = departmentsByProgram.value.get(pid) || []

    const rows = deptList.map(d => ({
      rowKey: `${pid}-${d.id}`,
      departmentId: String(d.id),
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

/* unassign department */
async function confirmUnassignDepartment () {
  const payload = deptToUnassign.value
  if (!payload) return
  const { departmentId } = payload
  try {
    const set = new Set(rowDeletingIds.value); set.add(departmentId); rowDeletingIds.value = set
    const res = await DepartmentCRUD.unassignFromProgram(departmentId)
    if (!res.success) throw new Error(res.message || 'Failed to remove department from program')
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
  try {
    loadingDepartments.value = true
    const res = await axios.get('/api/managements/get_all_department').catch(() => null)
    const arr = Array.isArray(res?.data?.all_department) ? res.data.all_department : []
    // seed labels (json-server will be the source of truth)
    departments.value = arr.map(d => ({ ...d, id: String(d.id) }))
  } finally {
    loadingDepartments.value = false
  }
  await fetchCatalog()
})
</script>
