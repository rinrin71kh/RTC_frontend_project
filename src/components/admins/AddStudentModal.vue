<template>
    <!-- Add Student Modal -->
    <transition name="fade">
        <div v-if="showAdd" class="fixed inset-0 z-50">
            <!-- backdrop -->
            <div class="absolute inset-0 bg-black/40" @click="closeAdd"></div>

            <!-- dialog -->
            <div class="absolute inset-0 flex items-center justify-center p-4">
                <div role="dialog" aria-modal="true" class="w-full max-w-3xl rounded-2xl bg-white shadow-xl">
                    <!-- header -->
                    <div class="flex items-center justify-between px-5 py-4 border-b">
                        <h3 class="text-lg font-semibold">Add Student</h3>
                        <button class="p-2 rounded-md hover:bg-gray-100" @click="closeAdd">
                            <X class="w-5 h-5" />
                        </button>
                    </div>

                    <!-- body -->
                    <div class="px-6 py-5">
                        <div class="flex flex-col items-center gap-4">
                            <!-- photo -->
                            <div class="flex flex-col items-center">
                                <label
                                    class="relative w-38 h-49 border-2 border-gray-300 rounded-sm overflow-hidden bg-gray-50 cursor-pointer hover:border-blue-400 hover:bg-gray-100 transition-colors">
                                    <input type="file" accept="image/*" class="hidden" @change="onPhotoChange" />
                                    <div v-if="!newStudent.photoUrl"
                                        class="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                                        <Plus class="w-8 mb-2" />
                                        <span class="text-xs text-center">Click to upload photo</span>
                                    </div>
                                    <img v-if="newStudent.photoUrl" :src="newStudent.photoUrl" alt="Preview"
                                        class="w-full h-full object-cover" />
                                    <div v-if="newStudent.photoUrl"
                                        class="absolute inset-0 bg-opacity-0 hover:bg-opacity-50 transition-all flex items-center justify-center">
                                        <span class="text-white opacity-0 hover:opacity-100 text-sm font-medium">
                                            Change Photo</span>
                                    </div>
                                </label>
                            </div>

                            <!-- two columns -->
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                                <!-- Personal -->
                                <div>
                                    <div class="flex items-center font-semibold mb-2">
                                        <Info class="w-4 text-gray-500 mr-1"/>
                                        <h1>Personal Information</h1>
                                    </div>
                                    <div class="space-y-3">
                                        <div>
                                            <label class="block text-sm text-gray-600 mb-1">Name Latin</label>
                                            <input v-model="newStudent.fullname" type="text"
                                                class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Enter Full name" />
                                        </div>
                                        <div>
                                            <label class="block text-sm text-gray-600 mb-1">Gender</label>
                                            <div class="relative">
                                                <select v-model="newStudent.gender"
                                                    class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none">
                                                    <option value="" disabled>Select Gender</option>
                                                    <option v-for="g in genderOptions" :key="g" :value="g">{{ g }}</option>
                                                </select>
                                                <ChevronDown class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                            </div>
                                        </div>
                                        <div>
                                            <label class="block text-sm text-gray-600 mb-1">Date of Birth</label>
                                            <input v-model="newStudent.dob" type="date"
                                                class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                        <div>
                                            <label class="block text-sm text-gray-600 mb-1">Phone Number</label>
                                            <input v-model="newStudent.phone" type="tel"
                                                class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Enter Phone Number" />
                                        </div>
                                    </div>
                                </div>

                                <!-- Academic -->
                                <div>
                                    <div class="flex items-center font-semibold mb-2">
                                        <Info class="w-4 text-gray-500 mr-1"/>
                                        <h1>Academic Information</h1>
                                    </div>
                                    <div class="space-y-3">
                                        <div>
                                            <label class="block text-sm text-gray-600 mb-1">Academic Year</label>
                                            <div class="relative">
                                                <select v-model="newStudent.academicYear"
                                                    class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none">
                                                    <option
                                                        v-for="y in filterDefs.find(f => f.key === 'academicYear')?.options?.filter(o => o !== 'All') || []"
                                                        :key="y" :value="y">
                                                        {{ y }}
                                                    </option>
                                                </select>
                                                <ChevronDown class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                            </div>
                                        </div>
                                        <div>
                                            <label class="block text-sm text-gray-600 mb-1">Promotion</label>
                                            <div class="relative">
                                                <select v-model="newStudent.promotion"
                                                    class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none">
                                                    <option value="" disabled>Select Promotion</option>
                                                    <option v-for="p in promotionOptions" :key="p" :value="p">{{ p }}
                                                    </option>
                                                </select>
                                                <ChevronDown class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                            </div>
                                        </div>
                                        <div>
                                            <label class="block text-sm text-gray-600 mb-1">Department</label>
                                            <div class="relative">
                                                <select v-model="newStudent.department"
                                                    class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none">
                                                    <option value="" disabled>Select Department</option>
                                                    <option v-for="d in departmentOptions" :key="d" :value="d">{{ d }}
                                                    </option>
                                                </select>
                                                <ChevronDown class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                            </div>
                                        </div>
                                        <div>
                                            <label class="block text-sm text-gray-600 mb-1">Section</label>
                                            <div class="relative">
                                                <select v-model="newStudent.section"
                                                    class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none">
                                                    <option value="" disabled>Select Section</option>
                                                    <option v-for="s in sectionOptions" :key="s" :value="s">{{ s }}</option>
                                                </select>
                                                <ChevronDown class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- footer -->
                    <div class="px-6 py-4 border-t flex justify-end gap-2">
                        <button class="px-4 py-2 rounded-lg border hover:bg-gray-50" @click="closeAdd">Cancel</button>
                        <button class="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                            @click="saveStudent">Save</button>
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
import { ChevronDown, Info, Plus, X } from 'lucide-vue-next'
import { onMounted, onBeforeUnmount, reactive } from 'vue'

