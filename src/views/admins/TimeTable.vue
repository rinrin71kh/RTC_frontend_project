<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import VueCal from 'vue-cal'
import 'vue-cal/dist/vuecal.css'
import { showNotification } from '@/lib/notifications'

/* ---------- Config ---------- */
const API_BASE = '/api'            // {{base_url}}  (slots, groups, semesters)
const API_BASE_TABLES = '/api'     // {{base_url2}} (time-table list + group slots)
const snapTo = 15
const MIN_MIN = 50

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
  timeTableId?: number
  timeTableName?: string
}
type APISlot = {
  id: number
  teacher_id: number
  time_table_id: number
  subject_id: number | null
  remark: string | null
  day_of_week: string
  time_slot: string
  location_id: number | null
  time_slot_date: string
  time_table?: { id:number; name:string }
  teacher?: { id:number; name:string }
  location?: { id:number; name:string }
}
type TimeSlotListResponse = { time_slots: { data: APISlot[]; current_page: number; last_page: number } }
type StaffListResponse = { users: { data: Array<{ id:number; name:string; roles?: Array<{role_key:string}> }> } }
type LocationsResponse = { locations: { data: Array<{ id:number; name:string }> } }
type TimeTablesResponse = {
  time_tables: {
    data: Array<{ id:number; name:string; group_id?:number }>
    current_page: number; last_page: number; next_page_url?: string | null
  }
}

