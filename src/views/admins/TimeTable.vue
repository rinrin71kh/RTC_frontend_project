<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import VueCal from 'vue-cal'
import 'vue-cal/dist/vuecal.css'
import { showNotification } from '@/lib/notifications'
import {
  getAllTimeSlots,
  createSlot, updateSlot, removeSlots,
  listDepartments, listGroups, listSemesters, /* if you added listPrograms keep it here too */
  listTimeTablesFiltered,
  createTimeTable as apiCreateTimeTable,
  deleteTimeTable as apiDeleteTimeTable,
  listStaff, listRooms,
  eventToSlot
} from '@/stores/apis/TimeTableCRUD'

/* --------------------------------- state --------------------------------- */
const allEvents = ref([])
const loading = ref(false)
const error = ref(null)

const initialDate = ref(new Date())

// ----- Default grid: 05:00 → 17:00, widen only if needed -----
const BASE_FROM = 5 * 60   // 05:00
const BASE_TO   = 17 * 60  // 17:00
const timeFromM = ref(BASE_FROM)
const timeToM   = ref(BASE_TO)

const snapTo = 15

// time tables
const timeTableOptions = ref([]) // [{id,name,description,group_id}]
const selectedTimeTableId = ref(null)
const selectedTableDesc = computed(
  () => timeTableOptions.value.find(t => t.id === selectedTimeTableId.value)?.description || ''
)

// filters: Year -> Department -> Semester -> Group -> Time table
const yearOptions = ref([])
const yearLabel   = ref(null)

const departmentOptions = ref([])
const filterDepartmentId = ref(null)

const semesterOptions = ref([])
const filterSemesterId = ref(null)

const allGroupOptions = ref([]) // full list from API (has department_id)
const groupOptions = computed(() => {
  if (filterDepartmentId.value == null) return []
  return allGroupOptions.value.filter(g => g.department_id === filterDepartmentId.value)
})
const filterGroupId = ref(null)

const staffOptions = ref([])
const roomOptions  = ref([])

const MIN_MIN = 50
const EXTRA_HOURS_AFTER_LAST = 2
const subjectId = 1

// internal guard so changing selectedTimeTableId programmatically doesn't loop watchers
const programmaticTTChange = ref(false)

/* -------------------------------- helpers -------------------------------- */
function minutesOf(d){ return d.getHours() * 60 + d.getMinutes() }
function ensureMinDuration(start, end){
  if ((+end - +start)/60000 < MIN_MIN){
    const e = new Date(start); e.setMinutes(e.getMinutes() + MIN_MIN); return e
  }
  return end
}
function parseHHMMSS(t){ const [hh,mm]=(t||'').split(':').map(x=>parseInt(x||'0',10)); return { h:hh||0, m:mm||0 } }
function parseAPIDate(d){
  const [a,b,c] = (d||'').split('-').map(x=>parseInt(x||'0',10))
  if ((d||'').length>=10 && String(a).length===4) return { y:a||1970, m:b||1, d:c||1 }
  return { y:c||1970, m:b||1, d:a||1 }
}
function slotToDates(dateStr, startTime, endTime){
  const { y, m, d } = parseAPIDate(dateStr)
  const { h:sh, m:sm } = parseHHMMSS(startTime)
  const { h:eh, m:em } = parseHHMMSS(endTime)
  return { start:new Date(y, m-1, d, sh, sm, 0, 0), end:new Date(y, m-1, d, eh, em, 0, 0) }
}

// >>> NEW: keep at least 05:00–17:00 visible, widen if needed <<<
function widenCalendarWindow(evts){
  if (!evts.length){
    timeFromM.value = BASE_FROM
    timeToM.value   = BASE_TO
    return
  }

  let minM = 24 * 60, maxM = 0
  for (const e of evts){
    minM = Math.min(minM, minutesOf(e.start))
    maxM = Math.max(maxM, minutesOf(e.end))
  }

  const suggestedFrom = Math.max(0, Math.floor(minM / 60 - 1) * 60)
  const suggestedTo   = Math.min(24*60, Math.ceil(maxM / 60 + EXTRA_HOURS_AFTER_LAST) * 60)

  // Clamp to always include the base range
  timeFromM.value = Math.min(BASE_FROM, suggestedFrom)
  timeToM.value   = Math.max(BASE_TO, suggestedTo)
}

