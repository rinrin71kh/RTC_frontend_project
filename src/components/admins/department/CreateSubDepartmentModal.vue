<template>
  <transition name="fade">
    <div
      v-if="modelValue"
      class="fixed inset-0 z-[10001] flex items-center justify-center"
      @keydown.esc.stop.prevent="onClose"
    >
      <!-- Backdrop (only closes this modal, not parent) -->
      <div class="absolute inset-0 bg-black/50" @click.stop="onClose" />

      <!-- Panel -->
      <div
        class="relative bg-white w-full max-w-3xl rounded-2xl shadow-xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        @click.stop
      >
        <!-- Header -->
        <div class="px-6 py-4 border-b flex items-center justify-between">
          <h3 class="text-xl font-semibold">{{ modeTitle }}</h3>
          <span v-if="saving" class="text-sm text-gray-500">Saving…</span>
        </div>

        <!-- Body -->
        <div class="px-6 py-5 space-y-6 max-h-[75vh] overflow-y-auto">
          <!-- Top fields -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="text-xs text-gray-500">Code</label>
              <input
                v-if="isEditing"
                v-model.trim="form.code"
                @input="autoSuggested = false"
                class="h-11 w-full rounded-lg border px-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div v-else class="h-11 flex items-center text-sm font-medium">
                {{ form.code || '—' }}
              </div>
              <p v-if="isEditing && autoSuggested" class="text-xs text-gray-500 mt-1">
                Suggested automatically — you can change it.
              </p>
            </div>

            <div>
              <label class="text-xs text-gray-500">
                Name <span v-if="isEditing" class="text-red-500">*</span>
              </label>
              <input
                v-if="isEditing"
                v-model.trim="form.name"
                :class="[
                  'h-11 w-full rounded-lg border px-3 outline-none focus:ring-2 focus:ring-blue-500',
                  errors.name && 'border-red-400'
                ]"
              />
              <div v-else class="h-11 flex items-center text-sm font-medium">
                {{ form.name || '—' }}
              </div>
              <p v-if="isEditing" class="text-xs mt-1 h-4" :class="errors.name ? 'text-red-600' : 'opacity-0'">
                {{ errors.name || 'placeholder' }}
              </p>
            </div>

            <div>
              <label class="text-xs text-gray-500">Status</label>
              <label v-if="isEditing" class="h-11 inline-flex items-center gap-2 text-sm">
                <input type="checkbox" v-model="form.active" class="rounded border-gray-300" /> Active
              </label>
              <div v-else class="h-11 flex items-center">
                <span
                  :class="(form.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700') +
                           ' inline-flex px-2 py-1 text-xs font-semibold rounded-full'">
                  {{ form.active ? 'Active' : 'Inactive' }}
                </span>
              </div>
            </div>

            <div></div>

            <div class="md:col-span-2">
              <label class="text-xs text-gray-500">Description</label>
              <textarea
                v-if="isEditing"
                v-model="form.description"
                rows="4"
                class="w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div v-else class="text-sm text-gray-800 min-h-[44px] flex items-center">
                {{ form.description || '—' }}
              </div>
            </div>
          </div>

          <!-- Subjects -->
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="font-semibold">Subjects</h4>

              <div v-if="isEditing" class="flex gap-2">
                <input
                  v-model="subjectSearch"
                  placeholder="Search subjects…"
                  class="h-10 w-56 rounded-lg border px-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button class="px-3 py-2 rounded-lg border hover:bg-gray-50" @click="loadSubjects" title="Refresh">⟳</button>
              </div>
            </div>

            <!-- Editable subjects (dual list) -->
            <div v-if="isEditing" class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Available -->
              <div class="border rounded-xl overflow-hidden">
                <div class="px-3 py-2 bg-gray-100 text-sm font-medium">Available</div>
                <div class="max-h-64 overflow-y-auto divide-y">
                  <button
                    v-for="s in filteredSubjects"
                    :key="s.id"
                    class="w-full text-left px-3 py-3 hover:bg-gray-50 flex items-start justify-between"
                    @click="addSubject(s)"
                  >
                    <div>
                      <div class="text-sm font-semibold">{{ pname(s) }}</div>
                      <div class="text-xs text-gray-500 mt-0.5">
                        <span class="mr-2 text-gray-400">{{ pcode(s) }}</span>
                        {{ pdesc(s) }}
                      </div>
                    </div>
                    <span class="text-xs text-gray-500 ml-3 shrink-0">+ Add</span>
                  </button>
                  <div v-if="!filteredSubjects.length" class="px-3 py-6 text-sm text-gray-500 text-center">
                    No subjects
                  </div>
                </div>
              </div>

              <!-- Selected -->
              <div class="border rounded-xl overflow-hidden">
                <div class="px-3 py-2 bg-gray-100 text-sm font-medium">Selected</div>
                <div class="max-h-64 overflow-y-auto divide-y">
                  <div v-for="s in selectedSubjects" :key="s.id" class="px-3 py-3 flex items-start justify-between">
                    <div>
                      <div class="text-sm font-semibold">{{ pname(s) }}</div>
                      <div class="text-xs text-gray-500 mt-0.5">
                        <span class="mr-2 text-gray-400">{{ pcode(s) }}</span>
                        {{ pdesc(s) }}
                      </div>
                    </div>
                    <button class="text-red-600 hover:underline ml-3 shrink-0" @click="removeSubject(s.id)">Remove</button>
                  </div>
                  <div v-if="!selectedSubjects.length" class="px-3 py-6 text-sm text-gray-500 text-center">
                    No subjects selected
                  </div>
                </div>
              </div>
            </div>

            <!-- Read-only subjects list -->
            <div v-else class="divide-y rounded-xl border">
              <div v-if="!selectedSubjects.length" class="px-4 py-6 text-sm text-gray-500 text-center">No subjects</div>
              <div v-for="s in selectedSubjects" :key="s.id" class="px-4 py-3">
                <div class="text-sm font-semibold">{{ pname(s) }}</div>
                <div class="text-xs text-gray-500 mt-0.5">
                  <span class="mr-2 text-gray-400">{{ pcode(s) }}</span>
                  {{ pdesc(s) }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t bg-gray-50 flex items-center justify-end gap-2">
          <button v-if="!isEditing" class="px-4 py-2.5 rounded-lg border text-gray-700 hover:bg-gray-100" @click="onClose">
            Close
          </button>
          <template v-else>
            <button class="px-4 py-2.5 rounded-lg border text-gray-700 hover:bg-gray-100" :disabled="saving" @click="onClose">
              Cancel
            </button>
            <button
              class="px-4 py-2.5 rounded-lg bg-[#235AA6] text-white hover:bg-[#1f4c93] disabled:opacity-60"
              :disabled="saving"
              @click="onSave"
            >
              {{ saving ? 'Saving…' : (mode === 'create' ? 'Create' : 'Save changes') }}
            </button>
          </template>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import SubDepartmentCRUD from '@/stores/apis/SubDepartmentCRUD'
import SubjectCRUD from '@/stores/apis/SubjectCRUD'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  mode: { type: String, default: 'create' }, // 'create' | 'view' | 'edit'
  department: { type: Object, default: null }, // receive whole department from parent
  subDepartment: { type: Object, default: null },
  existingCodes: { type: Array, default: () => [] }, // NEW: for unique code suggestion
})
const emit = defineEmits(['update:modelValue','saved'])