/* ---------- State ---------- */
const allEvents = ref<CalEvent[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const initialDate = ref<Date>(new Date())
const timeFromM = ref(7*60)
const timeToM   = ref(18*60)

/** Time table list (for dropdown) */
const timeTableOptions = ref<Array<{ id:number; name:string }>>([])
const selectedTimeTableId = ref<number | null>(null)

/** Filters (UI unchanged) */
const groupOptions    = ref<Array<{ id:number; name:string }>>([])
const semesterOptions = ref<Array<{ id:number; name:string }>>([])
const filterGroupId    = ref<number | null>(null)
const filterSemesterId = ref<number | null>(null)

/** While a group is selected, we show only that group's slots */
const groupMode = ref(false)

/** Editor lists */
const staffOptions = ref<Array<{ id:number; name:string }>>([])
const roomOptions  = ref<Array<{ id:number; name:string }>>([])

/* ---------- Helpers ---------- */
const subjectId = 1
function minutesOf(d: Date){ return d.getHours()*60 + d.getMinutes() }
function ensureMinDuration(start: Date, end: Date){
  if ((+end - +start)/60000 < MIN_MIN){ const e = new Date(start); e.setMinutes(e.getMinutes()+MIN_MIN); return e }
  return end
}
function parseHHMMSS(t: string){ const [hh,mm]=(t||'').split(':').map(x=>parseInt(x||'0',10)); return { h:hh||0, m:mm||0 } }
function parseAPIDate(d: string){
  const [a,b,c] = (d||'').split('-').map(x=>parseInt(x||'0',10))
  if ((d||'').length>=10 && String(a).length===4) return { y:a||1970, m:b||1, d:c||1 }
  return { y:c||1970, m:b||1, d:a||1 }
}
function slotToDates(dateStr: string, startTime: string, endTime: string){
  const { y, m, d } = parseAPIDate(dateStr)
  const { h:sh, m:sm } = parseHHMMSS(startTime)
  const { h:eh, m:em } = parseHHMMSS(endTime)
  return { start:new Date(y, m-1, d, sh, sm, 0, 0), end:new Date(y, m-1, d, eh, em, 0, 0) }
}
function widenCalendarWindow(evts: CalEvent[]){
  if (!evts.length){ timeFromM.value=7*60; timeToM.value=18*60; return }
  let minM=24*60, maxM=0
  for (const e of evts){ minM=Math.min(minM, minutesOf(e.start)); maxM=Math.max(maxM, minutesOf(e.end)) }
  timeFromM.value = Math.max(0, Math.floor(minM/60 - 1) * 60)
  timeToM.value   = Math.min(24*60, Math.ceil(maxM/60 + 1) * 60)
}
async function forceLayout(){ await nextTick(); window.dispatchEvent(new Event('resize')) }

/* ---------- API: slots ---------- */
async function fetchAllTimeSlotsPage(page=1){
  const res = await fetch(`${API_BASE}/time_table/get_all_time_slots?page=${page}`, { headers:{Accept:'application/json'} })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return await res.json() as TimeSlotListResponse
}
async function fetchAllTimeSlots(): Promise<APISlot[]>{
  const first = await fetchAllTimeSlotsPage(1)
  const all: APISlot[] = [...(first.time_slots?.data || [])]
  const last = first.time_slots?.last_page || 1
  for (let p=2; p<=last; p++){
    const page = await fetchAllTimeSlotsPage(p)
    all.push(...(page.time_slots?.data || []))
  }
  return all
}

/** Group-filtered slots (MUST use {{base_url2}}) */
async function fetchAllTimeSlotsByGroup(groupId:number){
  let url: string | null = `${API_BASE_TABLES}/time_table/get_all_time_slot_by_group/${groupId}`
  const slots: APISlot[] = []
  let guard = 0
  let apiMessage: string | null = null

  while (url && guard < 50){
    const res = await fetch(url, { headers:{Accept:'application/json'} })

    // Always read body (even on errors)
    const txt = await res.text()
    let json: any = {}
    try{ json = JSON.parse(txt) }catch{}

    if (!res.ok){
      // When backend returns 404 with a message, use it instead of a generic error
      if (res.status === 404){
        apiMessage = json?.message || 'No time slots found for this group.'
        break
      }
      throw new Error(json?.message || `HTTP ${res.status}`)
    }

    const data: APISlot[] = json?.time_slots?.data || []
    if (!data.length && typeof json?.message === 'string' && /no time slots/i.test(json.message)){
      apiMessage = json.message
    }

    slots.push(...data)
    url = json?.time_slots?.next_page_url || null
    guard++
  }

  return { slots, apiMessage }
}

/* ---------- API: lists for dropdowns ---------- */
async function fetchGroups(){
  const res = await fetch(`${API_BASE}/groups/get_all_groups`, { headers:{Accept:'application/json'} })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json:any = await res.json()
  const list = Array.isArray(json?.groups?.data) ? json.groups.data : []
  groupOptions.value = list.map((g:any)=>({ id:g.id, name:g.name })).sort((a,b)=>a.name.localeCompare(b.name))
}
async function fetchSemesters(){
  const res = await fetch(`${API_BASE}/managements/get_all_semesters`, { headers:{Accept:'application/json'} })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json:any = await res.json()
  const list = Array.isArray(json?.semesters?.data) ? json.semesters.data : []
  semesterOptions.value = list
    .map((s:any)=>({ id:s.id, name:s.semester_key || `Semester ${s.semester_number}` }))
    .sort((a,b)=>a.name.localeCompare(b.name))
}

/* Time tables list (for dropdown) */
async function fetchTimeTablesFiltered(groupId:number|null, semesterId:number|null){
  const params = new URLSearchParams()
  if (groupId != null)    params.append('group_id', String(groupId))
  if (semesterId != null) params.append('semester_id', String(semesterId))
  let url = `${API_BASE_TABLES}/time_table/get_all_time_table${params.toString() ? `?${params.toString()}` : ''}`

  const items: Array<{ id:number; name:string }> = []
  let guard = 0
  while (url && guard < 50){
    const res = await fetch(url, { headers:{Accept:'application/json'} })
    if (!res.ok) throw new Error(`TTABLES ${res.status}`)
    const json = await res.json() as TimeTablesResponse
    items.push(...((json?.time_tables?.data || []).map(t => ({ id:t.id, name:t.name }))))
    // @ts-ignore
    url = (json?.time_tables?.next_page_url || null)
    guard++
  }
  return items
}

async function refreshTimeTables(){
  try{
    const filtered = await fetchTimeTablesFiltered(groupMode.value ? null : filterGroupId.value, groupMode.value ? null : filterSemesterId.value)
    if (!filtered.length && !groupMode.value){
      showNotification('No time tables match these filters.', 'error')
    }
    timeTableOptions.value = filtered.sort((a,b)=>a.name.localeCompare(b.name))
  }catch(e:any){
    const fallback = await fetchTimeTablesFiltered(null, null)
    timeTableOptions.value = fallback.sort((a,b)=>a.name.localeCompare(b.name))
    showNotification('Could not fetch filtered time tables. Showing all.', 'error')
  }

  if (!timeTableOptions.value.length){
    selectedTimeTableId.value = null
  }else if (!timeTableOptions.value.some(t => t.id === selectedTimeTableId.value)){
    selectedTimeTableId.value = timeTableOptions.value[0].id
  }
}

/* ---------- Build events from API ---------- */
function buildEventsFromSlots(slots: APISlot[]){
  return slots.map(s=>{
    let start_time = '08:00:00', end_time = '09:00:00'
    try{ const j = JSON.parse(s.time_slot||'{}'); start_time = j.start_time || start_time; end_time = j.end_time || end_time }catch{}
    const { start, end } = slotToDates(s.time_slot_date, start_time, end_time)
    return {
      id: s.id,
      title: (s.remark && s.remark.trim()) || 'Untitled',
      start, end, class: 'event-blue',
      teacherId: s.teacher_id,
      teacherName: s.teacher?.name ?? '',
      roomId: s.location_id ?? undefined,
      roomName: s.location?.name ?? '',
      timeTableId: s.time_table_id,
      timeTableName: s.time_table?.name
    } as CalEvent
  })
}

/* ---------- CRUD helpers for slots ---------- */
function toYMD(date: Date){
  const y=date.getFullYear(), m=String(date.getMonth()+1).padStart(2,'0'), d=String(date.getDate()).padStart(2,'0')
  return `${y}-${m}-${d}`
}
function dayName(date: Date){ return ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][date.getDay()] }
function eventToSlot(ev: CalEvent){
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
    time_slot_date: toYMD(ev.start),
    time_slot     : { start_time: `${sH}:${sM}:00`, end_time: `${eH}:${eM}:00` }
  }
}
async function createSlotOnServer(tableId:number, ev:CalEvent){
  const res = await fetch(`${API_BASE}/time_table/create_new_time_slot/${tableId}`, {
    method:'POST', headers:{ 'Content-Type':'application/json', Accept:'application/json' },
    body: JSON.stringify({ slots: [eventToSlot(ev)] })
  })
  const txt = await res.text(); let json:any = {}; try{ json = JSON.parse(txt) }catch{}
  if (!res.ok) throw new Error(json?.message || `HTTP ${res.status}`)
  if (json?.message && /conflict/i.test(json.message)) throw new Error(json.message)
}
async function updateSlotOnServer(slotId:number, ev:CalEvent){
  const res = await fetch(`${API_BASE}/time_table/update_time_slot/${slotId}`, {
    method:'PUT', headers:{ 'Content-Type':'application/json', Accept:'application/json' },
    body: JSON.stringify(eventToSlot(ev))
  })
  const txt = await res.text(); let json:any = {}; try{ json = JSON.parse(txt) }catch{}
  if (!res.ok) throw new Error(json?.message || `HTTP ${res.status}`)
  if (json?.message && /conflict/i.test(json.message)) throw new Error(json.message)
}
async function deleteSlotOnServer(tableId:number, slotId:number){
  const res = await fetch(`${API_BASE}/time_table/remove_time_slots`,{
    method:'POST', headers:{ 'Content-Type':'application/json', Accept:'application/json' },
    body: JSON.stringify({ time_table_id: tableId, slot_ids: [slotId] })
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
}

/* ---------- Filtering + window ---------- */
const filteredEvents = computed(() =>
  groupMode.value ? allEvents.value : allEvents.value.filter(e => e.timeTableId === selectedTimeTableId.value)
)
watch([filteredEvents], async () => {
  const evts = filteredEvents.value
  const first = evts.slice().sort((a,b)=>+a.start - +b.start)[0]
  initialDate.value = first ? new Date(first.start) : new Date()
  widenCalendarWindow(evts)
  await forceLayout()
})

/* ---------- UI handlers ---------- */
function eventTooltip(ev: CalEvent){
  const date = ev.start.toLocaleDateString(undefined, { weekday:'long', month:'short', day:'numeric', year:'numeric' })
  const t1 = ev.start.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })
  const t2 = ev.end.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })
  return `${ev.title}\n${date} • ${t1} – ${t2}\nTeacher: ${ev.teacherName||'—'} • Room: ${ev.roomName||'—'}\n#${ev.id}`
}
function onCellDbl(payload:any){
  let when: Date | null = null
  if (payload instanceof Date) when = payload
  else if (payload?.date instanceof Date) when = payload.date
  else if (payload?.startDate instanceof Date) when = payload.startDate
  openCreateDialog(when ?? new Date())
  return false
}