async function forceLayout(){ await nextTick(); window.dispatchEvent(new Event('resize')) }

// Build vue-cal events and back-fill teacher/room names from lists
function buildEventsFromSlots(slots){
  const tMap = new Map(staffOptions.value.map(s => [s.id, s.name]))
  const rMap = new Map(roomOptions.value.map(r => [r.id, r.name]))

  return slots.map(s=>{
    let start_time = '08:00:00', end_time = '09:00:00'
    try{
      const j = JSON.parse(s.time_slot||'{}')
      start_time = j.start_time || start_time
      end_time   = j.end_time   || end_time
    }catch{}
    const { start, end } = slotToDates(s.time_slot_date, start_time, end_time)
    return {
      id: s.id,
      title: (s.remark && s.remark.trim()) || 'Untitled',
      start, end, class: 'event-blue',
      teacherId: s.teacher_id,
      teacherName: s.teacher?.name ?? tMap.get(s.teacher_id) ?? '',
      roomId: s.location_id ?? undefined,
      roomName: s.location?.name ?? rMap.get(s.location_id) ?? '',
      timeTableId: s.time_table_id,
      timeTableName: s.time_table?.name
    }
  })
}

/* ------------------------------- data loaders ------------------------------ */
async function loadRefLists() {
  const [staffRes, roomRes, depRes, groupRes, semRes] = await Promise.all([
    listStaff(), listRooms(), listDepartments(), listGroups(), listSemesters()
  ])
  staffOptions.value = staffRes.success ? staffRes.data : []
  roomOptions.value  = roomRes.success  ? roomRes.data  : []

  departmentOptions.value = depRes.success ? depRes.data : []
  allGroupOptions.value   = groupRes.success ? groupRes.data : []

  // semesters (we’ll filter in UI by department via tables/groups usage)
  semesterOptions.value   = semRes.success ? semRes.data : []

  // Year options
  const nowY = new Date().getFullYear()
  yearOptions.value = [nowY, nowY+1, nowY+2, nowY+3]
  if (!yearLabel.value) yearLabel.value = nowY
}

// Load time-table list (for dropdown)
async function refreshTimeTables(){
  const res = await listTimeTablesFiltered({
    group_id: filterGroupId.value || undefined,
    semester_id: filterSemesterId.value || undefined
  })

  if (!res.success) {
    const allRes = await listTimeTablesFiltered()
    timeTableOptions.value = (allRes.success ? allRes.data : []).sort((a,b)=>a.name.localeCompare(b.name))
    showNotification(res.error?.message || 'Could not fetch filtered time tables. Showing all.', 'error')
  } else {
    timeTableOptions.value = res.data.sort((a,b)=>a.name.localeCompare(b.name))
  }

  if (!timeTableOptions.value.length){
    selectedTimeTableId.value = null
  }else if (!timeTableOptions.value.some(t => t.id === selectedTimeTableId.value)){
    selectedTimeTableId.value = timeTableOptions.value[0].id
  }
}

const filteredEvents = computed(() =>
  allEvents.value.filter(e => e.timeTableId === selectedTimeTableId.value)
)

/* ----------------------------- filter interactions ----------------------------- */

// Department -> reset semester & group, refresh tables
watch(filterDepartmentId, async () => {
  filterSemesterId.value = null
  filterGroupId.value = null
  await refreshTimeTables()
})

// Semester -> reset group, refresh tables
watch(filterSemesterId, async () => {
  filterGroupId.value = null
  await refreshTimeTables()
  await maybeFetchWithFilters()
})

// Group -> refresh tables & try filtered load
watch(filterGroupId, async () => {
  await refreshTimeTables()
  await maybeFetchWithFilters()
})

// Auto-window + layout when events for the selected table change
watch([filteredEvents], async () => {
  const evts = filteredEvents.value
  const first = evts.slice().sort((a,b)=>+a.start - +b.start)[0]
  initialDate.value = first ? new Date(first.start) : new Date()
  widenCalendarWindow(evts)
  await forceLayout()
})

