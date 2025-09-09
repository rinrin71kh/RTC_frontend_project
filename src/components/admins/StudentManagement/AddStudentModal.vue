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
            <h3 class="text-lg font-semibold">{{$t('add_student')}}</h3>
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
                    v-if="!newStudent.profile_picture"
                    class="absolute inset-0 flex flex-col items-center justify-center text-gray-500"
                  >
                    <Plus class="w-8 mb-2" />
                    <span class="text-xs text-center">
                      {{$t('click_to_upload_photo')}}
                    </span>
                  </div>
                  <img
                    v-if="newStudent.profile_picture"
                    :src="newStudent.profile_picture"
                    alt="Preview"
                    class="w-full h-full object-cover"
                  />
                  <div
                    v-if="newStudent.profile_picture"
                    class="absolute inset-0 bg-opacity-0 hover:bg-opacity-50 transition-all flex items-center justify-center"
                  >
                    <span
                      class="text-white opacity-0 hover:opacity-100 text-sm font-medium"
                    >
                      {{$t('change_photo')}}
                    </span>
                  </div>
                </label>
              </div>

              <!-- two columns -->
              <div class="flex flex-col gap-4 w-full">
                <!-- Personal Information -->
                <div>
                  <div class="flex items-center font-semibold mb-2">
                    <Info class="w-4 text-gray-500 mr-1" />
                    <h1>{{$t('personal_information')}}</h1>
                  </div>
                  <div
                    class="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-2.5"
                  >
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        {{$t('name_latin')}}
                      </label>
                      <input
                        v-model="newStudent.latin_name"
                        type="text"
                        class="w-86 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        :class="{ 'border-red-500 focus:ring-red-500': errors.latin_name }"
                        :placeholder="$t('enter_name_latin')"
                      />
                      <p v-if="errors.latin_name" class="text-red-500 text-xs mt-1">{{ errors.latin_name }}</p>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        {{$t('name_khmer')}}
                      </label>
                      <input
                        v-model="newStudent.khmer_name"
                        type="text"
                        class="w-86 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        :class="{ 'border-red-500 focus:ring-red-500': errors.khmer_name }"
                        :placeholder="$t('enter_name_khmer')"
                      />
                      <p v-if="errors.khmer_name" class="text-red-500 text-xs mt-1">{{ errors.khmer_name }}</p>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        {{$t('gender')}}
                      </label>
                      <div class="relative">
                        <select
                          v-model="newStudent.gender"
                          class="w-86 rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          :class="{ 'border-red-500 focus:ring-red-500': errors.gender }"
                        >
                          <option value="" disabled>{{$t('select_gender')}}</option>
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
                      <p v-if="errors.gender" class="text-red-500 text-xs mt-1">{{ errors.gender }}</p>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        {{$t('date_of_birth')}}
                      </label>
                      <input
                        v-model="newStudent.date_of_birth"
                        type="date"
                        class="w-86 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        :class="{ 'border-red-500 focus:ring-red-500': errors.date_of_birth }"
                        :placeholder="$t('select_date_of_birth')"
                      />
                      <p v-if="errors.date_of_birth" class="text-red-500 text-xs mt-1">{{ errors.date_of_birth }}</p>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        {{$t('email')}}
                      </label>
                      <input
                        v-model="newStudent.email"
                        type="email"
                        class="w-86 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        :class="{ 'border-red-500 focus:ring-red-500': errors.email }"
                        :placeholder="$t('enter_email_address')"
                      />
                      <p v-if="errors.email" class="text-red-500 text-xs mt-1">{{ errors.email }}</p>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        {{$t('phone_number')}}
                      </label>
                      <input
                        v-model="newStudent.phone_number"
                        type="tel"
                        class="w-86 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        :class="{ 'border-red-500 focus:ring-red-500': errors.phone_number }"
                        :placeholder="$t('enter_phone_number')"
                      />
                      <p v-if="errors.phone_number" class="text-red-500 text-xs mt-1">{{ errors.phone_number }}</p>
                    </div>
                  </div>
                </div>

                <!-- Academic Information -->
                <div>
                  <div class="flex items-center font-semibold mb-2">
                    <Info class="w-4 text-gray-500 mr-1" />
                    <h1>{{$t('academic_information')}}</h1>
                  </div>
                  <div
                    class="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-2.5"
                  >
                    <!-- Academic Year (Disabled but shows current) -->
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        {{$t('academic_year')}}
                      </label>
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
                      <label class="block text-sm text-gray-600 mb-1">
                        {{$t('program')}}
                      </label>
                      <div class="relative">
                        <select
                          v-model="newStudent.program"
                          class="w-86 rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          :class="{ 'border-red-500 focus:ring-red-500': errors.program }"
                        >
                          <option value="" disabled>{{$t('select_program')}}</option>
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
                      <p v-if="errors.program" class="text-red-500 text-xs mt-1">{{ errors.program }}</p>
                    </div>

                    <!-- Department -->
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        {{$t('department')}}
                      </label>
                      <div class="relative">
                        <select
                          v-model="newStudent.department_id"
                          class="w-86 rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          :class="{ 'border-red-500 focus:ring-red-500': errors.department_id }"
                        >
                          <option value="" disabled>{{$t('select_department')}}</option>
                          <option
                            v-for="d in departmentOptions"
                            :key="d.id"
                            :value="d.id"
                          >
                            {{ d.name }}
                          </option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                      <p v-if="errors.department_id" class="text-red-500 text-xs mt-1">{{ errors.department_id }}</p>
                    </div>

                    <!-- Section -->
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        {{$t('section')}}
                      </label>
                      <div class="relative">
                        <select
                          v-model="newStudent.section"
                          class="w-86 rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          :class="{ 'border-red-500 focus:ring-red-500': errors.section }"
                        >
                          <option value="" disabled>{{$t('select_section')}}</option>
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
                      <p v-if="errors.section" class="text-red-500 text-xs mt-1">{{ errors.section }}</p>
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
              {{$t('cancel')}}
            </button>
            <button
              class="px-4 py-2 rounded-lg bg-[#235AA6] text-white"
              @click="saveStudent"
            >
              {{$t('save')}}
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ChevronDown, Info, Plus, X } from "lucide-vue-next";
import { onMounted, onBeforeUnmount, computed, ref } from "vue";
import { useAddStudent } from "@/stores/Student/useAddStudent.js";
import { StudentCRUD } from "@/stores/apis/StudentCRUD.js";
import { useDepartment } from "@/stores/global/useDepartment.js";
import { useProgram } from "@/stores/global/useProgram.js";
import { useSection } from "@/stores/global/useSection.js";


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
});