/* ---------- Create/Edit dialog ---------- */
const showEditor = ref(false)
const isEditing = ref(false)
const editingSlotId = ref<number|null>(null)

const draft = ref<CalEvent | null>(null)
const draftTeacherId = ref<number|''>(''); const draftRoomId = ref<number|''>(''); const draftRemark = ref<string>('New event')
const draftStart = ref('08:00'); const draftEnd = ref('09:00')
const formError = ref<string|null>(null)

const draftDayLabel = computed(() =>
  draft.value ? draft.value.start.toLocaleDateString(undefined, { weekday:'long', month:'short', day:'numeric' }) : '—'
)

function openCreateDialog(startApprox: Date){
  if (!selectedTimeTableId.value){ showNotification('Choose a time table first.', 'error'); return }
  formError.value = null; isEditing.value = false; editingSlotId.value = null
  const s = new Date(startApprox); const e = new Date(startApprox); e.setMinutes(e.getMinutes()+MIN_MIN)
  draft.value = {
    id:`local-${Math.random().toString(36).slice(2)}`, title:'New event',
    start:s, end:e, class:'event-blue',
    timeTableId: selectedTimeTableId.value,
    timeTableName: timeTableOptions.value.find(t => t.id === selectedTimeTableId.value)?.name
  }
  draftStart.value = `${String(s.getHours()).padStart(2,'0')}:${String(s.getMinutes()).padStart(2,'0')}`
  draftEnd.value   = `${String(e.getHours()).padStart(2,'0')}:${String(e.getMinutes()).padStart(2,'0')}`
  draftTeacherId.value = ''; draftRoomId.value = ''; draftRemark.value = 'New event'
  showEditor.value = true
}
function openEditFromEvent(ev: CalEvent){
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
  draft.value.teacherName = staffOptions.value.find(t => t.id === draft.value!.teacherId)?.name || draft.value.teacherName
  draft.value.roomName    = roomOptions.value.find(r => r.id === draft.value!.roomId)?.name || draft.value.roomName
}
async function saveEditor(){
  if (!draft.value || !selectedTimeTableId.value){ showNotification('No time table selected.', 'error'); return }
  applyDraftToEvent()
  if (!draft.value.roomId){ formError.value = 'Please choose a room.'; return }
  if (draft.value.end <= draft.value.start){ formError.value = 'End time must be after start time.'; return }

  const sameDay = (a:Date,b:Date)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate()
  const overlaps = (as:Date,ae:Date,bs:Date,be:Date)=> as<be && bs<ae
  const hit = filteredEvents.value.find(ev =>
    ev.id !== (isEditing.value ? editingSlotId.value : undefined) &&
    ev.roomId === draft.value!.roomId &&
    sameDay(ev.start, draft.value!.start) &&
    overlaps(ev.start, ev.end, draft.value!.start, draft.value!.end)
  )
  if (hit){ formError.value = `Conflicts with "${hit.title}" in ${hit.roomName}.`; return }

  try{
    if (isEditing.value && editingSlotId.value!=null){
      await updateSlotOnServer(editingSlotId.value, draft.value)
      showNotification('Time slot updated.', 'success')
    }else{
      await createSlotOnServer(selectedTimeTableId.value, draft.value)
      showNotification('Time slot created.', 'success')
    }
    showEditor.value = false; draft.value = null
    await load()
  }catch(e:any){
    const msg = e?.message || (isEditing.value ? 'Failed to update time slot' : 'Failed to create time slot')
    formError.value = msg; showNotification(msg, 'error')
  }
}
function cancelEditor(){ showEditor.value = false; draft.value = null; formError.value = null }