// If user changes the selected table manually, try to reselect matching Department/Group
watch(selectedTimeTableId, async (newId) => {
  if (programmaticTTChange.value || !newId) return
  const tt = timeTableOptions.value.find(t => t.id === newId)
  if (tt && tt.group_id){
    const g = allGroupOptions.value.find(x => x.id === tt.group_id)
    if (g){
      filterDepartmentId.value = g.department_id ?? null
      filterSemesterId.value   = null  // unknown; keep neutral
      filterGroupId.value      = g.id
    }else{
      filterDepartmentId.value = null
      filterSemesterId.value   = null
      filterGroupId.value      = null
    }
  }else{
    filterDepartmentId.value = null
    filterSemesterId.value   = null
    filterGroupId.value      = null
  }
  await loadAllSlotsUnfiltered()
})

/* ----------------------------- server-side filter ---------------------------- */
async function maybeFetchWithFilters(){
  // Only go filtered when we at least have Department + Group.
  if (filterDepartmentId.value == null || filterGroupId.value == null) return

  try{
    loading.value = true
    const params = {
      per_page: 3000,
      year_label: yearLabel.value || undefined,
      department_id: filterDepartmentId.value,
      group_id: filterGroupId.value,
      // (semester_id used for listing tables; backend didn’t expose it for timeslots)
    }

    const slotRes = await getAllTimeSlots(params)
    if (!slotRes.success) throw slotRes.error

    const { slots, table } = slotRes.data || {}
    allEvents.value = buildEventsFromSlots(slots || [])

    if (table && table.id){
      const exists = timeTableOptions.value.some(t => t.id === table.id)
      if (!exists){
        timeTableOptions.value.push({
          id: table.id,
          name: table.name,
          description: table.description || '',
          group_id: table.group_id ?? null
        })
      }
      programmaticTTChange.value = true
      selectedTimeTableId.value = table.id
      programmaticTTChange.value = false
    }

    const evts = filteredEvents.value
    const first = evts.slice().sort((a,b)=>+a.start - +b.start)[0]
    initialDate.value = first ? new Date(first.start) : new Date()
    widenCalendarWindow(evts)
    await forceLayout()
  }catch(e){
    showNotification(e?.message || 'Failed to load filtered time slots', 'error')
  }finally{
    loading.value = false
  }
}

async function loadAllSlotsUnfiltered(){
  try{
    loading.value = true
    const slotRes = await getAllTimeSlots()
    if (!slotRes.success) throw slotRes.error
    const { slots } = slotRes.data || {}
    allEvents.value = buildEventsFromSlots(slots || [])
  }catch(e){
    showNotification(e?.message || 'Failed to load time slots', 'error')
    allEvents.value = []
  }finally{
    loading.value = false
  }
}

/* --------------------------------- CRUD glue -------------------------------- */
async function createSlotOnServer(tableId, ev){
  const payload = eventToSlot(ev, subjectId)
  return await createSlot(tableId, payload)
}
async function updateSlotOnServer(slotId, ev){
  const payload = eventToSlot(ev, subjectId)
  return await updateSlot(slotId, payload)
}
async function deleteSlotOnServer(tableId, slotId){
  return await removeSlots(tableId, [slotId])
}

/* ------------------------------- UI Handlers ------------------------------- */
function eventTooltip(ev){
  const date = ev.start.toLocaleDateString(undefined, { weekday:'long', month:'short', day:'numeric', year:'numeric' })
  const t1 = ev.start.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })
  const t2 = ev.end.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })
  return `${ev.title}\n${date} • ${t1} – ${t2}\nTeacher: ${ev.teacherName||'—'} • Room: ${ev.roomName||'—'}\n#${ev.id}`
}

function onCellDbl(payload){
  let when = null
  if (payload instanceof Date) when = payload
  else if (payload?.date instanceof Date) when = payload.date
  else if (payload?.startDate instanceof Date) when = payload.startDate
  openCreateDialog(when ?? new Date())
  return false
}

const showEditor = ref(false)
const isEditing = ref(false)
const editingSlotId = ref(null)

const draft = ref(null)
const draftTeacherId = ref('')
const draftRoomId = ref('')
const draftRemark = ref('New event')
const draftStart = ref('08:00')
const draftEnd   = ref('09:00')
const formError  = ref(null)

