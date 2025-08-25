<template>
  <div class="p-3">
  <!-- show attendance -->
   <div class="flex flex-wrap justify-center text-center gap-8 mb-6">
  <!-- Total Present -->
  <div class="flex flex-col w-[250px] items-center justify-center gap-2.5 px-[50px] py-5 bg-white rounded-[10px] max-sm:w-40 border-t-[3px] border-blue-500 shadow-[0px_4px_4px_#00000040]">
    <div class="font-normal text-blue text-base">Total Present</div>
    <div class="font-bold text-blue-500 text-xl">{{ stats.present }}</div>
  </div>

  <!-- On Time -->
  <div class="flex flex-col w-[250px] items-center justify-center gap-2.5 px-[50px] py-5 bg-white rounded-[10px] max-sm:w-40 border-t-[3px] border-green-500 shadow-[0px_4px_4px_#00000040]">
    <div class="font-normal text-blue text-base">On Time</div>
    <div class="font-bold text-green-500 text-xl">{{ stats.onTime }}</div>
  </div>

  <!-- Late -->
  <div class="flex flex-col w-[250px] items-center justify-center gap-2.5 px-[50px] py-5 bg-white rounded-[10px] max-sm:w-40 border-t-[3px] border-yellow-500 shadow-[0px_4px_4px_#00000040]">
    <div class="font-normal text-blue text-base">Late</div>
    <div class="font-bold text-yellow-500 text-xl">{{ stats.late }}</div>
  </div>

  <!-- Absence -->
  <div class="flex flex-col w-[250px] items-center justify-center gap-2.5 px-[50px] py-5 bg-white rounded-[10px] max-sm:w-40 border-t-[3px] border-red-500 shadow-[0px_4px_4px_#00000040]">
    <div class="font-normal text-blue text-base">Absence</div>
    <div class="font-bold text-red-500 text-xl">{{ stats.absence }}</div>
  </div>
</div>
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
          class="appearance-none border rounded-lg px-4 py-2 pr-9 font-semibold">
          <option v-for="w in weeks" :key="w" :value="w">{{ w }}</option>
        </select>
        <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">▾</span>
      </div>
    </div>

    <!-- Morning table (7:00–11:00) -->
     <div class="rounded-[10px] overflow-x-hidden border border-gray-300">
    <table class="w-full table-fixed border-collapse">
      <thead>
        <tr class="bg-gray-200 text-gray-700">
          <th class="border border-gray-300 w-30 py-3 text-center px-3">Time</th>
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
                <span v-if="slot(d, t)!.teacher">{{ slot(d, t)!.teacher }}</span>
                <span v-if="slot(d, t)!.room" class="text-red-500 ml-auto">{{ slot(d, t)!.room }}</span>
              </div>
            </div>
            <div v-else class="h-16"></div>
          </td>
        </tr>
      </tbody>
    </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const stats = ref({
  present: 50,
  onTime: 20,
  late: 20,
  absence: 10
})



const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const timesMorning = ['7:00-8:00','8:00-9:00','9:00-10:00','10:00-11:00']

type Slot = { subject: string; teacher?: string; room?: string }
type WeekSchedule = Record<string, Record<string, Slot | undefined>>
type Schedule = Record<string, WeekSchedule>

function makeWeek(subject: string, room: string, teacher: string): WeekSchedule {
  const wk: WeekSchedule = {}
  for (const d of days) {
    wk[d] = {}
    for (const t of timesMorning) wk[d][t] = { subject, room, teacher}
  }
  return wk
}

const schedule = ref<Schedule>({
  'Week 1': makeWeek('Maths', 'A201', 'Teacher'),
  'Week 2': makeWeek('Physics', 'B105', 'Mr. Lee'),
  'Week 3': makeWeek('History', 'A115', 'Mr. Hok'),
})

const weeks = Object.keys(schedule.value)
const selectedWeek = ref(weeks[0])

const weekData = computed<WeekSchedule>(() => schedule.value[selectedWeek.value] || {})

function slot(day: string, time: string): Slot | undefined {
  return weekData.value?.[day]?.[time]
}
</script>

<style scoped>
table, th, td { border: 1px solid #cfcfcf; }
</style>