/** Drag/resize update */
async function onEventChange(payload:any){
  const ev = payload?.event ?? payload
  const slotId = Number(ev?.id)
  if (!slotId || Number.isNaN(slotId)){
    showNotification('Cannot update: missing slot id from server yet.', 'error')
    await load(); return false
  }
  const stored = allEvents.value.find(e => String(e.id) === String(slotId))
  const updated: CalEvent = { ...(stored || ev), id: slotId, start:new Date(ev.start), end:ensureMinDuration(new Date(ev.start), new Date(ev.end)) }
  try{
    await updateSlotOnServer(slotId, updated)
    showNotification('Time slot updated.', 'success')
    await load(); return true
  }catch(e:any){
    showNotification(e?.message || 'Failed to update time slot', 'error')
    await load(); return false
  }
}
async function onEventDelete(ev: CalEvent){
  if (!selectedTimeTableId.value) return false
  try{
    await deleteSlotOnServer(selectedTimeTableId.value, Number(ev.id))
    showNotification('Time slot deleted.', 'success')
    await load(); return true
  }catch(e:any){
    showNotification(e?.message || 'Failed to delete time slot', 'error')
    return false
  }
}

/* ---------- Loaders ---------- */
async function fetchStaff(){
  const res = await fetch(`${API_BASE}/users/get_all_users?role=Staff`, { headers:{Accept:'application/json'} })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json() as StaffListResponse
  const list = Array.isArray(json?.users?.data) ? json.users.data : []
  staffOptions.value = list
    .filter(u => (u.roles || []).some(r => r.role_key === 'Staff'))
    .map(u => ({ id: u.id, name: u.name }))
    .sort((a,b)=>a.name.localeCompare(b.name))
}
async function fetchRooms(){
  const res = await fetch(`${API_BASE}/locations/get_all_locations`, { headers:{Accept:'application/json'} })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json() as LocationsResponse
  const list = Array.isArray(json?.locations?.data) ? json.locations.data : []
  roomOptions.value = list.map(l=>({ id:l.id, name:l.name })).sort((a,b)=>a.name.localeCompare(b.name))
}