const draftDayLabel = computed(() =>
  draft.value ? draft.value.start.toLocaleDateString(undefined, { weekday:'long', month:'short', day:'numeric' }) : '—'
)

function openCreateDialog(startApprox){
  if (!selectedTimeTableId.value){
    showNotification('Choose a time table first.', 'error'); return
  }
  formError.value = null; isEditing.value = false; editingSlotId.value = null
  const s = new Date(startApprox); const e = new Date(startApprox); e.setMinutes(e.getMinutes()+MIN_MIN)
  draft.value = {
    id:`local-${Math.random().toString(36).slice(2)}`, title:'New event',
    start:s, end:e, class:'event-blue',
    timeTableId: selectedTimeTableId.value,
    timeTableName: (timeTableOptions.value.find(t => t.id === selectedTimeTableId.value) || {}).name
  }
  draftStart.value = `${String(s.getHours()).padStart(2,'0')}:${String(s.getMinutes()).padStart(2,'0')}`
  draftEnd.value   = `${String(e.getHours()).padStart(2,'0')}:${String(e.getMinutes()).padStart(2,'0')}`
  draftTeacherId.value = ''; draftRoomId.value = ''; draftRemark.value = 'New event'
  showEditor.value = true
}
function openEditFromEvent(ev){
  formError.value = null; isEditing.value = true; editingSlotId.value = Number(ev.id)
  const s = new Date(ev.start); const e = new Date(ev.end)
  draft.value = { ...ev, start:s, end:e }
  draftStart.value = `${String(s.getHours()).padStart(2,'0')}:${String(s.getMinutes()).padStart(2,'0')}`
  draftEnd.value   = `${String(e.getHours()).padStart(2,'0')}:${String(e.getMinutes()).padStart(2,'0')}`
  draftTeacherId.value = ev.teacherId ?? ''; draftRoomId.value = ev.roomId ?? ''; draftRemark.value = ev.title
  showEditor.value = true
}
function applyDraftToEvent(){
  if (!draft.value) return
  formError.value = null
  const base = new Date(draft.value.start)
  const [sh, sm] = draftStart.value.split(':').map(Number)
  const [eh, em] = draftEnd.value.split(':').map(Number)
  const s = new Date(base); s.setHours(sh||0, sm||0, 0, 0)
  const e = new Date(base); e.setHours(eh||0, em||0, 0, 0)
  draft.value.start = s
  draft.value.end   = ensureMinDuration(s, e)
  draft.value.title = (draftRemark.value?.trim()) || 'Untitled'
  if (draftTeacherId.value !== '') draft.value.teacherId = Number(draftTeacherId.value)
  if (draftRoomId.value !== '')    draft.value.roomId    = Number(draftRoomId.value)
  draft.value.teacherName = (staffOptions.value.find(t => t.id === draft.value.teacherId) || {}).name || draft.value.teacherName
  draft.value.roomName    = (roomOptions.value.find(r => r.id === draft.value.roomId) || {}).name    || draft.value.roomName
}
async function saveEditor(){
  if (!draft.value || !selectedTimeTableId.value){
    showNotification('No time table selected.', 'error'); return
  }
  applyDraftToEvent()
  if (!draft.value.roomId){ formError.value = 'Please choose a room.'; return }
  if (draft.value.end <= draft.value.start){ formError.value = 'End time must be after start time.'; return }

  const sameDay = (a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate()
  const overlaps = (as,ae,bs,be)=> as<be && bs<ae
  const hit = filteredEvents.value.find(ev =>
    ev.id !== (isEditing.value ? editingSlotId.value : undefined) &&
    ev.roomId === draft.value.roomId &&
    sameDay(ev.start, draft.value.start) &&
    overlaps(ev.start, ev.end, draft.value.start, draft.value.end)
  )
  if (hit){ formError.value = `Conflicts with "${hit.title}" in ${hit.roomName}.`; return }

  try{
    if (isEditing.value && editingSlotId.value!=null){
      const res = await updateSlotOnServer(editingSlotId.value, draft.value)
      if (!res.success) throw res.error
      showNotification('Time slot updated.', 'success')
    }else{
      const res = await createSlotOnServer(selectedTimeTableId.value, draft.value)
      if (!res.success) throw res.error
      showNotification('Time slot created.', 'success')
    }
    showEditor.value = false; draft.value = null
    await load()
  }catch(e){
    const msg = e?.message || (isEditing.value ? 'Failed to update time slot' : 'Failed to create time slot')
    formError.value = msg; showNotification(msg, 'error')
  }
}
function cancelEditor(){ showEditor.value = false; draft.value = null; formError.value = null }

async function onEventChange(payload){
  const ev = payload?.event ?? payload
  const slotId = Number(ev?.id)
  if (!slotId || Number.isNaN(slotId)){
    showNotification('Cannot update: missing slot id from server yet.', 'error')
    await load(); return false
  }
  const stored = allEvents.value.find(e => String(e.id) === String(slotId))
  const updated = { ...(stored || ev), id: slotId, start:new Date(ev.start), end:ensureMinDuration(new Date(ev.start), new Date(ev.end)) }
  try{
    const res = await updateSlotOnServer(slotId, updated)
    if (!res.success) throw res.error
    showNotification('Time slot updated.', 'success')
    await load(); return true
  }catch(e){
    showNotification(e?.message || 'Failed to update time slot', 'error')
    await load(); return false
  }
}
async function onEventDelete(ev){
  if (!selectedTimeTableId.value) return false
  try{
    const res = await deleteSlotOnServer(selectedTimeTableId.value, Number(ev.id))
    if (!res.success) throw res.error
    showNotification('Time slot deleted.', 'success')
    await load(); return true
  }catch(e){
    showNotification(e?.message || 'Failed to delete time slot', 'error')
    return false
  }
}

/* --------------------------- time table create/delete --------------------------- */
const showCreateTable = ref(false)
const newTableName = ref('Time Slot for GIC Internship')
const newTableDesc = ref('Time table for group Internship.')
const newTableGroupId = ref(null)

async function createTimeTableUI(name, description, groupId){
  return await apiCreateTimeTable({ name, description, group_id: groupId })
}
async function deleteTimeTableUI(tableId){
  return await apiDeleteTimeTable(tableId)
}
async function doCreateTable(){
  if (!newTableName.value.trim() || newTableGroupId.value == null){
    showNotification('Name and Group are required.', 'error'); return
  }
  const res = await createTimeTableUI(newTableName.value.trim(), newTableDesc.value.trim(), Number(newTableGroupId.value))
  if (!res.success){ showNotification(res.error?.message || 'Failed to create time table', 'error'); return }
  showCreateTable.value = false
  await refreshTimeTables()
  showNotification('Time table created.', 'success')
}
async function doDeleteTable(){
  const id = selectedTimeTableId.value
  if (!id){ showNotification('No time table selected.', 'error'); return }
  const res = await deleteTimeTableUI(id)
  if (!res.success){ showNotification(res.error?.message || 'Failed to delete time table', 'error'); return }
  await refreshTimeTables()
  showNotification('Time table deleted.', 'success')
}

/* ----------------------------------- boot ---------------------------------- */
async function load(){
  loading.value = true; error.value = null
  try{
    await loadRefLists()
    await refreshTimeTables()
    await maybeFetchWithFilters()
    if (!allEvents.value.length) await loadAllSlotsUnfiltered()

    const evts = filteredEvents.value
    const first = evts.slice().sort((a,b)=>+a.start - +b.start)[0]
    initialDate.value = first ? new Date(first.start) : new Date()
    widenCalendarWindow(evts)
    await forceLayout()
  }catch(e){
    error.value = e?.message || 'Failed to load'
    allEvents.value = []
  }finally{ loading.value = false }
}

onMounted(load)
</script>

<template>
  <div class="p-4 space-y-4">
    <!-- Header row: title (left) + actions (right) -->
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-3xl font-bold">Time Table</h2>
      <div class="flex gap-2">
        <button class="px-3 py-2 rounded border" @click="showCreateTable = true" :disabled="loading">New time table</button>
        <button class="px-3 py-2 rounded border text-red-600" @click="doDeleteTable" :disabled="loading || !selectedTimeTableId">Delete current</button>
      </div>
    </div>

    <!-- Filters: Year -> Department -> Semester -> Group -> Time table -->
    <div class="flex flex-wrap gap-3 items-center">
      <select v-model="yearLabel" class="pill-select" :disabled="loading">
        <option :value="null" disabled>Year</option>
        <option v-for="y in yearOptions" :key="y" :value="y">{{ y }}</option>
      </select>

      <select v-model="filterDepartmentId" class="pill-select" :disabled="loading">
        <option :value="null" disabled>Department</option>
        <option v-for="d in departmentOptions" :key="d.id" :value="d.id">{{ d.name }}</option>
      </select>

      <select v-if="filterDepartmentId!=null" v-model="filterSemesterId" class="pill-select" :disabled="loading || !semesterOptions.length">
        <option :value="null" disabled>Semester</option>
        <option v-for="s in semesterOptions" :key="s.id" :value="s.id">{{ s.name }}</option>
      </select>

      <select v-if="filterSemesterId!=null" v-model="filterGroupId" class="pill-select" :disabled="loading || !groupOptions.length">
        <option :value="null" disabled>Group</option>
        <option v-for="g in groupOptions" :key="g.id" :value="g.id">{{ g.name }}</option>
      </select>

      <select v-model.number="selectedTimeTableId" class="pill-select min-w-[260px]" :disabled="loading || !timeTableOptions.length">
        <option v-if="!timeTableOptions.length" :value="null" disabled>Time table</option>
        <option v-for="t in timeTableOptions" :key="t.id" :value="t.id">
          {{ t.name }}
        </option>
      </select>
    </div>

    <!-- Current table description -->
    <div class="text-sm text-gray-600" v-if="selectedTableDesc">
      {{ selectedTableDesc }}
    </div>

    <div class="text-[13px] text-gray-600">
      Tip: <b>Double-click</b> an empty slot to create. Double-click an event to delete.
      Drag/resize to update times. Right-click a card to edit details. Hover a card to see full info.
    </div>

    <div v-if="error" class="text-red-600 text-sm">{{ error }}</div>

    <vue-cal
      class="timetable-cal"
      default-view="week"
      :selected-date="initialDate"
      :disable-views="['years','year','month','day']"
      hide-view-selector
      :views-bar="false"
      :time-from="timeFromM"
      :time-to="timeToM"
      :snap-to-time="snapTo"
      :events="filteredEvents"
      :editable-events="true"
      @event-change="onEventChange"
      @event-delete="onEventDelete"
      @cell-dblclick="onCellDbl"
      :hide-weekends="false"
    >
      <template #event="{ event }">
        <div
          class="event-card"
          :title="eventTooltip(event)"
          @dblclick.stop="onEventDelete(event)"
          @contextmenu.prevent.stop="openEditFromEvent(event)"
        >
          <div class="event-title">{{ event.title }}</div>
          <div class="event-time">
            {{ new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }} –
            {{ new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }}
          </div>
          <div class="event-body">
            <div class="event-meta"><span class="label">TEACHER</span> {{ event.teacherName || '—' }}</div>
            <div class="event-meta"><span class="label">ROOM</span> {{ event.roomName || '—' }}</div>
          </div>
        </div>
      </template>
    </vue-cal>

    <div v-if="!loading && !filteredEvents.length" class="text-sm text-gray-500">No events for this selection.</div>

    <!-- Create time table dialog -->
    <div v-if="showCreateTable" class="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-lg p-5 w-full max-w-xl space-y-4">
        <div class="text-xl font-semibold">Create Time Table</div>
        <div class="grid gap-3">
          <div>
            <label class="block text-sm mb-1">Name</label>
            <input v-model="newTableName" class="border rounded px-3 py-2 w-full" placeholder="Time Slot for GIC Internship" />
          </div>
          <div>
            <label class="block text-sm mb-1">Description</label>
            <input v-model="newTableDesc" class="border rounded px-3 py-2 w-full" placeholder="Time table for group Internship." />
          </div>
          <div>
            <label class="block text-sm mb-1">Group</label>
            <select v-model.number="newTableGroupId" class="border rounded px-3 py-2 w-full">
              <option :value="null">(pick a group)</option>
              <option v-for="g in allGroupOptions" :key="g.id" :value="g.id">{{ g.name }}</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button class="px-3 py-2 rounded border" @click="showCreateTable=false">Cancel</button>
          <button class="px-3 py-2 rounded bg-blue-600 text-white" @click="doCreateTable">Create</button>
        </div>
      </div>
    </div>

    <!-- Create/Edit slot dialog -->
    <div v-if="showEditor" class="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-lg p-5 w-full max-w-xl space-y-4">
        <div class="text-xl font-semibold">{{ isEditing ? 'Edit' : 'Create' }} Time Slot</div>
        <div class="text-gray-700">Day: <b>{{ draftDayLabel }}</b></div>

        <div class="grid grid-cols-2 gap-4">
          <div><label class="block text-sm mb-1">Start</label><input v-model="draftStart" type="time" class="border rounded px-3 py-2 w-full"></div>
          <div><label class="block text-sm mb-1">End</label><input v-model="draftEnd" type="time" class="border rounded px-3 py-2 w-full"></div>
        </div>

        <div><label class="block text-sm mb-1">Teacher</label>
          <select v-model="draftTeacherId" class="border rounded px-3 py-2 w-full">
            <option value="">(none)</option>
            <option v-for="t in staffOptions" :key="t.id" :value="t.id">{{ t.name }}</option>
          </select>
        </div>

        <div><label class="block text-sm mb-1">Room <span class="text-gray-500">(required)</span></label>
          <select v-model="draftRoomId" class="border rounded px-3 py-2 w-full">
            <option value="">(none)</option>
            <option v-for="r in roomOptions" :key="r.id" :value="r.id">{{ r.name }}</option>
          </select>
        </div>

        <div><label class="block text-sm mb-1">Remark</label>
          <input v-model="draftRemark" class="border rounded px-3 py-2 w-full" placeholder="e.g., History - World War II" />
        </div>

        <div v-if="formError" class="text-red-600 text-sm">{{ formError }}</div>

        <div class="flex justify-end gap-2">
          <button class="px-3 py-2 rounded border" @click="cancelEditor">Cancel</button>
          <button class="px-3 py-2 rounded bg-blue-600 text-white" @click="saveEditor">{{ isEditing ? 'Save' : 'Create' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Calendar container */
:deep(.timetable-cal.vuecal){
  height: calc(100vh - 180px);
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #fff;
}
:deep(.vuecal__view){ overflow: auto !important; }
:deep(.vuecal__bg .vuecal__cell){ border-bottom: none !important; }
:deep(.vuecal__time-column .vuecal__time-cell){ border-bottom: none !important; }
:deep(.vuecal__now-line), :deep(.vuecal__now-label){ display:none!important; }

:deep(.vuecal__time-cell){ height: 40px !important; }
:deep(.vuecal__event){ min-height: 120px !important; }

/* Card styling */
:deep(.vuecal__event){
  border-radius: 14px;
  border: 1px solid transparent;
  box-shadow: 0 1px 0 rgba(0,0,0,.04);
  transition: transform .06s ease, box-shadow .12s ease, border-color .12s ease;
  overflow: hidden;
  margin-top: 0 !important;
  box-sizing: border-box;
}
.event-card{
  height: 100%;
  padding: 10px 12px;
  display: grid;
  grid-template-rows: auto auto 1fr;
  gap: 4px;
  font-size: 13px;
  line-height: 1.28;
  min-height: 0;
  background:#eef4ff;
  border: 1px solid #c7d2fe;
  border-radius: 14px;
}
:deep(.vuecal__event:hover){
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(17,24,39,.08);
  border-color: rgba(31,41,55,.06);
}
.event-title{ font-weight: 800; font-size: 14px; }
.event-time{ opacity:.85; font-size: 12.5px; }
.event-body{ min-height: 0; overflow: auto; display: grid; gap: 4px; padding-right: 2px; }
.event-meta{ opacity:.95; display:flex; gap:8px; align-items:baseline; font-size:12.5px; }
.event-meta .label{ opacity:.7; letter-spacing:.04em; font-weight:700; font-size:11.5px; }

/* Pill selects */
.pill-select{
  border-radius: 9999px;
  border: 1px solid #D1D5DB;
  background: #fff;
  padding: 0.5rem 1rem;
  height: 44px;
  min-width: 210px;
  font-size: 0.875rem;
}
.pill-select:focus{
  outline: none;
  box-shadow: 0 0 0 3px rgba(59,130,246,.25);
}
</style>