// Props
const props = defineProps({
    showAdd: {
        type: Boolean,
        required: true
    },
    rows: {
        type: Array,
        required: true
    },
    filterDefs: {
        type: Array,
        required: true
    }
})

// Emits
const emit = defineEmits(['close'])

// Helper function to get current academic year
function getCurrentAcademicYear() {
    const ay = props.filterDefs?.find(f => f.key === 'academicYear')
    const years = (ay?.options || []).filter(o => o !== 'All')
    return years.length ? years[years.length - 1] : '2024-2025'
}

const newStudent = reactive({
    photoUrl: '',      // preview only
    file: null,        // original file
    fullname: '',
    gender: '',
    dob: '',
    phone: '',
    academicYear: getCurrentAcademicYear(),
    promotion: '',
    department: '',
    section: '',
})

const genderOptions = ['M', 'F']
const promotionOptions = ['Promoted', 'Repeat']
const departmentOptions = ['ITC', 'Business', 'Arts']
const sectionOptions = ['RTC', 'RTA', 'RTB']

const closeAdd = () => {
    emit('close')
    // Reset form
    Object.assign(newStudent, {
        photoUrl: '', file: null, fullname: '', gender: '', dob: '', phone: '',
        academicYear: getCurrentAcademicYear(), promotion: '', department: '', section: ''
    })
}

// simple "save" demo: push to rows and close
const saveStudent = () => {
    const id = String(100000 + props.rows.length + 1)
    props.rows.unshift({
        id,
        fullname: newStudent.fullname || '—',
        firstname: '', lastname: '',
        dob: newStudent.dob || '',
        gender: newStudent.gender || '',
        department: newStudent.department || '',
        section: newStudent.section || '',
        gradeCount: 0,
        grade: 'A',
        // you can store photo separately
    })
    closeAdd()
}

// image preview
const onPhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    newStudent.file = file
    const reader = new FileReader()
    reader.onload = () => (newStudent.photoUrl = reader.result)
    reader.readAsDataURL(file)
}

// close on ESC
const onEsc = (e) => { if (e.key === 'Escape') closeAdd() }
onMounted(() => window.addEventListener('keydown', onEsc))
onBeforeUnmount(() => window.removeEventListener('keydown', onEsc))
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>