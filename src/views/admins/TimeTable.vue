<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import VueCal from 'vue-cal'
import 'vue-cal/dist/vuecal.css'
import { showNotification } from '@/lib/notifications'

/* ---------- Config ---------- */
const API_BASE = '/api'
const DEFAULT_TABLE_ID = 2      // ← fallback timetable id
const timeFrom = 7 * 60         // 07:00
const timeTo   = 17 * 60        // 17:00
const snapTo   = 15
const MIN_MIN  = 50

/* ---------- Types ---------- */
type CalEvent = {
  id: string | number
  title: string
  start: Date
  end: Date
  class?: string
  teacherId?: number
  teacherName?: string
  roomId?: number
  roomName?: string
  groupId?: number
  groupName?: string
  timeTableId?: number
}
type APISlot = {
  id: number
  teacher_id: number
  time_table_id: number
  subject_id: number | null
  remark: string | null
  day_of_week: string
  time_slot: string                  // {"start_time":"08:00:00","end_time":"09:00:00"}
  location_id: number | null
  time_slot_date: string             // "DD-MM-YYYY" OR "YYYY-MM-DD"
  time_table?: { id:number; name:string; group_id?:number; group?:{ id:number; name:string } }
}
type TimeSlotListResponse = {
  time_slots: { data: APISlot[]; current_page: number; last_page: number }
}
type StaffListResponse = { users: { data: Array<{ id:number; name:string; roles?: Array<{role_key:string}> }> } }
type LocationsResponse = { locations: { data: Array<{ id:number; name:string }> } }
type TableDetailResponseLoose = any  // we’ll normalize it below

/* ---------- State ---------- */
const events = ref<CalEvent[]>([])
const loading = ref(false)
const error = ref<string|null>(null)
const initialDate = ref<Date>(new Date())

// dropdown (groups)
const selectedGroupId = ref<number|null>(null)
const groupOptions = ref<Array<{id:number; name:string}>>([])

// index: which table id to use for each group
const tableIdByGroup = ref<Map<number, number>>(new Map())
const currentTableId = ref<number|null>(null)

// lists for create dialog
const staffOptions = ref<Array<{ id:number; name:string }>>([])
const roomOptions  = ref<Array<{ id:number; name:string }>>([])

/* ---------- Helpers ---------- */
const subjectId = 1 // default subject
function minutesOf(d: Date) { return d.getHours()*60 + d.getMinutes() }
function clamp(total: number) { return Math.max(timeFrom, Math.min(timeTo, total)) }
function ensureMin(startM: number, endM: number) { return (endM - startM < MIN_MIN) ? Math.min(timeTo, startM + MIN_MIN) : endM }
function clampEvent(ev: CalEvent) {
  const sM = clamp(minutesOf(ev.start))
  const eM = ensureMin(sM, clamp(minutesOf(ev.end)))
  const s = new Date(ev.start); s.setHours(Math.floor(sM/60), sM%60, 0, 0)
  const e = new Date(ev.end);   e.setHours(Math.floor(eM/60), eM%60, 0, 0)
  ev.start = s; ev.end = e
}
function parseHHMMSS(t: string) { const [hh, mm] = (t||'').split(':').map(n => parseInt(n||'0', 10)); return { h: hh||0, m: mm||0 } }
/** Accepts both DD-MM-YYYY and YYYY-MM-DD */
function parseAPIDate(d: string) {
  const [a,b,c] = (d||'').split('-').map(x => parseInt(x||'0',10))
  if ((d||'').length >= 10 && (String(a).length === 4)) { // YYYY-MM-DD
    return { y: a||1970, m: b||1, d: c||1 }
  }
  // DD-MM-YYYY
  return { y: c||1970, m: b||1, d: a||1 }
}
function toYMD(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth()+1).padStart(2,'0')
  const d = String(date.getDate()).padStart(2,'0')
  return `${y}-${m}-${d}`
}
function dayName(date: Date) { return ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][date.getDay()] }
function slotToDates(dateStr: string, startTime: string, endTime: string) {
  const { y, m, d } = parseAPIDate(dateStr)
  const { h: sh, m: sm } = parseHHMMSS(startTime)
  const { h: eh, m: em } = parseHHMMSS(endTime)
  return { start: new Date(y, m-1, d, sh, sm, 0, 0), end: new Date(y, m-1, d, eh, em, 0, 0) }
}

