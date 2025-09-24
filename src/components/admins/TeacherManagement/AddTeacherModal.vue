<template>
  <!-- Add Teacher Modal -->
  <transition name="fade">
    <div v-if="showAdd" class="fixed inset-0 z-50">
      <!-- backdrop -->
      <div class="absolute inset-0 bg-black/40" @click="closeAdd"></div>

      <!-- dialog -->
      <div class="absolute inset-0 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          class="w-full max-w-2xl rounded-2xl bg-white shadow-xl"
        >
          <!-- header -->
          <div class="flex items-center justify-between px-5 py-4 border-b">
            <h3 class="text-lg font-semibold">Add Teacher</h3>
            <button class="p-2 rounded-md hover:bg-gray-100" @click="closeAdd">
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- body -->
          <div class="px-6 py-5 max-h-[70vh] overflow-y-auto">
            <div class="flex flex-col items-center gap-4">
              <!-- photo -->
              <div class="flex flex-col items-center">
                <label
                  class="relative w-32 h-40 border-2 border-gray-300 rounded-sm overflow-hidden bg-gray-50 cursor-pointer hover:border-blue-400 hover:bg-gray-100 transition-colors"
                >
                  <input
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="onPhotoChange"
                  />
                  <div
                    v-if="!newTeacher.photo_url"
                    class="absolute inset-0 flex flex-col items-center justify-center text-gray-500"
                  >
                    <Plus class="w-8 mb-2" />
                    <span class="text-xs text-center">Upload photo</span>
                  </div>
                  <img
                    v-if="newTeacher.photo_url"
                    :src="newTeacher.photo_url"
                    alt="Preview"
                    class="w-full h-full object-cover"
                  />
                </label>
              </div>

              <!-- form fields -->
              <div class="flex flex-col gap-4 w-full">
                <!-- Personal Information -->
                <div>
                  <div class="flex items-center font-semibold mb-3">
                    <Info class="w-4 text-gray-500 mr-1" />
                    <h2>Personal Information</h2>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Name Latin <span class="text-red-500">*</span></label
                      >
                      <input
                        v-model="newTeacher.latin_name"
                        type="text"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter name in Latin"
                        required
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Name Khmer <span class="text-red-500">*</span></label
                      >
                      <input
                        v-model="newTeacher.khmer_name"
                        type="text"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter name in Khmer"
                        required
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Gender <span class="text-red-500">*</span></label
                      >
                      <div class="relative">
                        <select
                          v-model="newTeacher.gender"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          required
                        >
                          <option value="" disabled>Select Gender</option>
                          <option value="M">Male</option>
                          <option value="F">Female</option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Date of Birth
                        <span class="text-red-500">*</span></label
                      >
                      <input
                        v-model="newTeacher.date_of_birth"
                        type="date"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Email</label
                      >
                      <input
                        type="text"
                        class="w-full rounded-lg border px-3 py-2 text-sm bg-gray-100 text-gray-600 cursor-not-allowed"
                        :value="newTeacher.email || 'Auto-generated on save'"
                        disabled
                      />
                      <p class="text-xs text-gray-500">
                        This email will be generated by the system when you save the teacher.
                      </p>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Phone Number</label
                      >
                      <input
                        v-model="newTeacher.phone"
                        type="tel"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter phone number"
                      />
                    </div>
                  </div>
                </div>

                <!-- Professional Information -->
                <div>
                  <div class="flex items-center font-semibold mb-3">
                    <Info class="w-4 text-gray-500 mr-1" />
                    <h2>Professional Information</h2>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- Academic Year (Disabled but shows current) -->
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        Academic Year
                      </label>
                      <input
                        v-model="newTeacher.academic_year"
                        type="text"
                        disabled
                        class="w-full rounded-lg border px-3 py-2 text-sm bg-gray-100 text-gray-700 cursor-not-allowed"
                        :placeholder="getCurrentAcademicYear()"
                      />
                    </div>

                    <!-- Department -->
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Department <span class="text-red-500">*</span></label
                      >
                      <div class="relative">
                        <select
                          v-model="newTeacher.department_id"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          :disabled="departmentsLoading"
                          required
                        >
                          <option :value="null">
                            {{ 
                              departmentsLoading 
                                ? "Loading departments..." 
                                : departmentOptions.length === 0 
                                ? "No departments available" 
                                : "Select Department" 
                            }}
                          </option>
                          <option v-for="d in departmentOptions" :key="d.id" :value="d.id">
                            {{ d.department_name || d.name || d.label }}
                          </option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                      <p v-if="departmentOptions.length === 0 && !departmentsLoading" class="text-xs text-red-500 mt-1">
                        No departments found. Please check your connection.
                      </p>
                    </div>

                    <!-- Program -->
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">
                        Program
                      </label>
                      <div class="relative">
                        <select
                          v-model.number="newTeacher.program_id"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          :disabled="programsLoading || !newTeacher.department_id"
                        >
                          <!-- force select the placeholder -->
                          <option :value="null" :selected="newTeacher.program_id == null">
                            {{
                              programsLoading
                                ? "Loading..."
                                : !newTeacher.department_id
                                ? "Select Department First"
                                : filteredPrograms.length === 0
                                ? "No Programs Available"
                                : "Select Program"
                            }}
                          </option>

                          <option v-for="p in filteredPrograms" :key="p.id" :value="p.id">
                            {{ p.program_name }}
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
                        >Section <span class="text-red-500">*</span></label
                      >
                      <div class="relative">
                        <select
                          v-model.number="newTeacher.sub_department_id"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          :disabled="sectionsLoading || !newTeacher.department_id"
                          required
                        >
                          <option :value="null">
                            {{
                              sectionsLoading
                                ? "Loading..."
                                : !newTeacher.department_id
                                ? "Select Department First"
                                : filteredSections.length === 0
                                ? "No Sections Available"
                                : "Select Section"
                            }}
                          </option>

                          <option v-for="s in filteredSections" :key="s.id" :value="s.id">
                            {{ s.name }}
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
              class="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              @click="closeAdd"
            >
              Cancel
            </button>
            <button
              class="px-4 py-2 rounded-lg bg-[#235AA6] text-white hover:bg-[#1e4a94] transition-colors"
              @click="saveTeacher"
            >
              Save Teacher
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ChevronDown, Info, Plus, X } from "lucide-vue-next";
import { onMounted, onBeforeUnmount, reactive, computed, watch } from "vue";
import { TeacherCRUD } from "@/stores/apis/TeacherCRUD.js";
import { useFilteredByDepartment, useProgramsFilteredByDepartment, useSectionsFilteredByDepartment } from "@/stores/global/FilterByDepartment.js";