/* ---------- Group mode control ---------- */
async function enterGroupMode(groupId:number){
  loading.value = true
  try{
    const { slots, apiMessage } = await fetchAllTimeSlotsByGroup(groupId)
    if (!slots.length){
      showNotification(apiMessage || 'No time slots found for this group.', 'error')
      await exitGroupMode(false)
      return
    }
    groupMode.value = true
    const events = buildEventsFromSlots(slots)
    allEvents.value = events
    const firstTT = slots.find(s => typeof s.time_table_id === 'number')?.time_table_id || null
    if (firstTT) selectedTimeTableId.value = firstTT
    await refreshTimeTables()
  }catch(e:any){
    const msg = /404/.test(String(e?.message)) ? 'No time slots found for this group.' : (e?.message || 'Failed to load group time slots.')
    showNotification(msg, 'error')
    await exitGroupMode(false)
  }finally{
    loading.value = false
  }
}

async function exitGroupMode(showNote = true){
  groupMode.value = false
  filterGroupId.value = null
  if (showNote) showNotification('Group filter cleared.', 'success')
  await reloadAllView()
}
async function reloadAllView(){
  // reload all slots and keep current table filter
  const slots = await fetchAllTimeSlots()
  allEvents.value = buildEventsFromSlots(slots)
  await refreshTimeTables()
}

/* React to filter changes */
watch([filterGroupId, filterSemesterId], async ([g])=>{
  loading.value = true
  if (g != null){
    await enterGroupMode(g)
  }else{
    await exitGroupMode(false)
  }
  loading.value = false
})

/* ---------- Time table create/delete ---------- */
const showCreateTable = ref(false)
const newTableName = ref('Time Slot for GIC Internship')
const newTableDesc = ref('Time table for group Internship.')
const newTableGroupId = ref<number | null>(null)