// name fallbacks
const teacherNameById = computed(() => new Map(staffOptions.value.map(t => [t.id, t.name])))
const roomNameById    = computed(() => new Map(roomOptions.value.map(r => [r.id, r.name])))

/** Build VueCal events from API slots */
function buildEventsFromSlots(slots: APISlot[], tableInfo?: {group_id:number, group_name?:string}) {
  return slots.map(s => {
    let times = { start_time: '08:00:00', end_time: '09:00:00' }
    try { const j = JSON.parse(s.time_slot || '{}'); times = { ...times, ...j } } catch {}
    const { start, end } = slotToDates(s.time_slot_date, times.start_time, times.end_time)
    const groupId = tableInfo?.group_id ?? s.time_table?.group?.id ?? s.time_table?.group_id
    const groupName = tableInfo?.group_name ?? s.time_table?.group?.name
    const ev: CalEvent = {
      id: s.id,
      title: (s.remark && s.remark.trim()) || 'Untitled',
      start, end,
      class: 'event-blue',
      teacherId: s.teacher_id,
      teacherName: teacherNameById.value.get(s.teacher_id) ?? '—',
      roomId: s.location_id ?? undefined,
      roomName: (s.location_id ? roomNameById.value.get(s.location_id) : undefined) ?? '—',
      groupId: groupId ?? undefined,
      groupName: groupName ?? (groupId ? `Group #${groupId}` : undefined),
      timeTableId: s.time_table_id,
    }
    clampEvent(ev)
    return ev
  })
}

/* ---------- API ---------- */
async function fetchAllTimeSlots(page=1) {
  const res = await fetch(`${API_BASE}/time_table/get_all_time_slots?page=${page}`, { headers:{Accept:'application/json'} })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return await res.json() as TimeSlotListResponse
}
async function fetchAllPages(): Promise<APISlot[]> {
  const first = await fetchAllTimeSlots(1)
  const all: APISlot[] = [...(first.time_slots?.data || [])]
  const last = first.time_slots?.last_page || 1
  for (let p = 2; p <= last; p++) {
    const page = await fetchAllTimeSlots(p)
    all.push(...(page.time_slots?.data || []))
  }
  return all
}

/** Normalize /time_table/get_time_table response to { table, slots[] } no matter the shape */
function normalizeTableDetail(json: TableDetailResponseLoose) {
  const table = json?.time_table || json?.table_table || json?.data?.time_table || {}
  let slots: any[] = []

  if (Array.isArray(json?.time_slots)) slots = json.time_slots
  else if (Array.isArray(json?.time_slots?.data)) slots = json.time_slots.data
  else if (Array.isArray(table?.time_slots)) slots = table.time_slots

  return { table, slots }
}

async function fetchTableDetail(tableId:number) {
  const res = await fetch(`${API_BASE}/time_table/get_time_table/${tableId}`, { headers:{Accept:'application/json'} })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json() as TableDetailResponseLoose

  const { table, slots } = normalizeTableDetail(json)
  const slotsLike: APISlot[] = (slots || []).map((s:any) => ({
    ...s,
    time_table: { id: table?.id, group_id: table?.group_id, group: table?.group }
  }))

  const groupName = table?.group?.name
  events.value = buildEventsFromSlots(slotsLike, { group_id: table?.group_id, group_name: groupName })

  // focus date
  const firstEv = events.value.slice().sort((a,b)=>+a.start - +b.start)[0]
  initialDate.value = firstEv ? new Date(firstEv.start) : new Date()
  currentTableId.value = table?.id ?? tableId
}