// Props
const props = defineProps({
  showAdd: { type: Boolean, required: true },
});

// Emits
const emit = defineEmits(["close", "save"]);

// Teacher form data
const newTeacher = reactive({
  photo_url: "",
  file: null,
  latin_name: "",
  khmer_name: "",
  gender: "",
  date_of_birth: "",
  phone: "",
  // email removed - will be auto-generated by backend
  department_id: null,
  sub_department_id: null,
  program_id: null,
  academic_year: "",
  status: "Active",
  active: true,
});

function getCurrentAcademicYear() {
  const y = new Date().getFullYear();
  return `${y}-${y + 1}`;
}

// 🎯 Use FilterByDepartment composables
// Get departments for the dropdown
const { 
  departments, 
  departmentOptions,
  loading: departmentsLoading,
  load: loadDepartments
} = useFilteredByDepartment({ immediate: true });

// Get programs filtered by department
const { 
  selectedDepartmentId: selectedDepartmentIdForPrograms,
  filtered: programsFiltered, 
  rawList: allPrograms,
  loading: programsLoading,
  setDepartment: setProgramsDepartment
} = useProgramsFilteredByDepartment({ immediate: true });

// Get sections filtered by department  
const { 
  selectedDepartmentId: selectedDepartmentIdForSections,
  filtered: sectionsFiltered, 
  rawList: allSections,
  loading: sectionsLoading,
  setDepartment: setSectionsDepartment
} = useSectionsFilteredByDepartment({ immediate: true });

// Options for selects
const genderOptions = ["Male", "Female"];

// Computed properties for filtered options
const filteredPrograms = computed(() => {
  if (!newTeacher.department_id) return allPrograms.value;
  return programsFiltered.value;
});

const filteredSections = computed(() => {
  if (!newTeacher.department_id) return allSections.value;
  return sectionsFiltered.value;
});

// Watch for department changes to reset dependent fields and update filters
watch(() => newTeacher.department_id, (newDeptId, oldDeptId) => {
  if (newDeptId !== oldDeptId) {
    newTeacher.program_id = null;
    newTeacher.sub_department_id = null;
    if (newDeptId) { 
      setProgramsDepartment(newDeptId); 
      setSectionsDepartment(newDeptId); 
    }
    else { 
      setProgramsDepartment(''); 
      setSectionsDepartment(''); 
    }
  }
});