const saving = ref(false)
const errors = reactive({ name: '' })

const form = reactive({
  id: null,
  code: '',
  name: '',
  description: '',
  active: true,
  subjectIds: [],
})

/* subjects */
const allSubjects = ref([])
const selectedSubjects = ref([])
const subjectSearch = ref('')

/* auto-suggest flag */
const autoSuggested = ref(false)

/* mode helpers */
const isEditing = computed(() => props.mode === 'create' || props.mode === 'edit')
const modeTitle = computed(() =>
  props.mode === 'create' ? 'Create Sub-Department'
  : props.mode === 'edit' ? 'Edit Sub-Department'
  : 'Sub-Department Details'
)
const departmentId = computed(() => props.department?.id ?? null)

/* ---- subject display helpers (robust to field aliases) ---- */
const pname = (s) =>
  s.subject_name?.trim() ||
  s.name?.trim() ||
  s.title?.trim() ||
  s.subject?.trim() ||
  s.subjectName?.trim() ||
  `Subject #${s.id}`

const pcode = (s) =>
  s.subject_code || s.code || s.course_code || s.subjectCode || ''

const pdesc = (s) =>
  s.description || s.summary || s.short_description || s.details || ''

const subjectKey = (s) => String(s.id)

/* filtering */
const filteredSubjects = computed(() => {
  const q = subjectSearch.value.toLowerCase().trim()
  const picked = new Set(selectedSubjects.value.map(s => subjectKey(s)))
  return allSubjects.value
    .filter(s => !picked.has(subjectKey(s)))
    .filter(s => !q || (pname(s) + ' ' + pcode(s) + ' ' + pdesc(s)).toLowerCase().includes(q))
})

