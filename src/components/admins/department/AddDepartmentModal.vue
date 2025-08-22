<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/50" @click="onClose" />

      <!-- Dialog -->
      <div class="relative bg-white w-full max-w-3xl rounded-2xl shadow-xl overflow-hidden" role="dialog" aria-modal="true">
        <!-- Header -->
        <div class="px-6 py-4 border-b flex items-center justify-between">
          <h3 class="text-xl font-semibold text-gray-900">Add Department</h3>
          <button class="p-2 rounded-full hover:bg-gray-100" @click="onClose" :disabled="saving" aria-label="Close">✕</button>
        </div>

        <!-- Body -->
        <div class="px-6 py-5 space-y-6 max-h-[70vh] overflow-y-auto">
          <!-- Department Information -->
          <div>
            <div class="flex items-center gap-2 mb-4">
              <span class="w-2 h-2 rounded-full bg-gray-900" />
              <h4 class="font-semibold text-gray-900">Department Information</h4>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Department Code</label>
                <input v-model="form.code" type="text" placeholder="Enter Department Code"
                       class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Department Name <span class="text-red-500">*</span>
                </label>
                <input v-model.trim="form.department_name" type="text" placeholder="Enter Department Name"
                       class="w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                       :class="errors.department_name && 'border-red-400'" />
                <p v-if="errors.department_name" class="text-xs text-red-600 mt-1">{{ errors.department_name }}</p>
              </div>

              <!-- Head of Department (dropdown) -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Head of Department</label>
                <select v-model.number="hodUserId"
                        class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option :value="null" disabled>Select Head of Department</option>
                  <option v-for="id in hodCandidates" :key="id" :value="id">Head of Department {{ id }}</option>
                </select>
                <p class="text-xs text-gray-500 mt-1">Will assign after department is created.</p>
              </div>

              <!-- Program dropdown (dynamic) -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Select Program</label>
                <div class="flex gap-2">
                  <select v-model.number="programToAddId"
                          class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
                          :disabled="programLoading">
                    <option :value="null" disabled>
                      {{ programLoading ? 'Loading programs…' : 'Select Program' }}
                    </option>
                    <option v-for="p in programOptions" :key="p.id" :value="p.id">
                      {{ p.program_name }}{{ p.degree_level ? ` — ${p.degree_level}` : '' }}
                    </option>
                  </select>
                  <button type="button" class="px-3 rounded-lg border hover:bg-gray-50" :disabled="programLoading"
                          @click="fetchPrograms" title="Refresh programs">⟳</button>
                </div>
                <p v-if="programError" class="text-xs text-red-600 mt-1">Failed to load programs: {{ programError }}</p>
              </div>

              <div class="md:col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea v-model="form.description" rows="3" placeholder="Short description"
                          class="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>

            <button type="button"
                    class="mt-3 inline-flex items-center gap-2 text-sm rounded-md bg-[#235AA6] text-white px-3 py-2 hover:bg-[#1f4c93] disabled:opacity-60"
                    @click="addProgram" :disabled="!programToAddId || saving">
              <span class="text-base leading-none">＋</span>
              Add Program
            </button>

            <!-- chosen programs (UI only) -->
            <div v-if="form.programs.length" class="mt-3 flex flex-wrap gap-2">
              <span v-for="p in form.programs" :key="p.id"
                    class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-sm">
                {{ p.name }}
                <button class="hover:text-red-600" @click="removeProgram(p.id)" aria-label="Remove program">✕</button>
              </span>
            </div>
          </div>

          <!-- Section Information (UI only) -->
          <div>
            <div class="flex items-center gap-2 mb-3">
              <span class="w-2 h-2 rounded-full bg-gray-900" />
              <h4 class="font-semibold text-gray-900">Section Information</h4>
            </div>

            <div class="bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
              <table class="w-full">
                <thead class="bg-gray-100">
                  <tr>
                    <th class="px-4 py-2 text-left text-sm text-gray-600">Code</th>
                    <th class="px-4 py-2 text-left text-sm text-gray-600">Name</th>
                    <th class="px-4 py-2 text-left text-sm text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y">
                  <tr v-for="(s, i) in form.sections" :key="i">
                    <td class="px-4 py-2">
                      <input v-model="s.code" type="text" placeholder="e.g., GIC"
                             class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </td>
                    <td class="px-4 py-2">
                      <input v-model="s.name" type="text" placeholder="Section name"
                             class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </td>
                    <td class="px-4 py-2">
                      <div class="flex items-center gap-2">
                        <button class="p-1.5 rounded bg-red-100 text-red-700 hover:bg-red-200" title="Delete" @click="removeSection(i)">🗑️</button>
                        <button class="p-1.5 rounded bg-blue-100 text-blue-700 hover:bg-blue-200" title="Duplicate" @click="duplicateSection(i)">📄</button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="!form.sections.length">
                    <td colspan="3" class="px-4 py-6 text-center text-gray-500 text-sm">No sections added</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <button type="button" class="mt-3 inline-flex items-center gap-2 text-sm rounded-md bg-[#235AA6] text-white px-3 py-2 hover:bg-[#1f4c93]" @click="addSection">
              <span class="text-base leading-none">＋</span>
              Add Section
            </button>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t bg-gray-50 flex items-center justify-end gap-3">
          <button class="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100" @click="onClose" :disabled="saving">Cancel</button>
          <button class="px-4 py-2.5 rounded-lg bg-[#235AA6] text-white hover:bg-[#1f4c93] disabled:opacity-60" @click="save" :disabled="saving">
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount } from 'vue'

