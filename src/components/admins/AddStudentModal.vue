<template>
  <!-- Add Student Modal -->
  <transition name="fade">
    <div v-if="showAdd" class="fixed inset-0 z-50">
      <!-- backdrop -->
      <div class="absolute inset-0 bg-black/40" @click="closeAdd"></div>

      <!-- dialog -->
      <div class="absolute inset-0 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          class="w-full max-w-3xl rounded-2xl bg-white shadow-xl"
        >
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
                  class="relative w-38 h-49 border-2 border-gray-300 rounded-sm overflow-hidden bg-gray-50 cursor-pointer hover:border-blue-400 hover:bg-gray-100 transition-colors"
                >
                  <input
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="onPhotoChange"
                  />
                  <div
                    v-if="!newStudent.photo_url"
                    class="absolute inset-0 flex flex-col items-center justify-center text-gray-500"
                  >
                    <Plus class="w-8 mb-2" />
                    <span class="text-xs text-center"
                      >Click to upload photo</span
                    >
                  </div>
                  <img
                    v-if="newStudent.photo_url"
                    :src="newStudent.photo_url"
                    alt="Preview"
                    class="w-full h-full object-cover"
                  />
                  <div
                    v-if="newStudent.photo_url"
                    class="absolute inset-0 bg-opacity-0 hover:bg-opacity-50 transition-all flex items-center justify-center"
                  >
                    <span
                      class="text-white opacity-0 hover:opacity-100 text-sm font-medium"
                    >
                      Change Photo</span
                    >
                  </div>
                </label>
              </div>

              <!-- two columns -->
              <div class="flex flex-col gap-4 w-full">
                <!-- Personal Information -->
                <div>
                  <div class="flex items-center font-semibold mb-2">
                    <Info class="w-4 text-gray-500 mr-1" />
                    <h1>Personal Information</h1>
                  </div>
                  <div
                    class="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-2.5"
                  >
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Name Latin</label
                      >
                      <input
                        v-model="newStudent.latin_name"
                        type="text"
                        class="w-86 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter Name in Latin"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Name Khmer</label
                      >
                      <input
                        v-model="newStudent.khmer_name"
                        type="text"
                        class="w-86 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter Name in Khmer"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Gender</label
                      >
                      <div class="relative">
                        <select
                          v-model="newStudent.gender"
                          class="w-86 rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                        >
                          <option value="" disabled>Select Gender</option>
                          <option
                            v-for="g in genderOptions"
                            :key="g"
                            :value="g"
                          >
                            {{ g }}
                          </option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Date of Birth</label
                      >
                      <input
                        v-model="newStudent.date_of_birth"
                        type="date"
                        class="w-86 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Select date of birth"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Email</label
                      >
                      <input
                        v-model="newStudent.email"
                        type="email"
                        class="w-86 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter Email Address"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Phone Number</label
                      >
                      <input
                        v-model="newStudent.phone"
                        type="tel"
                        class="w-86 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter Phone Number"
                      />
                    </div>
                  </div>
                </div>

                <!-- Academic Information -->
                <div>
                  <div class="flex items-center font-semibold mb-2">
                    <Info class="w-4 text-gray-500 mr-1" />
                    <h1>Academic Information</h1>
                  </div>
                  <div
                    class="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-2.5"
                  >
                    <!-- Academic Year (Disabled but shows current) -->
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Academic Year</label
                      >
                      <input
                        v-model="newStudent.academic_year"
                        type="text"
                        disabled
                        class="w-86 rounded-lg border px-3 py-2 bg-gray-100 text-gray-700 cursor-not-allowed"
                        :placeholder="getCurrentAcademicYear()"
                      />
                    </div>

                    <!-- Program (renamed from Promotion) -->
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Program</label
                      >
                      <div class="relative">
                        <select
                          v-model="newStudent.program"
                          class="w-86 rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                        >
                          <option value="" disabled>Select Program</option>
                          <option
                            v-for="p in programOptions"
                            :key="p"
                            :value="p"
                          >
                            {{ p }}
                          </option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                    </div>

                    <!-- Department -->
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Department</label
                      >
                      <div class="relative">
                        <select
                          v-model="newStudent.department"
                          class="w-86 rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                        >
                          <option value="" disabled>Select Department</option>
                          <option
                            v-for="d in departmentOptions"
                            :key="d"
                            :value="d"
                          >
                            {{ d }}
                          </option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                    </div>

                    <!-- Section -->
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Section</label
                      >
                      <div class="relative">
                        <select
                          v-model="newStudent.section"
                          class="w-86 rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                        >
                          <option value="" disabled>Select Section</option>
                          <option
                            v-for="s in sectionOptions"
                            :key="s"
                            :value="s"
                          >
                            {{ s }}
                          </option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- footer -->
          <div class="px-6 py-4 border-t flex justify-end gap-2">
            <button
              class="px-4 py-2 rounded-lg bg-[#FF4040] text-white border"
              @click="closeAdd"
            >
              Cancel
            </button>
            <button
              class="px-4 py-2 rounded-lg bg-[#235AA6] text-white"
              @click="saveStudent"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ChevronDown, Info, Plus, X } from "lucide-vue-next";