// Debug watchers
watch(departments, (newDepts) => {
  console.log("🏢 Departments updated:", newDepts);
}, { deep: true });

watch(departmentOptions, (newOptions) => {
  console.log("📋 Department options updated:", newOptions);
}, { deep: true });

const closeAdd = () => {
  emit("close");
  resetForm();
};

const resetForm = () => {
  Object.assign(newTeacher, {
    photo_url: "",
    file: null,
    latin_name: "",
    khmer_name: "",
    gender: "",
    date_of_birth: "",
    phone: "",
    // email removed - will be auto-generated
    department_id: null,
    sub_department_id: null,
    program_id: null,
    academic_year: getCurrentAcademicYear(),
    status: "Active",
    active: true,
  });
};

// Save teacher function
const saveTeacher = async () => {
  // Basic validation
  if (!newTeacher.latin_name.trim()) {
    alert("Please enter the Latin name");
    return;
  }
  if (!newTeacher.khmer_name.trim()) {
    alert("Please enter the Khmer name");
    return;
  }
  if (!newTeacher.gender) {
    alert("Please select gender");
    return;
  }
  if (!newTeacher.date_of_birth) {
    alert("Please enter date of birth");
    return;
  }
  if (!newTeacher.department_id) {
    alert("Please select department");
    return;
  }
  if (!newTeacher.sub_department_id) {
    alert("Please select section");
    return;
  }

  // Create teacher object
  const teacherData = {
    latin_name: newTeacher.latin_name,
    khmer_name: newTeacher.khmer_name,
    name: newTeacher.latin_name,
    full_name: newTeacher.khmer_name,
    gender: newTeacher.gender,
    date_of_birth: newTeacher.date_of_birth,
    phone: newTeacher.phone,
    phone_number: newTeacher.phone,
    // email will be auto-generated by the backend
    department_id: newTeacher.department_id,
    sub_department_id: newTeacher.sub_department_id,
    program_id: newTeacher.program_id,
    academic_year: newTeacher.academic_year,
    status: newTeacher.status,
    active: newTeacher.active,
    is_active: newTeacher.active,
    photo_url: newTeacher.photo_url,
    profile_picture: newTeacher.photo_url,
    file: newTeacher.file,
    hire_date: new Date().toISOString().split("T")[0],
    join_rtc: new Date().toISOString().split("T")[0],
    experience_years: 0,
  };

  try {
    const result = await TeacherCRUD.createTeacher(teacherData);
    if (result.success) {
      // Emit to parent component
      emit("save", result.data);
      closeAdd();
    } else {
      alert(result.message || "Failed to create teacher");
    }
  } catch (error) {
    console.error("Error creating teacher:", error);
    alert("Failed to create teacher. Please try again.");
  }
};

// Photo handling
const onPhotoChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  newTeacher.file = file;
  const reader = new FileReader();
  reader.onload = () => (newTeacher.photo_url = reader.result);
  reader.readAsDataURL(file);
};

// ESC key handling
const onEsc = (e) => {
  if (e.key === "Escape") closeAdd();
};

onMounted(async () => {
  window.addEventListener("keydown", onEsc);
  
  // Explicitly load departments to ensure they're available
  try {
    console.log("🚀 Starting to load departments...");
    await loadDepartments();
    console.log("📊 Departments loaded:", departments.value);
    console.log("📋 Department options:", departmentOptions.value);
    console.log("🔄 Loading state:", departmentsLoading.value);
  } catch (error) {
    console.error("❌ Error loading departments:", error);
  }
  
  // Initialize form with current academic year
  newTeacher.academic_year = getCurrentAcademicYear();
  newTeacher.department_id = null;
  newTeacher.program_id = null;
  newTeacher.sub_department_id = null;
  if (!newTeacher.gender) newTeacher.gender = "";
  
  // Debug current state
  setTimeout(() => {
    console.log("🔍 Current state after mount:");
    console.log("  - Departments:", departments.value?.length || 0);
    console.log("  - Department options:", departmentOptions.value?.length || 0);
    console.log("  - Programs:", allPrograms.value?.length || 0);
    console.log("  - Sections:", allSections.value?.length || 0);
  }, 1000);
});
onBeforeUnmount(() => window.removeEventListener("keydown", onEsc));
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

/* Custom select styling */
select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}
</style>
