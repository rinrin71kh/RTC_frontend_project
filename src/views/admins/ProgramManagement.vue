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
        <!-- Search cluster -->
        <div class="flex flex-wrap items-center gap-2">
          <input
            v-model="searchTerm"
            @keyup.enter="doSearch"
            type="text"
            placeholder="Search program…"
            class="h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-[#235AA6] w-56"
          />

          <!-- Outline/ghost-style Search button -->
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

        <!-- Create (fixed size, no stretching) -->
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
              <span class="text-sm text-gray-500 ml-2">(#{{ item.rows[0]?.id }})</span>
            </div>

            <div class="flex items-center gap-2">
              <!-- Header delete -->
              <AlertDialog>
                <AlertDialogTrigger as-child>
                  <button
                    @click.stop="programToDelete = item.rows[0]?.id"
                    :disabled="deletingIds.has(item.rows[0]?.id)"
                    class="inline-flex h-8 w-8 items-center justify-center rounded bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                    :title="deletingIds.has(item.rows[0]?.id) ? 'Deleting…' : 'Delete program'"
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
                @click.stop="openEditFor(item.rows[0])"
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
                  <TableHead><div class="text-center">Sub-department</div></TableHead>
                  <TableHead><div class="text-center">Department</div></TableHead>
                  <TableHead><div class="text-right mr-8">Action</div></TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                <TableRow v-for="row in item.rows" :key="row.id">
                  <TableCell>
                    <div class="flex items-center gap-2 ml-3">
                      <Checkbox v-model:checked="checked" />
                      <span>#{{ row.id }}</span>
                    </div>
                  </TableCell>

                  <TableCell><div class="text-center">{{ row.sub_department?.name || '—' }}</div></TableCell>
                  <TableCell><div class="text-center">{{ row.department?.department_name || deptNameById(row.department_id) || '—' }}</div></TableCell>

                  <TableCell class="text-right">
                    <div class="flex gap-2 justify-end mr-5">
                      <!-- Row delete -->
                      <AlertDialog>
                        <AlertDialogTrigger as-child>
                          <button
                            :disabled="deletingIds.has(row.id)"
                            @click.stop="programToDelete = row.id"
                            class="inline-flex h-8 w-8 items-center justify-center rounded bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                            :title="deletingIds.has(row.id) ? 'Deleting…' : 'Delete program'"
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
                        @click="openEditFor(row)"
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
  <DialogContent
    class="max-w-none w-[80vw] sm:w-[80vw] sm:!max-w-[1000px] rounded-sm p-0"
  >
    <div
      class="flex flex-col bg-gray-50 rounded-sm overflow-hidden max-h-[85vh]"  
    >
      <!-- Sticky header -->
      <div
        class="sticky top-0 z-10 bg-white border-b rounded-t-sm flex items-center justify-between px-6 py-4"
      >
        <button
          @click="openEdit = false"
          class="p-1 rounded hover:bg-gray-100"
          aria-label="Close"
        >
          <X class="w-5 h-5" />
        </button>
        <DialogHeader class="p-0">
          <DialogTitle>Edit Program</DialogTitle>
        </DialogHeader>
        <div class="w-5"></div>
      </div>

      <!-- Scrollable content -->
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


  <!-- Filter dialog (compact) -->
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
                {{ d.department_name }}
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

import CreateProgramModal from '@/components/admins/program/CreateProgramModal.vue'
import UpdateProgramModal from '@/components/admins/program/UpdateProgramModal.vue'

const defaultValue = ref('')
const openCreate = ref(false)
const openEdit = ref(false)
const checked = ref(false)
const programs = ref([])

const deletingIds = ref(new Set())
const programToDelete = ref(null)
const editingProgram = ref(null)

/* search/filter state */
const searchTerm = ref('')
const searching = ref(false)

const departments = ref([])
const deptMap = ref(new Map())
const loadingDepartments = ref(false)

const subDepsByDept = ref(new Map())     // deptId -> array of subs (for filter dialog only)
const loadingSubDepartments = ref(false)

/* applied filters (live) */
const filterDeptId = ref('')     // string
const filterSubDeptId = ref('')  // string

/* dialog filters (staged) */
const openFilter = ref(false)
const tempFilterDeptId = ref('')
const tempFilterSubDeptId = ref('')

/* chips / counters */
const activeFilterCount = computed(() =>
  (searchTerm.value ? 1 : 0) + (filterDeptId.value ? 1 : 0) + (filterSubDeptId.value ? 1 : 0)
)
const hasAnyFilter = computed(() => activeFilterCount.value > 0)

/* ---------- Data ---------- */
async function fetchDepartments() {
  loadingDepartments.value = true
  try {
    const res = await axios.get('/api/managements/get_all_department')
    departments.value = Array.isArray(res?.data?.all_department) ? res.data.all_department : []
    deptMap.value = new Map(departments.value.map(d => [d.id, d]))
  } finally {
    loadingDepartments.value = false
  }
}

async function fetchPrograms() {
  // Ensure dept map is ready before we attach department fallbacks
  if (!departments.value.length) {
    await fetchDepartments()
  }
  const res = await axios.get('/api/managements/get_all_program')
  const list = Array.isArray(res?.data?.programs) ? res.data.programs : []
  // Only enrich department if backend left it null; leave sub_department as provided
  programs.value = list.map(p => ({
    ...p,
    department: p.department ?? deptMap.value.get(p.department_id) ?? null,
  }))
  if (programs.value.length) {
    // keep first item open by default if nothing is selected yet
    if (!defaultValue.value) defaultValue.value = `program-${programs.value[0].id}`
  } else {
    defaultValue.value = ''
  }
}

async function fetchSubDepartments(deptId) {
  if (!deptId) return
  if (subDepsByDept.value.has(deptId)) return
  const { data } = await axios.get('/api/managements/get_all_sub_department', { params: { department_id: deptId } })
  const arr = Array.isArray(data?.all_sub_departments) ? data.all_sub_departments : []
  subDepsByDept.value.set(deptId, arr)
}

/* ---------- Search ---------- */
async function doSearch() {
  const q = searchTerm.value.trim()
  if (!q) {
    await applyFiltersOrAll()
    return
  }
  searching.value = true
  try {
    if (!departments.value.length) await fetchDepartments()
    const { data } = await axios.get('/api/managements/search_paginate_program', { params: { search: q } })
    const list = Array.isArray(data?.programs?.data) ? data.programs.data : []
    programs.value = list.map(p => ({ ...p, department: p.department ?? deptMap.value.get(p.department_id) ?? null }))
    if (programs.value.length) defaultValue.value = `program-${programs.value[0].id}`
  } catch (err) {
    console.error('❌ Search failed:', err?.response?.data || err)
  } finally {
    searching.value = false
  }
}

/* Debounced auto-search as user types */
const SEARCH_DEBOUNCE_MS = 350
let searchTimeout = null
watch(searchTerm, (q) => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(async () => {
    const v = (q || '').trim()
    if (v) {
      await doSearch()
    } else {
      await applyFiltersOrAll()
    }
  }, SEARCH_DEBOUNCE_MS)
})
onBeforeUnmount(() => clearTimeout(searchTimeout))

