<template>
  <div class="p-4">
    <!-- Header -->
    <div class="flex items-center justify-between mb-3">
      <h2 class="text-3xl font-bold flex items-center gap-2">
        <span class="i-lucide-clock"></span>
        Time Table
      </h2>

      <!-- Week selector -->
      <div class="relative">
        <select
          v-model="selectedWeek"
          class="appearance-none border rounded-lg px-4 py-2 pr-9 font-semibold"
        >
          <option v-for="w in weeks" :key="w" :value="w">{{ w }}</option>
        </select>
        <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">▾</span>
      </div>
    </div>

    <!-- Morning table (7:00–11:00) -->
    <table class="w-full table-fixed border-collapse mb-8">
      <thead>
        <tr class="bg-gray-200 text-gray-700">
          <th class="border border-gray-300 w-28 py-3 text-left px-3">Time</th>
          <th v-for="d in days" :key="d" class="border border-gray-300 py-3 font-semibold text-center">
            {{ d }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="t in timesMorning" :key="t" class="align-top">
          <td class="border border-gray-300 px-3 py-6 text-gray-700 font-medium w-28 text-center">
            {{ t }}
          </td>
          <td v-for="d in days" :key="d + t" class="border border-gray-300 px-3 py-4">
            <div v-if="slot(d, t)">
              <div class="text-center font-semibold">{{ slot(d, t)!.subject }}</div>
              <div class="mt-2 text-xs flex items-center text-gray-700">
                <span v-if="slot(d, t)!.teacher">Name: {{ slot(d, t)!.teacher }}</span>
                <span v-if="slot(d, t)!.room" class="text-red-500 ml-auto">{{ slot(d, t)!.room }}</span>
              </div>

            </div>
            <div v-else class="h-16"></div>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Afternoon table (13:00–17:00) -->
    <table class="w-full table-fixed border-collapse">
      <thead>
        <tr class="bg-gray-200 text-gray-700">
          <th class="border border-gray-300 w-28 py-3 text-left px-3">Time</th>
          <th v-for="d in days" :key="d" class="border border-gray-300 py-3 font-semibold text-center">
            {{ d }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="t in timesAfternoon" :key="t" class="align-top">
          <td class="border border-gray-300 px-3 py-6 text-gray-700 font-medium w-28 text-center">
            {{ t }}
          </td>
          <td v-for="d in days" :key="d + t" class="border border-gray-300 px-3 py-4">
            <div v-if="slot(d, t)">
              <div class="text-center font-semibold">{{ slot(d, t)!.subject }}</div>
               <div class="mt-2 text-xs flex items-center text-gray-700">
                <span v-if="slot(d, t)!.teacher">Name: {{ slot(d, t)!.teacher }}</span>
                <span v-if="slot(d, t)!.room" class="text-red-500 ml-auto">{{ slot(d, t)!.room }}</span>
              </div>
            </div>
            <div v-else class="h-16"></div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const timesMorning   = ['7:00','8:00','9:00','10:00','11:00']
const timesAfternoon = ['13:00','14:00','15:00','16:00','17:00']

type Slot = { subject: string; teacher?: string; room?: string }
type WeekSchedule = Record<string, Record<string, Slot | undefined>>
type Schedule = Record<string, WeekSchedule>

// helper to fill a whole week with static data
function makeWeek(subject: string, room: string, teacherAtMonday7?: string): WeekSchedule {
  const wk: WeekSchedule = {}
  for (const d of days) {
    wk[d] = {}
    for (const t of timesMorning)   wk[d][t] = { subject, room }
    for (const t of timesAfternoon) wk[d][t] = { subject, room }
  }
  if (teacherAtMonday7) {
    wk['Monday']['7:00'] = { subject, room, teacher: teacherAtMonday7 }
  }
  return wk
}

const schedule = ref<Schedule>({
  'Week 1': makeWeek('Maths', 'A201', 'Teacher'),
  'Week 2': makeWeek('Physics', 'B105', 'Mr. Lee'),
})

const weeks = Object.keys(schedule.value)
const selectedWeek = ref(weeks[0])

const weekData = computed<WeekSchedule>(() => schedule.value[selectedWeek.value] || {})

function slot(day: string, time: string): Slot | undefined {
  return weekData.value?.[day]?.[time]
}
</script>

<style scoped>
/* thin borders like your screenshot */
table, th, td { border: 1px solid #cfcfcf; }
</style>
