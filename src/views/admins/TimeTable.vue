<script setup lang="ts">
import { ref } from 'vue'
import VueCal from 'vue-cal'
import 'vue-cal/dist/vuecal.css'   // v4 stylesheet

const timeFrom = 7 * 60   // 07:00
const timeTo   = 17 * 60  // 17:00
const snapTo   = 15

// Anchor demo data to current Monday
function startOfWeekMonday(base = new Date()) {
  const d = new Date(base)
  const day = d.getDay() // 0=Sun..6=Sat
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day))
  d.setHours(0, 0, 0, 0)
  return d
}
function at(monday: Date, dayOffset: number, hour: number, minute = 0) {
  const d = new Date(monday)
  d.setDate(d.getDate() + dayOffset)
  d.setHours(hour, minute, 0, 0)
  return d
}
const monday = startOfWeekMonday()

type CalEvent = {
  id?: string | number
  title: string
  start: Date
  end: Date
  room?: string
  teacher?: string
  class?: string
}

const events = ref<CalEvent[]>([
  { id: 'e1', title: 'Maths',       start: at(monday, 0,  7, 30), end: at(monday, 0,  9,  0), room: 'A201', teacher: 'Ms. Chan',  class: 'event-blue' },
  { id: 'e2', title: 'Physics Lab', start: at(monday, 0,  8, 30), end: at(monday, 0, 10,  0), room: 'B105', teacher: 'Mr. Lee',   class: 'event-green' },
  { id: 'e3', title: 'Chemistry',   start: at(monday, 2, 13,  0), end: at(monday, 2, 15,  0), room: 'C301', teacher: 'Dr. Sok',   class: 'event-purple' },
])

// v4 emits the event object directly (NOT { event })
function onEventCreate(ev: CalEvent) {
  if (!ev.id) ev.id = Math.random().toString(36).slice(2)
  if (!ev.title) ev.title = 'New event'
  if (!events.value.includes(ev)) events.value.push(ev)
}
function onEventChange(_ev: CalEvent) {
  // vue-cal mutates in place; persist if needed
}
function onEventDelete(ev: CalEvent) {
  events.value = events.value.filter(e => e !== ev)
}

// Read dialog
const showDialog = ref(false)
const activeEvent = ref<CalEvent | null>(null)
function onEventClick(ev: CalEvent) {
  activeEvent.value = ev
  showDialog.value  = true
}
function onEventDblClick(ev: CalEvent) {
  events.value = events.value.filter(e => e !== ev)
}
</script>

<template>
  <div class="p-4">
    <h2 class="text-3xl font-bold mb-3">Time Table</h2>

    <!-- IMPORTANT: no inline comments inside this opening tag -->
    <vue-cal
      class="vuecal--full-height-delete"
      default-view="week"
      :disable-views="['years','year','month','day']"
      hide-view-selector
      :views-bar="false"
      :time-from="timeFrom"
      :time-to="timeTo"
      :snap-to-time="snapTo"
      :events="events"
      :editable-events="true"
      @event-create="onEventCreate"
      @event-change="onEventChange"
      @event-delete="onEventDelete"
      :on-event-click="onEventClick"
      :on-event-dblclick="onEventDblClick"
    >
      <template #event="{ event }">
        <div class="p-1.5 text-xs leading-tight">
          <div class="font-semibold text-sm truncate">{{ event.title }}</div>
          <div class="opacity-80">
            {{ new Date(event.start).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) }} –
            {{ new Date(event.end).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) }}
          </div>
          <div v-if="event.room" class="opacity-80">· {{ event.room }}</div>
          <div v-if="event.teacher" class="opacity-80">Teacher: {{ event.teacher }}</div>
        </div>
      </template>
    </vue-cal>

    <!-- Read dialog -->
    <div v-if="showDialog && activeEvent" class="fixed inset-0 bg-black/30 flex items-center justify-center" @click="showDialog=false">
      <div class="bg-white rounded-lg p-4 w-[320px]" @click.stop>
        <div class="text-lg font-semibold mb-2">{{ activeEvent.title }}</div>
        <div class="text-sm text-gray-600">
          {{ new Date(activeEvent.start).toLocaleString() }} —
          {{ new Date(activeEvent.end).toLocaleString() }}
        </div>
        <div v-if="activeEvent.room" class="mt-1 text-sm">Room: {{ activeEvent.room }}</div>
        <div v-if="activeEvent.teacher" class="text-sm">Teacher: {{ activeEvent.teacher }}</div>
        <div class="mt-4 flex justify-end gap-2">
          <button class="px-3 py-1 border rounded" @click="showDialog=false">Close</button>
          <button class="px-3 py-1 border rounded text-red-600" @click="onEventDblClick(activeEvent)">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(.vuecal__event.event-blue)   { background: #eff6ff; border: 1px solid #bfdbfe; }
:deep(.vuecal__event.event-green)  { background: #ecfdf5; border: 1px solid #bbf7d0; }
:deep(.vuecal__event.event-purple) { background: #f5f3ff; border: 1px solid #ddd6fe; }
:deep(.vuecal) { height: 560px; border-radius: 10px; }
</style>