/* ---------- Filters ---------- */
const tempSubOptions = computed(() => {
  const id = Number(tempFilterDeptId.value || 0)
  return id && subDepsByDept.value.get(id) ? subDepsByDept.value.get(id) : []
})

function seedTempFilters() {
  tempFilterDeptId.value = filterDeptId.value || ''
  tempFilterSubDeptId.value = filterSubDeptId.value || ''
}

async function loadTempSubs() {
  tempFilterSubDeptId.value = ''
  const id = Number(tempFilterDeptId.value || 0)
  if (!id) return
  loadingSubDepartments.value = true
  try {
    await fetchSubDepartments(id)
  } finally {
    loadingSubDepartments.value = false
  }
}

async function applyTempFilters() {
  filterDeptId.value = tempFilterDeptId.value || ''
  filterSubDeptId.value = tempFilterSubDeptId.value || ''
  openFilter.value = false
  await applyFiltersOrAll()
}

async function applyFiltersOrAll() {
  // Sub-dept filter (server)
  if (filterSubDeptId.value) {
    if (!departments.value.length) await fetchDepartments()
    const { data } = await axios.get('/api/managements/get_program_by', {
      params: { sub_department_id: Number(filterSubDeptId.value) }
    })
    const list = Array.isArray(data?.programs) ? data.programs : []
    programs.value = list.map(p => ({ ...p, department: p.department ?? deptMap.value.get(p.department_id) ?? null }))
    if (programs.value.length) defaultValue.value = `program-${programs.value[0].id}`
    return
  }
  // Dept-only filter (client)
  if (filterDeptId.value && !filterSubDeptId.value) {
    await fetchPrograms()
    programs.value = programs.value.filter(p => String(p.department_id) === String(filterDeptId.value))
    if (programs.value.length) defaultValue.value = `program-${programs.value[0].id}`
    return
  }
  // No filters → all
  await fetchPrograms()
}

/* chips actions */
async function clearSearch() {
  searchTerm.value = ''
  await applyFiltersOrAll()
}
async function clearDeptFilter() {
  filterDeptId.value = ''
  filterSubDeptId.value = ''
  await applyFiltersOrAll()
}
async function clearSubFilter() {
  filterSubDeptId.value = ''
  await applyFiltersOrAll()
}
async function resetAll() {
  searchTerm.value = ''
  filterDeptId.value = ''
  filterSubDeptId.value = ''
  await fetchPrograms()
}

/* ---------- Accordion + CRUD ---------- */
const accordionItems = computed(() => {
  return programs.value.map((p) => ({
    value: `program-${p.id}`,
    title: p.program_name || '—',
    rows: [p],
  }))
})

function deptNameById(id) {
  return deptMap.value.get(Number(id))?.department_name
}
function subNameById(id) {
  // Use current filter options list if present; otherwise look into each program's sub_department first
  const numId = Number(id)
  const fromPrograms = programs.value.find(p => p.sub_department?.id === numId)?.sub_department?.name
  if (fromPrograms) return fromPrograms
  for (const arr of subDepsByDept.value.values()) {
    const hit = (arr || []).find(s => s.id === numId)
    if (hit) return hit.name
  }
  return undefined
}

async function confirmDelete() {
  if (!programToDelete.value) return
  const id = programToDelete.value
  try {
    const set = new Set(deletingIds.value); set.add(id); deletingIds.value = set
    await axios.delete(`/api/managements/remove_program/${id}`)
    await applyFiltersOrAll()
  } catch (err) {
    alert(err?.response?.data?.message || 'Delete failed. Check console for details.')
    console.error('❌ Delete failed:', err?.response?.data || err)
  } finally {
    const set = new Set(deletingIds.value); set.delete(id); deletingIds.value = set
    programToDelete.value = null
  }
}

function openEditFor(p) {
  editingProgram.value = { ...p }
  openEdit.value = true
}

function onCreated(newProgram) {
  applyFiltersOrAll()
  openCreate.value = false
  if (newProgram?.id) defaultValue.value = `program-${newProgram.id}`
}

function onUpdated() {
  applyFiltersOrAll()
  openEdit.value = false
}

onMounted(async () => {
  await fetchDepartments()
  await fetchPrograms()
})
</script>
