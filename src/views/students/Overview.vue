<template>
  <div class="p-3">
    <!-- Attendance from backend -->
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

     <!-- Morning Timetable -->
    <h3 class="text-xl font-semibold mb-2">Morning</h3>
    <TimeTable :days="days" :times="timesMorning" :slot="slot" class="mb-6" />

    <!-- Afternoon Timetable -->
    <h3 class="text-xl font-semibold mb-2">Afternoon</h3>
    <TimeTable :days="days" :times="timesAfternoon" :slot="slot" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import TimeTable from '@/components/students/TimeTable.vue'
import AttendanceStatus from '@/components/students/AttendanceStatus.vue'
import { getAttendanceOverview, getTimetableOverview } from '@/stores/Student/Overview'

// ---------------- Attendance ---------------- //
const rawStats = ref({
  onTime: 0,
  late: 0,
  absence: 0
})

const stats = computed(() => ({
  present: rawStats.value.onTime + rawStats.value.late + rawStats.value.absence,
  onTime: rawStats.value.onTime,
  late: rawStats.value.late,
  absence: rawStats.value.absence
}))

onMounted(async () => {
  try {
    const data = await getAttendanceOverview()
    rawStats.value = data
    console.log('Attendance Stats:', stats.value)
  } catch (err) {
    console.error('Failed to fetch attendance stats:', err)
  }
})

// ---------------- Timetable ---------------- //
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const timesMorning = ['7:00-8:00','8:00-9:00','9:00-10:00','10:00-11:00']
const timesAfternoon = ['13:00-14:00','14:00-15:00','15:00-16:00','16:00-17:00']

type Slot = { subject: string; teacher?: string; room?: string }
type WeekSchedule = Record<string, Record<string, Slot | undefined>>
type Schedule = Record<string, WeekSchedule>

// ✅ New schedule with subjects per timeslot
const schedule = ref<Schedule>({
  'Week 1': {
    Monday: {
      '7:00-8:00': { subject: 'Maths', room: 'A201', teacher: 'Mr. Kim' },
      '8:00-9:00': { subject: 'English', room: 'D305', teacher: 'Ms. Anna' },
      '9:00-10:00': undefined, // no class
      '10:00-11:00': { subject: 'Physics', room: 'B105', teacher: 'Mr. Lee' },
      '13:00-14:00': { subject: 'Biology', room: 'Lab 1', teacher: 'Mr. Chan' },
      '14:00-15:00': undefined, // free period
      '15:00-16:00': { subject: 'History', room: 'A115', teacher: 'Mr. Hok' },
      '16:00-17:00': { subject: 'PE', room: 'Gym', teacher: 'Coach Dara' }
    },
    Tuesday: {
      '7:00-8:00': { subject: 'Chemistry', room: 'C210', teacher: 'Ms. Dara' },
      '8:00-9:00': { subject: 'Khmer', room: 'B205', teacher: 'Ms. Srey' },
      '9:00-10:00': { subject: 'Art', room: 'Studio 1', teacher: 'Mr. Phirun' },
      '10:00-11:00': undefined,
      '13:00-14:00': { subject: 'ICT', room: 'Lab 3', teacher: 'Mr. Sok' },
      '14:00-15:00': { subject: 'Music', room: 'Hall', teacher: 'Ms. Chenda' },
      '15:00-16:00': undefined,
      '16:00-17:00': { subject: 'Geography', room: 'C120', teacher: 'Ms. Lina' }
    },
    Wednesday: {
      '7:00-8:00': { subject: 'Chemistry', room: 'C210', teacher: 'Ms. Dara' },
      '8:00-9:00': { subject: 'Khmer', room: 'B205', teacher: 'Ms. Srey' },
      '9:00-10:00': { subject: 'Art', room: 'Studio 1', teacher: 'Mr. Phirun' },
      '10:00-11:00': undefined,
      '13:00-14:00': { subject: 'ICT', room: 'Lab 3', teacher: 'Mr. Sok' },
      '14:00-15:00': { subject: 'Music', room: 'Hall', teacher: 'Ms. Chenda' },
      '15:00-16:00': undefined,
      '16:00-17:00': { subject: 'Geography', room: 'C120', teacher: 'Ms. Lina' }
    },
    Thursday: {
      '7:00-8:00': { subject: 'Chemistry', room: 'C210', teacher: 'Ms. Dara' },
      '8:00-9:00': { subject: 'Khmer', room: 'B205', teacher: 'Ms. Srey' },
      '9:00-10:00': { subject: 'Art', room: 'Studio 1', teacher: 'Mr. Phirun' },
      '10:00-11:00': undefined,
      '13:00-14:00': { subject: 'ICT', room: 'Lab 3', teacher: 'Mr. Sok' },
      '14:00-15:00': { subject: 'Music', room: 'Hall', teacher: 'Ms. Chenda' },
      '15:00-16:00': undefined,
      '16:00-17:00': { subject: 'Geography', room: 'C120', teacher: 'Ms. Lina' }
    },
    Friday: {
      '7:00-8:00': { subject: 'Chemistry', room: 'C210', teacher: 'Ms. Dara' },
      '8:00-9:00': { subject: 'Khmer', room: 'B205', teacher: 'Ms. Srey' },
      '9:00-10:00': { subject: 'Art', room: 'Studio 1', teacher: 'Mr. Phirun' },
      '10:00-11:00': undefined,
      '13:00-14:00': { subject: 'ICT', room: 'Lab 3', teacher: 'Mr. Sok' },
      '14:00-15:00': { subject: 'Music', room: 'Hall', teacher: 'Ms. Chenda' },
      '15:00-16:00': undefined,
      '16:00-17:00': { subject: 'Geography', room: 'C120', teacher: 'Ms. Lina' }
    },
    Saturday: {
      '7:00-8:00': { subject: 'Chemistry', room: 'C210', teacher: 'Ms. Dara' },
      '8:00-9:00': { subject: 'Khmer', room: 'B205', teacher: 'Ms. Srey' },
      '9:00-10:00': { subject: 'Art', room: 'Studio 1', teacher: 'Mr. Phirun' },
      '10:00-11:00': undefined,
      '13:00-14:00': { subject: 'ICT', room: 'Lab 3', teacher: 'Mr. Sok' },
      '14:00-15:00': { subject: 'Music', room: 'Hall', teacher: 'Ms. Chenda' },
      '15:00-16:00': undefined,
      '16:00-17:00': { subject: 'Geography', room: 'C120', teacher: 'Ms. Lina' }
    },

  },

  'Week 2': {
    Monday: {
      '7:00-8:00': { subject: 'History', room: 'A115', teacher: 'Mr. Hok' },
      '8:00-9:00': { subject: 'English', room: 'D305', teacher: 'Ms. Anna' },
      '9:00-10:00': undefined,
      '10:00-11:00': { subject: 'Biology', room: 'Lab 2', teacher: 'Mr. Chan' },
      '13:00-14:00': { subject: 'Chemistry', room: 'C210', teacher: 'Ms. Dara' },
      '14:00-15:00': { subject: 'Physics', room: 'B105', teacher: 'Mr. Lee' },
      '15:00-16:00': undefined,
      '16:00-17:00': { subject: 'Maths', room: 'A201', teacher: 'Mr. Kim' }
    }
    // ... add rest of days
  }
})

const weeks = Object.keys(schedule.value)
const selectedWeek = ref(weeks[0])
const weekData = computed<WeekSchedule>(() => schedule.value[selectedWeek.value] || {})

// pass slot(day, time) into TimeTable
const slot = (day: string, time: string) => weekData.value?.[day]?.[time]
</script>