// Emits
const emit = defineEmits(["close", "save"]);

// 🎯 USE THE REUSABLE COMPOSABLE
const { state: newStudent, setPhotoFile, submit, reset } = useAddStudent({
  createFn: StudentCRUD.createStudent,
  studentFullNameFromKhmer: true
});

const form = ref({
  latin_name: "",
  khmer_name: "",
  phone_number: "",
  email: "",
  gender: "",
  date_of_birth: "",
  department_id: "",
  sub_department_id: "",
  program_id: "",
})

const errors = ref({})

// Add validation function
function validateForm() {
  errors.value = {}

  // Create a validation object based on current newStudent values
  const formData = {
    latin_name: newStudent.latin_name,
    khmer_name: newStudent.khmer_name,
    phone_number: newStudent.phone_number,
    email: newStudent.email,
    gender: newStudent.gender,
    date_of_birth: newStudent.date_of_birth,
    department_id: newStudent.department_id,
    program: newStudent.program,
    section: newStudent.section,
  }

  // Require all fields
  for (const [key, value] of Object.entries(formData)) {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      errors.value[key] = "This field is required"
    }
  }

  // Phone number validation: must start with 0 and be up to 11 digits total
  if (formData.phone_number) {
    if (!/^0[0-9]{0,10}$/.test(formData.phone_number)) {
      errors.value.phone_number = "Phone number must start with 0 and contain up to 11 digits"
    } else if (formData.phone_number.length < 9) {
      errors.value.phone_number = "Phone number must be at least 9 digits"
    }
  }

  // Khmer name must be in Khmer Unicode range
  if (formData.khmer_name && !/^[\u1780-\u17FF\s]+$/.test(formData.khmer_name)) {
    errors.value.khmer_name = "Khmer name must contain Khmer characters only"
  }

  // Email validation
  if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.value.email = "Please enter a valid email address"
  }

  // Latin name should not contain Khmer characters
  if (formData.latin_name && /[\u1780-\u17FF]/.test(formData.latin_name)) {
    errors.value.latin_name = "Latin name should not contain Khmer characters"
  }

  // Date of birth validation (must be in the past and reasonable age)
  if (formData.date_of_birth) {
    const birthDate = new Date(formData.date_of_birth)
    const today = new Date()
    const age = (today - birthDate) / (1000 * 60 * 60 * 24 * 365.25)
    
    if (birthDate > today) {
      errors.value.date_of_birth = "Date of birth cannot be in the future"
    } else if (age < 16 || age > 100) {
      errors.value.date_of_birth = "Please enter a valid age (16-100 years)"
    }
  }

  return Object.keys(errors.value).length === 0
}