async function fetchStaff() {
  const res = await fetch(`${API_BASE}/users/get_all_users?role=Staff`, { headers:{Accept:'application/json'} })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json() as StaffListResponse
  const list = Array.isArray(json?.users?.data) ? json.users.data : []
  staffOptions.value = list
    .filter(u => (u.roles || []).some(r => r.role_key === 'Staff'))
    .map(u => ({ id: u.id, name: u.name }))
    .sort((a,b)=>a.name.localeCompare(b.name))
}
async function fetchRooms() {
  const res = await fetch(`${API_BASE}/locations/get_all_locations`, { headers:{Accept:'application/json'} })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json() as LocationsResponse
  const list = Array.isArray(json?.locations?.data) ? json.locations.data : []
  roomOptions.value = list.map(l => ({ id: l.id, name: l.name })).sort((a,b)=>a.name.localeCompare(b.name))
}

/* ---------- Create/Delete ---------- */
function eventToSlot(ev: CalEvent) {
  const sH = String(ev.start.getHours()).padStart(2,'0')
  const sM = String(ev.start.getMinutes()).padStart(2,'0')
  const eH = String(ev.end.getHours()).padStart(2,'0')
  const eM = String(ev.end.getMinutes()).padStart(2,'0')
  return {
    day_of_week   : dayName(ev.start),
    teacher_id    : ev.teacherId ?? 0,
    subject_id    : subjectId,
    location_id   : ev.roomId ?? 1,
    remark        : ev.title || 'Untitled',
    time_slot_date: toYMD(ev.start), // YYYY-MM-DD
    time_slot     : { start_time: `${sH}:${sM}:00`, end_time: `${eH}:${eM}:00` }
  }
}
async function createSlotOnServer(tableId:number, ev:CalEvent) {
  const res = await fetch(`${API_BASE}/time_table/create_new_time_slot/${tableId}`, {
    method: 'POST',
    headers: { 'Content-Type':'application/json', Accept:'application/json' },
    body: JSON.stringify({ slots: [eventToSlot(ev)] })
  })
  const txt = await res.text()
  let json:any = {}; try { json = JSON.parse(txt) } catch {}
  if (!res.ok) throw new Error(json?.message || `HTTP ${res.status}`)
  if (json?.message && /conflict/i.test(json.message)) throw new Error(json.message)
}
async function deleteSlotOnServer(tableId:number, slotId:number) {
  const res = await fetch(`${API_BASE}/time_table/remove_time_slots`, {
    method: 'POST',
    headers: { 'Content-Type':'application/json', Accept:'application/json' },
    body: JSON.stringify({ time_table_id: tableId, slot_ids: [slotId] })
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
}

/* ---------- Local conflict check ---------- */
function sameYMD(a: Date, b: Date){
  return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate()
}
function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date){
  return aStart < bEnd && bStart < aEnd
}
function findOverlap(ev: CalEvent){
  if (!ev.roomId) return null
  const sameDay = events.value.filter(x => sameYMD(x.start, ev.start) && x.roomId === ev.roomId)
  for (const x of sameDay){
    if (overlaps(ev.start, ev.end, x.start, x.end)) return x
  }
  return null
}

/* ---------- UI handlers ---------- */
// robust dbl-click handler: supports Date, {date}, or {startDate}
function onCellDbl(payload: any) {
  let when: Date | null = null
  if (payload instanceof Date) when = payload
  else if (payload?.date instanceof Date) when = payload.date
  else if (payload?.startDate instanceof Date) when = payload.startDate
  openCreateDialog(when ?? new Date())
  return false
}

/* Create dialog model */
const showCreate = ref(false)
const draft = ref<CalEvent | null>(null)
const draftTeacherId = ref<number|''>('')
const draftRoomId    = ref<number|''>('')
const draftRemark    = ref<string>('New event')
const draftStart = ref('08:00')
const draftEnd   = ref('09:00')
const formError  = ref<string|null>(null)

const draftDayLabel = computed(() =>
  draft.value
    ? draft.value.start.toLocaleDateString(undefined, { weekday:'long', month:'short', day:'numeric' })
    : '—'
)

function openCreateDialog(startApprox: Date) {
  formError.value = null
  const s = new Date(startApprox)
  const e = new Date(startApprox); e.setMinutes(e.getMinutes() + MIN_MIN)
  draft.value = {
    id: `local-${Math.random().toString(36).slice(2)}`,
    title: 'New event',
    start: s,
    end: e,
    class: 'event-blue',
    groupId: selectedGroupId.value || undefined,
    groupName: groupOptions.value.find(g=>g.id===selectedGroupId.value)?.name || undefined,
    timeTableId: currentTableId.value || undefined
  }
  draftStart.value = `${String(s.getHours()).padStart(2,'0')}:${String(s.getMinutes()).padStart(2,'0')}`
  draftEnd.value   = `${String(e.getHours()).padStart(2,'0')}:${String(e.getMinutes()).padStart(2,'0')}`
  draftTeacherId.value = ''
  draftRoomId.value = ''
  draftRemark.value = 'New event'
  showCreate.value = true
}

function applyDraftToEvent() {
  if (!draft.value) return
  formError.value = null
  // keep clicked day; only apply times
  const base = new Date(draft.value.start)
  const [sh, sm] = draftStart.value.split(':').map(Number)
  const [eh, em] = draftEnd.value.split(':').map(Number)
  const s = new Date(base); s.setHours(sh||0, sm||0, 0, 0)
  const e = new Date(base); e.setHours(eh||0, em||0, 0, 0)
  draft.value.start = s
  draft.value.end   = e
  draft.value.title = draftRemark.value?.trim() || 'Untitled'
  if (draftTeacherId.value !== '') draft.value.teacherId = Number(draftTeacherId.value)
  if (draftRoomId.value !== '')    draft.value.roomId    = Number(draftRoomId.value)
  draft.value.teacherName = teacherNameById.value.get(draft.value.teacherId!) || draft.value.teacherName
  draft.value.roomName    = roomNameById.value.get(draft.value.roomId!) || draft.value.roomName
  clampEvent(draft.value)
}

async function confirmCreate() {
  if (!draft.value || !currentTableId.value) { showNotification('No time table for this group.', 'error'); return }
  applyDraftToEvent()

  // basic validations
  if (!draft.value.roomId){
    formError.value = 'Please choose a room.'
    return
  }
  if (draft.value.end <= draft.value.start){
    formError.value = 'End time must be after start time.'
    return
  }

  // local overlap check (same day + same room)
  const hit = findOverlap(draft.value)
  if (hit){
    formError.value = `Conflicts with "${hit.title}" (${hit.start.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}–${hit.end.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}) in ${hit.roomName}.`
    return
  }

  try {
    await createSlotOnServer(currentTableId.value, draft.value)
    showNotification('Time slot created.', 'success')
    showCreate.value = false
    draft.value = null
    await fetchTableDetail(currentTableId.value)
  } catch (e:any) {
    const msg = e?.message || 'Failed to create time slot'
    formError.value = msg
    showNotification(msg, 'error')
    console.error('Create error:', e)
  }
}
function cancelCreate() { showCreate.value = false; draft.value = null; formError.value = null }

async function onEventDelete(ev: CalEvent) {
  if (!currentTableId.value) return false
  try {
    await deleteSlotOnServer(currentTableId.value, Number(ev.id))
    showNotification('Time slot deleted.', 'success')
    await fetchTableDetail(currentTableId.value)
    return true
  } catch (e:any) {
    const msg = e?.message || 'Failed to delete time slot'
    showNotification(msg, 'error')
    console.error('Delete slot API:', e)
    return false
  }
}
function onEventChange() { return false }

/* ---------- Load ---------- */
async function buildIndexAndPickGroup() {
  try {
    const all = await fetchAllPages()

    // Build group list + index to table id
    const groupMap = new Map<number,string>()
    const index = new Map<number, number>()
    const seen = new Set<string>()
    all.forEach(s => {
      const gid = s.time_table?.group?.id ?? s.time_table?.group_id
      const gname = s.time_table?.group?.name
      if (gid) {
        if (gname) groupMap.set(gid, gname)
        const key = `${gid}:${s.time_table_id}`
        if (!seen.has(key)) { seen.add(key); if (!index.has(gid)) index.set(gid, s.time_table_id) }
      }
    })

    groupOptions.value = Array.from(groupMap, ([id,name]) => ({id,name})).sort((a,b)=>a.name.localeCompare(b.name))
    tableIdByGroup.value = index
  } catch {
    // still allow fallback below
    groupOptions.value = groupOptions.value.length ? groupOptions.value : [{ id: 3, name: 'GIC-Internship' }]
  }

  // default selection
  if (!selectedGroupId.value) {
    const gic = groupOptions.value.find(g => /GIC-Internship/i.test(g.name))
    selectedGroupId.value = (gic || groupOptions.value[0] || {id:null}).id || null
  }

  // Primary: use mapping; Fallback: DEFAULT_TABLE_ID
  currentTableId.value =
    (selectedGroupId.value ? tableIdByGroup.value.get(selectedGroupId.value) ?? null : null)
    ?? DEFAULT_TABLE_ID
}

async function load() {
  loading.value = true; error.value = null
  try {
    await Promise.all([fetchStaff(), fetchRooms()])
    await buildIndexAndPickGroup()
    await fetchTableDetail(currentTableId.value || DEFAULT_TABLE_ID) // always fetch at least fallback table
  } catch (e:any) {
    console.error('Load error:', e)
    error.value = e?.message || 'Failed to load'
    events.value = []
  } finally { loading.value = false }
}
onMounted(load)

watch(selectedGroupId, async (gid) => {
  currentTableId.value =
    (gid ? tableIdByGroup.value.get(gid) ?? null : null)
    ?? DEFAULT_TABLE_ID
  await fetchTableDetail(currentTableId.value!)
})
</script>

<template>
  <div class="p-4 space-y-3">
    <div class="flex items-center gap-3">
      <h2 class="text-3xl font-bold">Time Table</h2>

      <div class="ml-auto flex items-center gap-3">
        <select v-model.number="selectedGroupId" class="border rounded px-3 py-2 text-sm min-w-[16rem]">
          <option v-for="g in groupOptions" :key="g.id" :value="g.id">{{ g.name }}</option>
        </select>
        <button class="text-sm underline" :disabled="loading" @click="load">
          {{ loading ? 'Loading…' : 'Reload' }}
        </button>
      </div>
    </div>

    <div class="text-[13px] text-gray-600">
      Tip: <b>Double-click</b> an empty slot to create. Double-click an event to delete.
    </div>
    <div v-if="error" class="text-red-600 text-sm">{{ error }}</div>

    <vue-cal
      class="timetable-cal"
      default-view="week"
      :selected-date="initialDate"
      :disable-views="['years','year','month','day']"
      hide-view-selector
      :views-bar="false"
      :time-from="timeFrom"
      :time-to="timeTo"
      :snap-to-time="snapTo"
      :events="events"
      :editable-events="true"
      @event-change="onEventChange"
      @event-delete="onEventDelete"
      @cell-dblclick="onCellDbl"
      :hide-weekends="false"
    >
      <template #event="{ event }">
        <div class="event-card" @dblclick.stop="onEventDelete(event)" title="Double-click to delete">
          <div class="event-title">{{ event.title }}</div>
          <div class="event-time">
            {{ new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }} –
            {{ new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }}
          </div>
          <div class="event-meta"><span class="label">TEACHER</span> {{ event.teacherName || '—' }}</div>
          <div class="event-meta"><span class="label">ROOM</span> {{ event.roomName || '—' }}</div>
          <div class="event-meta small"><span class="label">GROUP</span> {{ event.groupName || '—' }}</div>
        </div>
      </template>
    </vue-cal>

    <div v-if="!loading && !events.length" class="text-sm text-gray-500">
      No events for this table.
    </div>

    <!-- Create dialog -->
    <div v-if="showCreate" class="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-lg p-5 w-full max-w-xl space-y-4">
        <div class="text-xl font-semibold">Create Time Slot</div>

        <div class="text-gray-700">Day: <b>{{ draftDayLabel }}</b></div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm mb-1">Start</label>
            <input v-model="draftStart" type="time" class="border rounded px-3 py-2 w-full">
          </div>
          <div>
            <label class="block text-sm mb-1">End</label>
            <input v-model="draftEnd" type="time" class="border rounded px-3 py-2 w-full">
          </div>
        </div>

        <div>
          <label class="block text-sm mb-1">Teacher</label>
          <select v-model="draftTeacherId" class="border rounded px-3 py-2 w-full">
            <option value="">(none)</option>
            <option v-for="t in staffOptions" :key="t.id" :value="t.id">{{ t.name }}</option>
          </select>
        </div>

        <div>
          <label class="block text-sm mb-1">Room <span class="text-gray-500">(required)</span></label>
          <select v-model="draftRoomId" class="border rounded px-3 py-2 w-full">
            <option value="">(none)</option>
            <option v-for="r in roomOptions" :key="r.id" :value="r.id">{{ r.name }}</option>
          </select>
        </div>

        <div>
          <label class="block text-sm mb-1">Remark</label>
          <input v-model="draftRemark" class="border rounded px-3 py-2 w-full" placeholder="e.g., History - World War II" />
        </div>

        <div v-if="formError" class="text-red-600 text-sm">{{ formError }}</div>

        <div class="text-xs text-gray-500">
          Group: {{ groupOptions.find(g=>g.id===selectedGroupId)?.name || '—' }} •
          Table #{{ currentTableId || '—' }}
        </div>

        <div class="flex justify-end gap-2">
          <button class="px-3 py-2 rounded border" @click="cancelCreate">Cancel</button>
          <button class="px-3 py-2 rounded bg-blue-600 text-white" @click="confirmCreate">Create</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Fill viewport and remove internal scrollbars */
:deep(.timetable-cal.vuecal){
  height: calc(100vh - 120px);
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #fff;
}

/* Bigger hour rows so cards are larger and room line is visible */
:deep(.vuecal__time-cell){ height: 64px !important; }

/* No inner scrollbars */
:deep(.vuecal__view), :deep(.vuecal__bg), :deep(.vuecal__grid){ overflow: visible !important; }
:deep(.vuecal__now-line), :deep(.vuecal__now-label){ display:none!important; }
:deep(.vuecal__bg .vuecal__cell){ border-color:#eef2f7!important; }

/* Event cards */
:deep(.vuecal__event){
  border-radius: 14px;
  border: 1px solid transparent;
  box-shadow: 0 1px 0 rgba(0,0,0,.04);
  transition: transform .06s ease, box-shadow .12s ease, border-color .12s ease;
  min-height: 110px;
  overflow: hidden;
}
:deep(.vuecal__event:hover){
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(17,24,39,.08);
  border-color: rgba(31,41,55,.06);
}
:deep(.vuecal__event.event-blue){ background:#eef4ff; border-color:#c7d2fe; }

.event-card{ padding: 12px; font-size: 13px; line-height: 1.35; display: grid; gap: 4px; }
.event-title{ font-weight: 800; font-size: 14px; margin-bottom: 2px; white-space: pre-wrap; }
.event-time{ opacity:.85; margin-bottom: 2px; font-size: 13px; }
.event-meta{ opacity:.95; display:flex; gap:8px; align-items:baseline; font-size:13px; }
.event-meta.small{ opacity:.8; font-size:12px; }
.event-meta .label{ opacity:.7; letter-spacing:.04em; font-weight:700; font-size:12px; }
</style>
