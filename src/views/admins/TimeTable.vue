<script setup lang="ts">
import { ref, onMounted } from 'vue'
import VueCal from 'vue-cal'
import 'vue-cal/dist/vuecal.css'
import TimeTableCRUD from '@/stores/apis/TimeTableCRUD'

const timeFrom = 7 * 60   // 07:00
const timeTo   = 17 * 60  // 17:00
const snapTo   = 15

type CalEvent = {
  id?: string | number
  title: string
  start: Date
  end: Date
  room?: string
  teacher?: string
  class?: string
}
type StoredEvent = {
  id: string | number
  title: string
  start: string
  end: string
  room?: string
  teacher?: string
  class?: string
}

// --- clamp within the visible day
function clampMinutes(total: number) {
  return Math.max(timeFrom, Math.min(timeTo, total))
}
function clampEventToWindow(ev: CalEvent) {
  const s = ev.start, e = ev.end
  let sM = s.getHours() * 60 + s.getMinutes()
  let eM = e.getHours() * 60 + e.getMinutes()
  sM = clampMinutes(sM)
  eM = clampMinutes(eM)
  if (eM <= sM) eM = Math.min(timeTo, sM + snapTo)
  const ns = new Date(s); ns.setHours(Math.floor(sM/60), sM%60, 0, 0)
  const ne = new Date(e); ne.setHours(Math.floor(eM/60), eM%60, 0, 0)
  ev.start = ns; ev.end = ne
}

// Hybrid: read once from API, then write to localStorage so json-server file writes don’t reload your app
const api = new TimeTableCRUD({
  baseURL: 'http://localhost:3000',
  storageKey: 'timetable_events_v1',
  seedOnFirstLoad: true,
})

const events = ref<CalEvent[]>([])

onMounted(loadFromApi)
async function loadFromApi() {
  const data = await api.list()
  events.value = data.map((s: StoredEvent) => ({
    id: s.id,
    title: s.title,
    start: new Date(s.start),
    end: new Date(s.end),
    room: s.room,
    teacher: s.teacher,
    class: s.class
  }))
}

function toStored(e: CalEvent): StoredEvent {
  return {
    id: String(e.id ?? ''),
    title: e.title,
    start: e.start.toISOString(),
    end: e.end.toISOString(),
    room: e.room,
    teacher: e.teacher,
    class: e.class
  }
}

// Handlers (LOCAL writes)
async function onEventCreate(ev: CalEvent) {
  if (!ev.id) ev.id = Math.random().toString(36).slice(2)
  if (!ev.title) ev.title = 'New event'
  if (!ev.class) ev.class = 'event-blue'
  clampEventToWindow(ev)
  if (!events.value.some(e => String(e.id) === String(ev.id))) events.value.push(ev)
  await api.create(toStored(ev))
}
async function onEventChange(ev: CalEvent) {
  clampEventToWindow(ev)
  await api.update(toStored(ev))
}
async function onEventDelete(ev: CalEvent) {
  const id = ev.id
  events.value = events.value.filter(e => String(e.id) !== String(id))
  if (id != null) await api.remove(id)
}

// Inline editing
function commitFieldFromEl(el: HTMLElement, ev: CalEvent, field: 'title'|'room'|'teacher') {
  const text = el.innerText.replace(/\s+\n?$/, '').trim()
  ev[field] = text || (field === 'title' ? 'Untitled' : '')
  api.update(toStored(ev))
}
function onFieldKeydown(e: KeyboardEvent, ev: CalEvent, field: 'title'|'room'|'teacher') {
  const el = e.currentTarget as HTMLElement
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    commitFieldFromEl(el, ev, field)
    ;(el as HTMLElement).blur()
  }
}
function onFieldBlur(e: FocusEvent, ev: CalEvent, field: 'title'|'room'|'teacher') {
  commitFieldFromEl(e.currentTarget as HTMLElement, ev, field)
}
function onEventDblClick(ev: CalEvent) { onEventDelete(ev) }
</script>

<template>
  <div class="p-4">
    <div class="mb-3 flex items-center justify-between gap-2">
      <h2 class="text-3xl font-bold">Week 37 (September 2025)</h2>
      <button type="button" class="rounded border px-3 py-1 text-sm" @click="loadFromApi">
        Reload (from local)
      </button>
    </div>

    <vue-cal
      class="timetable-cal"
      default-view="week"
      :disable-views="['years','year','month','day']"
      hide-view-selector
      :views-bar="false"
      :time-from="timeFrom"
      :time-to="timeTo"
      :snap-to-time="snapTo"
      :events="events"
      :editable-events="true"
      :on-event-create="onEventCreate"
      @event-change="onEventChange"
      @event-delete="onEventDelete"
      :on-event-dblclick="onEventDblClick"
      :hide-weekends="false"
    >
      <template #event="{ event }">
        <div class="event-card" @dblclick.stop="onEventDblClick(event)">
          <div class="event-title" contenteditable spellcheck="false"
               @keydown="onFieldKeydown($event, event, 'title')"
               @blur="onFieldBlur($event, event, 'title')">{{ event.title }}</div>

          <div class="event-time">
            {{ new Date(event.start).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) }} –
            {{ new Date(event.end).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) }}
          </div>

          <div class="event-meta">
            Room:
            <span contenteditable spellcheck="false"
                  @keydown="onFieldKeydown($event, event, 'room')"
                  @blur="onFieldBlur($event, event, 'room')">{{ event.room }}</span>
          </div>
          <div class="event-meta">
            Teacher:
            <span contenteditable spellcheck="false"
                  @keydown="onFieldKeydown($event, event, 'teacher')"
                  @blur="onFieldBlur($event, event, 'teacher')">{{ event.teacher }}</span>
          </div>
        </div>
      </template>
    </vue-cal>
  </div>
</template>

<style scoped>
/* Let VueCal compute rows itself — we only control the overall widget height */
:deep(.timetable-cal.vuecal) {
  height: 740px;              /* adjust to taste; more height = larger hour gaps */
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #fff;
  /* DO NOT set overflow here; VueCal manages its own scrolling */
}

/* Do NOT override .vuecal__time-cell or .vuecal__bg .vuecal__cell heights */

/* Optional cosmetics only */
:deep(.vuecal__bg .vuecal__cell) { border-color: #eef2f7 !important; }
:deep(.vuecal__now-line), :deep(.vuecal__now-label) { display: none !important; }

:deep(.vuecal__event) {
  border-radius: 10px;
  box-shadow: 0 1px 0 rgba(0,0,0,0.04);
  transition: transform .06s ease, box-shadow .12s ease, border-color .12s ease;
  border: 1px solid transparent;
}
:deep(.vuecal__event:hover) {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(17, 24, 39, 0.06);
  border-color: rgba(31,41,55,0.05);
}
:deep(.vuecal__event.event-blue)   { background: #f1f5ff; border-color: #c7d2fe; }
:deep(.vuecal__event.event-green)  { background: #ecfdf5; border-color: #bbf7d0; }
:deep(.vuecal__event.event-purple) { background: #f5f3ff; border-color: #ddd6fe; }

.event-card { padding: 8px 10px; font-size: 12px; line-height: 1.1; }
.event-title { font-weight: 600; font-size: 13px; margin-bottom: 2px; white-space: pre-wrap; }
.event-time  { opacity: 0.85; margin-bottom: 2px; }
.event-meta  { opacity: 0.85; }
</style>