import { onMounted, onBeforeUnmount, computed } from "vue";
import { useAddStudent } from "@/stores/Student/useAddStudent.js";
import { StudentCRUD } from "@/stores/apis/StudentCRUD.js";

// Props
const props = defineProps({
  showAdd: {
    type: Boolean,
    required: true,
  },
  rows: {
    type: Array,
    required: true,
  },
  filterDefs: {
    type: Array,
    required: true,
  },
});

// Emits
const emit = defineEmits(["close", "save"]);

// 🎯 USE THE REUSABLE COMPOSABLE
const { state: newStudent, setPhotoFile, submit, reset } = useAddStudent({
  createFn: StudentCRUD.createStudent,
  studentFullNameFromKhmer: true
});

// Helper function to get current academic year from props
function getCurrentAcademicYear() {
  const ay = props.filterDefs?.find((f) => f.key === "academic_year");
  const years = (ay?.options || []).filter((o) => o !== "All");
  return years.length ? years[years.length - 1] : "2024-2025";
}

// Set academic year from props when component loads
const academicYear = computed(() => getCurrentAcademicYear());

// Form options
const genderOptions = ["M", "F"];
const programOptions = [
  "Bachelor",
  "Associate", 
  "Master",
  "Diploma",
  "Certificate",
];
const departmentOptions = [
  "ITC",
  "Business",
  "Arts",
  "Engineering",
  "Health Sciences",
];
const sectionOptions = ["RTC", "RTA", "RTB", "RTC1", "RTC2"];

const closeAdd = () => {
  emit("close");
  reset(); // ✨ Use composable's reset function
  
  // 🔧 FORCE PROPER RESET OF FORM FIELDS
  // Ensure all form fields are properly cleared
  setTimeout(() => {
    newStudent.academic_year = getCurrentAcademicYear();
    newStudent.program = "";
    newStudent.department = "";
    newStudent.section = "";
    newStudent.gender = "";
    newStudent.latin_name = "";
    newStudent.khmer_name = "";
    newStudent.date_of_birth = "";
    newStudent.phone = "";
    newStudent.email = "";
    newStudent.photo_url = "";
    newStudent.file = null;
  }, 0);
};

// 🚀 COMPOSABLE-BASED SAVE FUNCTION
const saveStudent = async () => {
  // Set academic year before validation
  newStudent.academic_year = getCurrentAcademicYear();
  
  // 🐛 DEBUG: Log current state values
  console.log('=== FORM DEBUG INFO ===');
  console.log('newStudent object:', newStudent);
  console.log('newStudent.latin_name:', `"${newStudent.latin_name}"`);
  console.log('newStudent.khmer_name:', `"${newStudent.khmer_name}"`);
  console.log('newStudent.gender:', `"${newStudent.gender}"`);
  console.log('newStudent.date_of_birth:', `"${newStudent.date_of_birth}"`);
  console.log('newStudent.department:', `"${newStudent.department}"`);
  console.log('newStudent.section:', `"${newStudent.section}"`);
  console.log('newStudent.program:', `"${newStudent.program}"`);
  console.log('newStudent.academic_year:', `"${newStudent.academic_year}"`);
  
  // ✨ Use composable's submit function
  const result = await submit();
  
  if (result.ok) {
    console.log('Composable submit successful:', result.payload);
    // Add any additional fields that the UI doesn't collect but database needs
    const completeStudentData = {
      ...result.payload,
      // Additional database fields with defaults
      place_of_birth: "",
      bio: "",
      current_address: "",
      permanent_address: "",
      father_name: "",
      father_phone: "",
      mother_name: "",
      mother_phone: "",
      guardian: "",
      high_school: "",
      mcs_no: "",
      can_id: "",
      bac_grade: "",
      bac_from: "",
      bac_program: "",
      option: "",
      group: "",
      history: "",
      redoubles: [],
      scholarships: "",
    };
    
    emit("save", completeStudentData);
    closeAdd();
  } else {
    // ✨ Show validation errors from composable
    console.log('Composable validation errors:', result.errors);
    alert(result.errors.join('\n'));
  }
};

// 🖼️ SIMPLIFIED PHOTO HANDLING USING COMPOSABLE
const onPhotoChange = (e) => {
  const file = e.target.files?.[0];
  if (file) {
    setPhotoFile(file); // ✨ Use composable's method
  }
};

// ESC key handling
const onEsc = (e) => {
  if (e.key === "Escape") closeAdd();
};

onMounted(() => {
  window.addEventListener("keydown", onEsc);
  // Set initial academic year and ensure proper initialization
  newStudent.academic_year = getCurrentAcademicYear();
  
  // 🔧 ENSURE PROPER FORM INITIALIZATION
  // Force reactive updates for dropdown fields
  if (!newStudent.program) newStudent.program = "";
  if (!newStudent.department) newStudent.department = "";  
  if (!newStudent.section) newStudent.section = "";
  if (!newStudent.gender) newStudent.gender = "";
  
  // 🐛 DEBUG: Log initial state
  console.log('Modal mounted - Initial state:', {
    latin_name: newStudent.latin_name,
    khmer_name: newStudent.khmer_name,
    gender: newStudent.gender,
    date_of_birth: newStudent.date_of_birth,
    department: newStudent.department,
    section: newStudent.section,
    program: newStudent.program,
    academic_year: newStudent.academic_year
  });
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onEsc);
});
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