function addSubject(s){
  if (!selectedSubjects.value.find(x => subjectKey(x) === subjectKey(s))) {
    selectedSubjects.value.push(s)
  }
}
function removeSubject(id){
  selectedSubjects.value = selectedSubjects.value.filter(s => subjectKey(s) !== String(id))
}

/* fetch all subjects (all pages) */
async function loadSubjects(){
  const res = await SubjectCRUD.getAllSubjectsAllPages().catch(()=>null)
  allSubjects.value = (res?.success && Array.isArray(res.data)) ? res.data : []
}

/* --------- Code suggestion helpers ---------- */
function slug(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function nextCode(base, takenSet) {
  const pad = (n) => String(n).padStart(2, '0')
  let n = 1
  while (takenSet.has(`${base}-${pad(n)}`)) n++
  return `${base}-${pad(n)}`
}

function suggestFromDepartment(dept, existing) {
  const code = dept?.code?.trim()
  const name = dept?.name?.trim()
  const base =
    code ? slug(code)
         : name ? slug(name.split(/\s+/).map(w => w[0]).join(''))
                : 'SUB'
  const taken = new Set((existing || []).map(String))
  return nextCode(base, taken)
}
/* ------------------------------------------- */

/* hydrate (resolves missing subjects by ID so labels are correct) */
async function hydrate(){
  const d = props.subDepartment || {}
  form.id = d.id ?? null
  form.code = d.code ?? ''
  form.name = d.name ?? ''
  form.description = d.description ?? ''
  form.active = d.active ?? true
  form.subjectIds = Array.isArray(d.subjectIds) ? [...d.subjectIds] : []

  // On create, if no code yet, suggest one using department + existingCodes
  if (props.mode === 'create' && !form.code) {
    form.code = suggestFromDepartment(props.department, props.existingCodes)
    autoSuggested.value = true
  } else {
    autoSuggested.value = false
  }

  // build selected list from ids (fetch any that are missing)
  const map = new Map(allSubjects.value.map(s => [String(s.id), s]))
  const missing = []
  for (const id of form.subjectIds) {
    if (!map.has(String(id))) missing.push(String(id))
  }
  if (missing.length) {
    const fetched = await Promise.all(
      missing.map(async (id) => {
        const r = await SubjectCRUD.getSubjectById(id).catch(() => null)
        return r?.success ? r.data : null
      })
    )
    for (const item of fetched.filter(Boolean)) {
      map.set(String(item.id), item)
      allSubjects.value.push(item)
    }
  }
  selectedSubjects.value = form.subjectIds.map(id => map.get(String(id))).filter(Boolean)

  // If API inlines subjects in view mode
  if (!selectedSubjects.value.length && Array.isArray(d.subjects)) {
    selectedSubjects.value = d.subjects
  }
}

/* close/save */
function onClose(){ emit('update:modelValue', false) }
async function onSave(){
  errors.name = form.name ? '' : 'Name is required'
  if (errors.name) return

  const payload = {
    code: form.code || '',
    name: form.name,
    description: form.description || '',
    departmentId: departmentId.value,
    active: !!form.active,
    subjectIds: selectedSubjects.value.map(s => s.id),
  }

  saving.value = true
  try {
    const res = props.mode === 'create'
      ? await SubDepartmentCRUD.create(payload)
      : await SubDepartmentCRUD.update(form.id, payload)
    if (!res?.success) throw new Error(res?.message || 'Request failed')

    emit('saved')        // tell parent to refresh its table
    onClose()            // close ONLY this child modal
  } catch (e) {
    alert(e?.message || 'Operation failed')
  } finally { saving.value = false }
}

/* watch open */
watch(() => props.modelValue, async (open) => {
  if (open){
    await loadSubjects()
    await hydrate()
  }
})
watch(() => props.subDepartment?.id, async () => {
  if (props.modelValue) await hydrate()
})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
