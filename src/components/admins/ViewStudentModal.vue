<!-- ViewStudentModal.vue -->
<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 z-50">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/40" @click="close"></div>

      <!-- Dialog -->
      <div class="absolute inset-0 flex items-center justify-center p-4" @click.stop>
        <div role="dialog" aria-modal="true" class="w-full max-w-6xl rounded-2xl bg-white shadow-xl overflow-hidden">
          <!-- Header -->
          <div class="px-6 py-4 border-b bg-gray-50 flex items-center justify-between">
            <div class="flex items-end text-sm text-gray-600 gap-1">
              <span class="font-bold text-lg text-gray-900">STUDENT</span>
              <span class="text-sm">View student</span>
            </div>
            <button class="p-2 rounded-md hover:bg-gray-100" @click="close" aria-label="Close">
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Body -->
          <div class="p-6 space-y-5">
            <!-- Profile row -->
            <div class="rounded-2xl bg-gray-100 p-5">
              <div class="grid grid-cols-1 lg:grid-cols-[140px_1fr_1fr] gap-6 items-start">
                <!-- Photo + name -->
                <div class="flex lg:block items-center gap-4">
                  <div class="w-[120px] h-[140px] rounded-md overflow-hidden border bg-white">
                    <img :src="student.photo_url || placeholder" class="w-full h-full object-cover" alt="Photo" />
                  </div>
                </div>

                <!-- Personal Information -->
                <div class="bg-white rounded-xl p-4 shadow-sm">
                  <div class="flex items-center gap-2 text-sm font-semibold mb-3">
                    <User2 class="w-4 h-4" /> Personal Information
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">FULL NAME</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.full_name || '—' }}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">DATE OF BIRTH</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ fmtDate(student.date_of_birth) || '—' }}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">GENDER</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.gender || '—' }}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">ADDRESS</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.address || '—' }}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">EMAIL ADDRESS</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.email || '—' }}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">Phone Number</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.phone || '—' }}
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Academic Information -->
                <div class="bg-white rounded-xl p-4 shadow-sm">
                  <div class="flex items-center gap-2 text-sm font-semibold mb-3">
                    <GraduationCap class="w-4 h-4" /> Academic Information
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">ID</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.id_card || '—' }}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">DEGREE</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.degree || '—' }}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">Grade</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.grade || '—' }}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">DEPARTMENT</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.department || '—' }}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">Promotion</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.promotion || '—' }}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] tracking-wide text-gray-500 mb-1">Sub‑DEPARTMENT</div>
                      <div class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                        {{ student.sub_department || '—' }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Academic History -->
            <div class="rounded-2xl bg-gray-100 p-5">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2 text-sm font-semibold">
                  <Clock class="w-4 h-4" />
                  Academic History
                </div>

                <div
                  v-if="activeYear && yearData"
                  class="px-3 py-1.5 rounded-full bg-blue-600 text-white text-sm font-semibold"
                  title="Year GPA"
                >
                  Year GPA: {{ (yearData.gpaYear || 0).toFixed(2) }}
                </div>
              </div>

              <!-- Year tiles -->
              <div v-if="!activeYear" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                <button
                  v-for="y in years"
                  :key="y"
                  class="text-left rounded-xl bg-white shadow-sm px-4 py-3 border hover:shadow-md transition"
                  @click="openYear(y)"
                >
                  <div class="text-sm font-semibold">{{ y }}</div>
                  <div class="text-xs text-gray-500 mt-1">
                    Year GPA:
                    <span class="font-medium text-gray-700">
                      {{ (history[y]?.gpaYear || 0).toFixed(2) }}
                    </span>
                  </div>
                  <div v-if="student.id_card" class="text-[11px] text-gray-400 mt-1">
                    {{ student.id_card }}
                  </div>
                </button>
              </div>

              <!-- Year detail -->
              <div v-else>
                <div class="flex items-center justify-between mb-3">
                  <button
                    class="inline-flex items-center gap-1 text-sm text-blue-700 hover:underline"
                    @click="activeYear = ''"
                  >
                    <ChevronLeft class="w-4 h-4" /> Back to Years
                  </button>
                  <div class="text-base font-semibold">{{ activeYear }}</div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <!-- Semester 1 -->
                  <div class="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <div class="px-4 py-2 bg-gray-50 border-b">
                      <span class="inline-block rounded-md bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1">
                        Semester 1
                      </span>
                    </div>
                    <div class="overflow-x-auto">
                      <table class="min-w-full text-sm">
                        <thead>
                          <tr class="text-gray-500 text-xs uppercase bg-white">
                            <th class="px-4 py-2 text-left">Subject</th>
                            <th class="px-4 py-2 text-left">Credit</th>
                            <th class="px-4 py-2 text-left">Absence</th>
                            <th class="px-4 py-2 text-left">Score</th>
                          </tr>
                        </thead>
                        <tbody class="divide-y">
                          <tr v-for="(r, i) in (yearData.sem1 || [])" :key="'s1-'+i" class="hover:bg-gray-50">
                            <td class="px-4 py-2">{{ r.subject }}</td>
                            <td class="px-4 py-2">{{ r.credit }}</td>
                            <td class="px-4 py-2">{{ r.absence }}</td>
                            <td class="px-4 py-2">{{ r.score }}</td>
                          </tr>
                          <tr v-if="!(yearData.sem1 && yearData.sem1.length)">
                            <td class="px-4 py-6 text-center text-gray-500" colspan="4">No subjects</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <!-- Semester 2 -->
                  <div class="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <div class="px-4 py-2 bg-gray-50 border-b">
                      <span class="inline-block rounded-md bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1">
                        Semester 2
                      </span>
                    </div>
                    <div class="overflow-x-auto">
                      <table class="min-w-full text-sm">
                        <thead>
                          <tr class="text-gray-500 text-xs uppercase bg-white">
                            <th class="px-4 py-2 text-left">Subject</th>
                            <th class="px-4 py-2 text-left">Credit</th>
                            <th class="px-4 py-2 text-left">Absence</th>
                            <th class="px-4 py-2 text-left">Score</th>
                          </tr>
                        </thead>
                        <tbody class="divide-y">
                          <tr v-for="(r, i) in (yearData.sem2 || [])" :key="'s2-'+i" class="hover:bg-gray-50">
                            <td class="px-4 py-2">{{ r.subject }}</td>
                            <td class="px-4 py-2">{{ r.credit }}</td>
                            <td class="px-4 py-2">{{ r.absence }}</td>
                            <td class="px-4 py-2">{{ r.score }}</td>
                          </tr>
                          <tr v-if="!(yearData.sem2 && yearData.sem2.length)">
                            <td class="px-4 py-6 text-center text-gray-500" colspan="4">No subjects</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-6 py-4 border-t bg-gray-50 flex justify-end">
            <button class="px-4 py-2 rounded-lg border hover:bg-gray-100" @click="close">Close</button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { X, ChevronLeft, Clock, User2, GraduationCap } from 'lucide-vue-next'

/* Props / Emits */
const props = defineProps({
  modelValue: { type: Boolean, default: false }, // v-model
  student: { type: Object, default: () => ({}) }, // includes academic_history
})
const emit = defineEmits(['update:modelValue'])

const modelValue = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})
const student = computed(() => props.student || {})
const close = () => (modelValue.value = false)

/* Academic history */
const history = computed(() => (student.value.academic_history || {}))
const years = computed(() => Object.keys(history.value).sort((a, b) => a.localeCompare(b)))
const activeYear = ref('') // when empty, shows tiles
const yearData = computed(() => (activeYear.value ? history.value[activeYear.value] : null))
const openYear = (y) => (activeYear.value = y)

watch(() => student.value, () => { activeYear.value = '' })

/* Utilities */
const fmtDate = (d) => {
  if (!d) return ''
  try {
    const dt = typeof d === 'string' ? new Date(d) : d
    return dt.toLocaleDateString()
  } catch { return d }
}
const placeholder =
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop'
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active { transition: opacity .15s ease; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }
</style>