/* Props / Emits */
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  apiBase: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue', 'saved'])

/* State */
const saving = ref(false)
const errors = reactive({ department_name: '' })

/* -------- Programs: dynamic -------- */
const programOptions = ref([])   // API rows
const programLoading = ref(false)
const programError = ref('')
const programToAddId = ref(null) // bind to ID

async function fetchPrograms() {
  programLoading.value = true
  programError.value = ''
  try {
    const res = await fetch(`${props.apiBase}/managements/get_all_program`, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const j = await res.json()
    const list = Array.isArray(j?.programs) ? j.programs : []
    const map = new Map(list.map(p => [Number(p.id), p]))
    programOptions.value = Array.from(map.values())
  } catch (e) {
    programError.value = e?.message || 'Unknown error'
    programOptions.value = []
  } finally {
    programLoading.value = false
  }
}
watch(() => props.modelValue, (open) => { if (open) fetchPrograms() })

/* -------- HOD candidates (1,2,3) -------- */
const hodCandidates = [1, 2, 3]
const hodUserId = ref(null)

/* -------- Form (API sends only name + description) -------- */
const form = reactive({
  code: '',
  department_name: '',
  programs: [],        // [{id, name}] (UI only)
  description: '',
  sections: [],        // [{code, name}] (UI only)
})

function resetForm() {
  form.code = ''
  form.department_name = ''
  form.programs = []
  programToAddId.value = null
  form.description = ''
  form.sections = []
  errors.department_name = ''
  hodUserId.value = null
}
watch(() => props.modelValue, (open) => { if (!open) resetForm() })

function onClose() { if (!saving.value) emit('update:modelValue', false) }

/* ---- Programs UX (UI-only) ---- */
function addProgram() {
  if (programToAddId.value == null) return
  const selId = Number(programToAddId.value)
  const p = programOptions.value.find(x => Number(x.id) === selId)
  if (!p) return
  if (!form.programs.some(x => Number(x.id) === selId)) {
    form.programs.push({ id: selId, name: p.program_name })
  }
  programToAddId.value = null
}
function removeProgram(id) { form.programs = form.programs.filter(p => Number(p.id) !== Number(id)) }

/* ---- Sections UX (UI-only) ---- */
function addSection() { form.sections.push({ code: '', name: '' }) }
function duplicateSection(i) { const s = form.sections[i]; form.sections.splice(i+1, 0, { code: s.code, name: s.name }) }
function removeSection(i) { form.sections.splice(i, 1) }

/* Esc to close */
function onKey(e){ if (e.key === 'Escape') onClose() }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

/* ---- Helpers: robustly get new department id ---- */
function extractDeptIdFromCreate(json) {
  return json?.id ?? json?.department?.id ?? json?.data?.id ?? json?.new_department?.id ?? null
}
async function findDeptIdFallbackByName(name) {
  try {
    const res = await fetch(`${props.apiBase}/managements/get_all_department`, { headers: { Accept: 'application/json' } })
    if (!res.ok) return null
    const j = await res.json()
    const items = Array.isArray(j?.all_department) ? j.all_department : []
    const matches = items.filter(d => (d?.department_name || '').trim() === name.trim())
    if (!matches.length) return null
    // pick the one with the highest id to avoid duplicates
    return matches.reduce((max, d) => Number(d.id) > Number(max) ? Number(d.id) : Number(max), Number(matches[0].id))
  } catch { return null }
}

/* ---- Save ---- */
async function save() {
  errors.department_name = form.department_name ? '' : 'Department name is required'
  if (errors.department_name) return

  saving.value = true
  try {
    // 1) Create department
    const createRes = await fetch(`${props.apiBase}/managements/add_new_department`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ department_name: form.department_name, description: form.description ?? '' }),
    })
    if (!createRes.ok) {
      let msg = `HTTP ${createRes.status}`; try { const j = await createRes.json(); if (j?.message) msg = j.message } catch {}
      throw new Error(msg)
    }
    const created = await createRes.json()

    // 2) Get dept id (from response or fallback fetch)
    let newDeptId = extractDeptIdFromCreate(created)
    if (newDeptId == null) {
      newDeptId = await findDeptIdFallbackByName(form.department_name)
    }

    // 3) Assign head if selected
    if (hodUserId.value != null && newDeptId != null) {
      const assignRes = await fetch(`${props.apiBase}/managements/assign_head/${newDeptId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ user_id: hodUserId.value }),
      })
      if (!assignRes.ok) {
        let msg = `HTTP ${assignRes.status}`; try { const j = await assignRes.json(); if (j?.message) msg = j.message } catch {}
        alert(`Department created, but assigning head failed: ${msg}`)
      } else {
        // Optional: show success message from API
        const assigned = await assignRes.json()
        // Example expected: { message: "Department head assigned successfully.", department: {...} }
        if (assigned?.message) {
          // lightweight toast via alert for now; replace with your toast system if available
          // alert(assigned.message)
        }
      }
    }

    // 4) Close & refresh parent list (parent should reload and then show "Head of Department {id}")
    emit('saved')
    emit('update:modelValue', false)
  } catch (e) {
    alert(`Create failed: ${e?.message || 'Unknown error'}`)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