// 🎯 USE THE NEW API COMPOSABLES
const { 
  departments, 
  loading: departmentsLoading, 
  departmentNames, 
  getDepartmentId,
  getAllDepartments 
} = useDepartment();

const { 
  programs, 
  loading: programsLoading, 
  programNames, 
  getProgramId,
  getAllPrograms 
} = useProgram();

const { 
  sections, 
  loading: sectionsLoading, 
  sectionNames, 
  getSectionId,
  getAllSections 
} = useSection();

// Helper function to get current academic year
function getCurrentAcademicYear() {
  const currentYear = new Date().getFullYear();
  return `${currentYear}-${currentYear + 1}`;
}

// Set academic year from props when component loads
const academicYear = computed(() => getCurrentAcademicYear());

// Form options using composables
const genderOptions = ["Male", "Female"];

const programOptions = computed(() => {
  if (programsLoading.value) return ["Loading..."];
  return programNames.value;
});

const departmentOptions = computed(() => {
  if (departmentsLoading.value) return [];
  return departments.value.map(dept => ({
    id: dept.id,
    name: dept.department_name
  }));
});

const sectionOptions = computed(() => {
  if (sectionsLoading.value) return ["Loading..."];
  return sectionNames.value;
});

const closeAdd = () => {
  emit("close");
  reset(); // ✨ Use composable's reset function
  
  // Clear validation errors
  errors.value = {};
  
  // 🔧 FORCE PROPER RESET OF FORM FIELDS
  // Ensure all form fields are properly cleared
  setTimeout(() => {
    newStudent.academic_year = getCurrentAcademicYear();
    newStudent.program = "";
    newStudent.department_id = ""; // Changed from department to department_id
    newStudent.section = "";
    newStudent.gender = "";
    newStudent.latin_name = "";
    newStudent.khmer_name = "";
    newStudent.date_of_birth = "";
    newStudent.phone_number = "";
    newStudent.email = "";
    newStudent.profile_picture = "";
    newStudent.file = null;
    
    // 📸 Reset any file input elements
    const fileInputs = document.querySelectorAll('input[type="file"]');
    fileInputs.forEach(input => {
      input.value = '';
    });
  }, 0);
};

