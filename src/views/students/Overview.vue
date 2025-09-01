<template>
  <div class="p-3">
    <!-- Attendance -->
    <AttendanceStatus :stats="stats" />

    <!-- Header -->
    <div class="flex items-center justify-between mb-3">
      <h2 class="text-3xl font-bold flex items-center gap-2">
        <span class="i-lucide-clock"></span> Time Table
      </h2>
      <div class="relative">
        <select v-model="selectedWeek" class="appearance-none border rounded-lg px-4 py-2 pr-9 font-semibold">
          <option v-for="w in weeks" :key="w" :value="w">{{ w }}</option>
        </select>
        <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">▾</span>
      </div>
    </div>

    <!-- Timetable -->
    <TimeTable :days="days" :times="timesMorning" :slot="slot" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import TimeTable from '@/components/students/TimeTable.vue'
import AttendanceStatus from '@/components/students/AttendanceStatus.vue'

// Attendance stats
const stats = ref({
  present: 50,
  onTime: 20,
  late: 20,
  absence: 10
})

// Timetable data
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const timesMorning = ['7:00-8:00','8:00-9:00','9:00-10:00','10:00-11:00']

type Slot = { subject: string; teacher?: string; room?: string }
type WeekSchedule = Record<string, Record<string, Slot | undefined>>
type Schedule = Record<string, WeekSchedule>

// Helper to create a week schedule
function makeWeek(subject: string, room: string, teacher: string): WeekSchedule {
  const wk: WeekSchedule = {}
  for (const d of days) {
    wk[d] = {}
    for (const t of timesMorning) wk[d][t] = { subject, room, teacher }
  }
  return wk
}

// Full schedule data
const schedule = ref<Schedule>({
  'Week 1': makeWeek('Maths', 'A201', 'Teacher'),
  'Week 2': makeWeek('Physics', 'B105', 'Mr. Lee'),
  'Week 3': makeWeek('History', 'A115', 'Mr. Hok'),
})

// Weeks selector
const weeks = Object.keys(schedule.value)
const selectedWeek = ref(weeks[0])

// Current week's data
const weekData = computed<WeekSchedule>(() => schedule.value[selectedWeek.value] || {})

// Get slot by day and time
const slot = (day: string, time: string) => weekData.value?.[day]?.[time]
</script>

<style scoped>
/* Optional: if you want to override table border colors */
table, th, td {
  border: 1px solid #cfcfcf;
}
</style>