async function createTimeTable(name:string, description:string, groupId:number){
  const res = await fetch(`${API_BASE_TABLES}/time_table/create_new_time_table`, {
    method:'POST', headers:{ 'Content-Type':'application/json', Accept:'application/json' },
    body: JSON.stringify({ name, description, group_id: groupId })
  })
  const txt = await res.text(); let json:any = {}; try{ json = JSON.parse(txt) }catch{}
  if (!res.ok) throw new Error(json?.message || `HTTP ${res.status}`)
  const newId = json?.time_table?.id ?? json?.data?.id ?? json?.id
  const newName = json?.time_table?.name ?? json?.data?.name ?? name
  if (typeof newId === 'number'){
    const exists = timeTableOptions.value.some(t => t.id === newId)
    if (!exists) timeTableOptions.value.push({ id:newId, name:newName })
    selectedTimeTableId.value = newId
  }
  showNotification('Time table created.', 'success')
}
async function deleteTimeTable(tableId:number){
  const res = await fetch(`${API_BASE_TABLES}/time_table/remove_time_table/${tableId}`, {
    method:'DELETE', headers:{ Accept:'application/json' }
  })
  const txt = await res.text(); let json:any = {}; try{ json = JSON.parse(txt) }catch{}
  if (!res.ok) throw new Error(json?.message || `HTTP ${res.status}`)
  showNotification('Time table deleted.', 'success')
  timeTableOptions.value = timeTableOptions.value.filter(t => t.id !== tableId)
  if (selectedTimeTableId.value === tableId) selectedTimeTableId.value = timeTableOptions.value[0]?.id ?? null
}
async function doCreateTable(){
  if (!newTableName.value.trim() || newTableGroupId.value == null){
    showNotification('Name and Group are required.', 'error'); return
  }
  try{
    await createTimeTable(newTableName.value.trim(), newTableDesc.value.trim(), Number(newTableGroupId.value))
    showCreateTable.value = false
    await refreshTimeTables()
  }catch(e:any){
    showNotification(e?.message || 'Failed to create time table', 'error')
  }
}
async function doDeleteTable(){
  const id = selectedTimeTableId.value
  if (!id){ showNotification('No time table selected.', 'error'); return }
  try{
    await deleteTimeTable(id)
    await refreshTimeTables()
  }catch(e:any){
    showNotification(e?.message || 'Failed to delete time table', 'error')
  }
}

/* ---------- Boot ---------- */
async function load(){
  loading.value = true; error.value = null
  try{
    await Promise.all([fetchStaff(), fetchRooms(), fetchGroups(), fetchSemesters()])
    await refreshTimeTables()
    const slots = await fetchAllTimeSlots()
    allEvents.value = buildEventsFromSlots(slots)
    const evts = filteredEvents.value
    const first = evts.slice().sort((a,b)=>+a.start - +b.start)[0]
    initialDate.value = first ? new Date(first.start) : new Date()
    widenCalendarWindow(evts)
    await forceLayout()
  }catch(e:any){
    error.value = e?.message || 'Failed to load'
    allEvents.value = []
  }finally{ loading.value = false }
}
onMounted(load)
</script>

<template>
  <div class="p-4 space-y-4">
    <h2 class="text-3xl font-bold">Time Table</h2>

    <!-- Filters row (UI unchanged) -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">Time table</label>
        <select v-model.number="selectedTimeTableId"
                class="border rounded px-3 py-2 text-sm w-full"
                :disabled="loading || !timeTableOptions.length || groupMode">
          <option v-for="t in timeTableOptions" :key="t.id" :value="t.id">{{ t.name }}</option>
        </select>
      </div>

      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">Group</label>
        <select class="border rounded px-3 py-2 text-sm w-full"
                :disabled="loading"
                v-model="filterGroupId">
          <option :value="null">(all groups)</option>
          <option v-for="g in groupOptions" :key="g.id" :value="g.id">{{ g.name }}</option>
        </select>
      </div>

      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">Semester</label>
        <select class="border rounded px-3 py-2 text-sm w-full"
                :disabled="loading || groupMode"
                v-model="filterSemesterId">
          <option :value="null">(all semesters)</option>
          <option v-for="s in semesterOptions" :key="s.id" :value="s.id">{{ s.name }}</option>
        </select>
      </div>

      <div class="flex gap-2 justify-end">
        <button class="px-3 py-2 rounded border" @click="showCreateTable = true" :disabled="loading">New time table</button>
        <button class="px-3 py-2 rounded border text-red-600" @click="doDeleteTable" :disabled="loading || !selectedTimeTableId">Delete current</button>
        <button class="px-3 py-2 rounded underline" :disabled="loading" @click="groupMode ? exitGroupMode() : (filterGroupId=null, filterSemesterId=null)">Clear</button>
      </div>
    </div>

    <div class="text-[13px] text-gray-600">
      Tip: <b>Double-click</b> an empty slot to create. Double-click an event to delete.
      Drag/resize to update times. Right-click a card to edit details. Hover a card to see full info.
      <span v-if="groupMode" class="ml-2 px-2 py-0.5 rounded bg-blue-50 text-blue-700">Group filter active</span>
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
              <option v-for="g in groupOptions" :key="g.id" :value="g.id">{{ g.name }}</option>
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
</style>