// 🚀 ENHANCED SAVE FUNCTION WITH VALIDATION
const saveStudent = async () => {
  // Always set academic year
  newStudent.academic_year = getCurrentAcademicYear();

  // Run validation first
  if (!validateForm()) {
    console.log('❌ Validation failed:', errors.value);
    
    // Show validation errors in a more user-friendly way
    const errorMessages = Object.entries(errors.value)
      .map(([field, message]) => `${field.replace('_', ' ')}: ${message}`)
      .join('\n');
    
    alert(`Please fix the following validation errors:\n\n${errorMessages}`);
    return;
  }

  // Debug: Check if photo is properly set
  console.log('📸 Photo debug before save:', {
    profile_picture: newStudent.profile_picture,
    file: newStudent.file,
    hasFile: !!newStudent.file,
    fileSize: newStudent.file?.size,
    fileType: newStudent.file?.type
  });

  // Since we're now using direct ID binding, we don't need to map names to IDs for department
  // But we still need to map for section and program if they're using names
  console.log('🔍 Before ID mapping:', {
    section: newStudent.section,
    program: newStudent.program,
    department_id: newStudent.department_id
  });
  
  const sectionId = getSectionId(newStudent.section);
  const programId = getProgramId(newStudent.program);
  
  console.log('🔍 After ID mapping:', {
    sectionId,
    programId
  });

  // Set section and program IDs if they were mapped from names
  if (sectionId !== undefined && sectionId !== null) {
    newStudent.sub_department_id = Number(sectionId);
  }
  if (programId !== undefined && programId !== null) {
    newStudent.program_id = Number(programId);
  }

  // Ensure department_id is a number if it exists
  if (newStudent.department_id !== undefined && newStudent.department_id !== null && newStudent.department_id !== "") {
    newStudent.department_id = Number(newStudent.department_id);
  }

  // Extra safety: ensure phone_number exists
  if (!newStudent.phone_number && newStudent.phone) {
    newStudent.phone_number = newStudent.phone;
  }

  // Use date of birth as-is (backend will handle validation)
  if (newStudent.date_of_birth) {
    // Let backend handle date validation and formatting
    newStudent.date_of_birth = newStudent.date_of_birth;
  }

  // 🔎 Log the exact values going out
  console.log('📤 SUBMITTING STUDENT DATA:', {
    latin_name: newStudent.latin_name,
    khmer_name: newStudent.khmer_name,
    gender: newStudent.gender,
    date_of_birth: newStudent.date_of_birth,
    email: newStudent.email,
    phone_number: newStudent.phone_number,
    department_id: newStudent.department_id,
    sub_department_id: newStudent.sub_department_id,
    program_id: newStudent.program_id,
    academic_year: newStudent.academic_year,
    profile_picture: newStudent.profile_picture,
    file: newStudent.file,
  });

  const result = await submit();
  
  console.log('📥 SUBMISSION RESULT:', result);
  
  if (result.ok) {
    emit("save", result.data);
    closeAdd();
  } else {
    // Show real validation messages with better error parsing
    const msgs = result.errors.map(e => {
      if (typeof e === 'string') return e;
      if (e?.message) return e.message;
      if (typeof e === 'object') {
        // Handle backend validation errors
        if (e.errors) {
          return Object.entries(e.errors).map(([field, messages]) => 
            `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`
          ).join('\n');
        }
        return JSON.stringify(e);
      }
      return String(e);
    });
    console.log('❌ Detailed validation errors:', msgs);
    console.log('❌ Raw result.errors:', result.errors);
    alert(msgs.join('\n'));
  }
};


// 🖼️ IMPROVED PHOTO HANDLING WITH ERROR CHECKING
const onPhotoChange = (e) => {
  const f = e.target.files?.[0];
  e.target.value = '';
  if (!f) return;
  
  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(f.type)) {
    alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
    return;
  }
  
  // Validate file size (max 2MB)
  if (f.size > 2 * 1024 * 1024) {
    alert('Image size should be less than 2MB');
    return;
  }

  // Use the composable's setPhotoFile method
  setPhotoFile(f);
  
  console.log('📸 Photo selected:', {
    name: f.name,
    size: f.size,
    type: f.type,
    file: newStudent.file,
    profile_picture: newStudent.profile_picture
  });
};


// ESC key handling
const onEsc = (e) => {
  if (e.key === "Escape") closeAdd();
};

onMounted(async () => {
  window.addEventListener("keydown", onEsc);
  
  // Fetch API data using composables
  await Promise.all([
    getAllDepartments(),
    getAllPrograms(),
    getAllSections()
  ]);
  
  // Set initial academic year and ensure proper initialization
  newStudent.academic_year = getCurrentAcademicYear();
  
  // 🔧 ENSURE PROPER FORM INITIALIZATION
  // Force reactive updates for dropdown fields
  if (!newStudent.program) newStudent.program = "";
  if (!newStudent.department_id) newStudent.department_id = ""; // Changed from department to department_id  
  if (!newStudent.section) newStudent.section = "";
  if (!newStudent.gender) newStudent.gender = "";
  
  // 🐛 DEBUG: Log initial state
  console.log('Modal mounted - Initial state:', {
    latin_name: newStudent.latin_name,
    khmer_name: newStudent.khmer_name,
    gender: newStudent.gender,
    date_of_birth: newStudent.date_of_birth,
    department_id: newStudent.department_id, // Changed from department to department_id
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
