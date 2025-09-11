<script setup lang="ts">
import { ref, onMounted } from 'vue'
import VueCal from 'vue-cal'
import 'vue-cal/dist/vuecal.css'
import TimeTableCRUD from '@/stores/apis/TimeTableCRUD'

// ===== Config =====
const timeFrom = 7 * 60
const timeTo   = 17 * 60
const snapTo   = 15

// ===== Types =====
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

// ===== API (Hybrid: read from API once, write to localStorage) =====
const api = new TimeTableCRUD({
  baseURL: 'http://localhost:3000',
  storageKey: 'timetable_events_v1',
  seedOnFirstLoad: true, // fetch once from /events if local is empty
})

// ===== State =====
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

// ===== Utils =====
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

// ===== Handlers (LOCAL writes only) =====
async function onEventCreate(ev: CalEvent) {
  if (!ev.id) ev.id = Math.random().toString(36).slice(2)
  if (!ev.title) ev.title = 'New event'
  if (!ev.class) ev.class = 'event-blue'
  if (!events.value.some(e => String(e.id) === String(ev.id))) events.value.push(ev)
  await api.create(toStored(ev))
}
async function onEventChange(ev: CalEvent) {
  await api.update(toStored(ev))
}
async function onEventDelete(ev: CalEvent) {
  const id = ev.id
  events.value = events.value.filter(e => String(e.id) !== String(id))
  if (id != null) await api.remove(id)
}

// ===== Inline editing =====
function commitFieldFromEl(el: HTMLElement, ev: CalEvent, field: 'title'|'room'|'teacher') {
  const text = el.innerText.replace(/\s+\n?$/, '').trim()
  ev[field] = text || (field === 'title' ? 'Untitled' : '')
  api.update(toStored(ev))
}
function onFieldKeydown(e: KeyboardEvent, ev: CalEvent, field: 'title'|'room'|'teacher') {
  const el = e.currentTarget as HTMLElement
  if (e.key === 'Enter' && !e.shiftKey) {
    commitFieldFromEl(el, ev, field)
    ;(el as HTMLElement).blur() // <-- semicolon keeps TS happy
  }
}
function onFieldBlur(e: FocusEvent, ev: CalEvent, field: 'title'|'room'|'teacher') {
  commitFieldFromEl(e.currentTarget as HTMLElement, ev, field)
}
function onEventDblClick(ev: CalEvent) {
  onEventDelete(ev)
}

// (Optional) Manual sync (will cause reload due to json-server write)
async function syncNow() {
  await api.syncToServer()
}
</script>

<template>
  <div class="p-4">
    <div class="mb-3 flex items-center justify-between gap-2">
      <h2 class="text-3xl font-bold">Time Table</h2>
      <div class="flex items-center gap-2">
        <button type="button" class="rounded border px-3 py-1 text-sm" @click="loadFromApi">
          Reload (from local)
        </button>
        <!-- Optional: sync to server (will trigger a reload due to json-server writing) -->
        <!-- <button type="button" class="rounded border px-3 py-1 text-sm" @click="syncNow">Sync to server</button> -->
      </div>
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
          <!-- Title -->
          <div
            class="event-title"
            contenteditable="true"
            spellcheck="false"
            @keydown="onFieldKeydown($event, event, 'title')"
            @blur="onFieldBlur($event, event, 'title')"
          >{{ event.title }}</div>

          <div class="event-time">
            {{ new Date(event.start).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) }}
            –
            {{ new Date(event.end).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) }}
          </div>

          <!-- Room -->
          <div class="event-meta">
            Room:
            <span
              contenteditable="true"
              spellcheck="false"
              @keydown="onFieldKeydown($event, event, 'room')"
              @blur="onFieldBlur($event, event, 'room')"
            >{{ event.room }}</span>
          </div>

          <!-- Teacher -->
          <div class="event-meta">
            Teacher:
            <span
              contenteditable="true"
              spellcheck="false"
              @keydown="onFieldKeydown($event, event, 'teacher')"
              @blur="onFieldBlur($event, event, 'teacher')"
            >{{ event.teacher }}</span>
          </div>
        </div>
      </template>
    </vue-cal>
  </div>
</template>

<style scoped>
/* Calendar container */
:deep(.timetable-cal.vuecal) {
  height: 620px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #fff;
  overflow: hidden;
}
/* Bigger hour gap */
:deep(.vuecal__time-cell) { height: 64px !important; }
:deep(.vuecal__bg .vuecal__time) { padding-top: 6px; }
/* Subtle grid lines */
:deep(.vuecal__bg .vuecal__cell) { border-color: #eef2f7 !important; }
:deep(.vuecal__body) {
  background-image: linear-gradient(to bottom, rgba(0,0,0,0.02), rgba(0,0,0,0.02));
}
/* Hide the red 'now' line */
:deep(.vuecal__now-line), :deep(.vuecal__now-label) { display: none !important; }
/* Event card styling */
:deep(.vuecal__event) {
  border-radius: 10px;
  box-shadow: 0 1px 0 rgba(0,0,0,0.04);
  transition: transform .06s ease, box-shadow .12s ease, border-color .12s ease;
  border: 1px solid transparent;
}
:deep(.vuecal__event:hover) {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(17, 24, 39, 0.06);
  border-color: rgba(31, 41, 55, 0.05);
}
/* Color tags */
:deep(.vuecal__event.event-blue)   { background: #f1f5ff; border-color: #c7d2fe; }
:deep(.vuecal__event.event-green)  { background: #ecfdf5; border-color: #bbf7d0; }
:deep(.vuecal__event.event-purple) { background: #f5f3ff; border-color: #ddd6fe; }
/* Event content */
.event-card { padding: 8px 10px; font-size: 12px; line-height: 1.1; }
.event-title { font-weight: 600; font-size: 13px; margin-bottom: 2px; white-space: pre-wrap; }
.event-time { opacity: 0.85; margin-bottom: 2px; }
.event-meta { opacity: 0.85; }
/* Headers */
:deep(.vuecal__weekdays-headings) { background: #f8fafc; border-bottom: 1px solid #e5e7eb; }
:deep(.vuecal__heading) { font-weight: 600; color: #111827; }
/* Responsive */
@media (max-width: 768px) {
  :deep(.timetable-cal.vuecal) { height: 560px; }
  :deep(.vuecal__time-cell) { height: 56px !important; }
}
@media (max-width: 480px) {
  :deep(.timetable-cal.vuecal) { height: 500px; }
  :deep(.vuecal__time-cell) { height: 52px !important; }
}
</style>
