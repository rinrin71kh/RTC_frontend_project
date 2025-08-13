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
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                <!-- Personal -->
                <div>
                  <div class="flex items-center font-semibold mb-2">
                    <Info class="w-4 text-gray-500 mr-1" />
                    <h1>Personal Information</h1>
                  </div>
                  <div class="space-y-3">
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Name Khmer</label
                      >
                      <input
                        v-model="newStudent.khmer_name"
                        type="text"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter Name in Khmer"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Name Latin</label
                      >
                      <input
                        v-model="newStudent.latin_name"
                        type="text"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter Name in Latin"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Gender</label
                      >
                      <div class="relative">
                        <select
                          v-model="newStudent.gender"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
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
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Phone Number</label
                      >
                      <input
                        v-model="newStudent.phone"
                        type="tel"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter Phone Number"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Email</label
                      >
                      <input
                        v-model="newStudent.email"
                        type="email"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter Email Address"
                      />
                    </div>
                  </div>
                </div>

                <!-- Academic -->
                <div>
                  <div class="flex items-center font-semibold mb-2">
                    <Info class="w-4 text-gray-500 mr-1" />
                    <h1>Academic Information</h1>
                  </div>
                  <div class="space-y-3">
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Academic Year</label
                      >
                      <div class="relative">
                        <select
                          v-model="newStudent.academic_year"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                        >
                          <option
                            v-for="y in filterDefs
                              .find((f) => f.key === 'academic_year')
                              ?.options?.filter((o) => o !== 'All') || []"
                            :key="y"
                            :value="y"
                          >
                            {{ y }}
                          </option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Promotion</label
                      >
                      <div class="relative">
                        <select
                          v-model="newStudent.promotion"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                        >
                          <option value="" disabled>Select Promotion</option>
                          <option
                            v-for="p in promotionOptions"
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
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Department</label
                      >
                      <div class="relative">
                        <select
                          v-model="newStudent.department"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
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
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Section</label
                      >
                      <div class="relative">
                        <select
                          v-model="newStudent.section"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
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
              class="px-4 py-2 rounded-lg border hover:bg-gray-50"
              @click="closeAdd"
            >
              Cancel
            </button>
            <button
              class="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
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
import { onMounted, onBeforeUnmount, reactive } from "vue";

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

// Helper function to get current academic year
function getCurrentAcademicYear() {
  const ay = props.filterDefs?.find((f) => f.key === "academic_year");
  const years = (ay?.options || []).filter((o) => o !== "All");
  return years.length ? years[years.length - 1] : "2024-2025";
}

const newStudent = reactive({
  photo_url: "", // preview only
  file: null, // original file
  khmer_name: "", // Khmer name
  latin_name: "", // Latin name
  gender: "",
  date_of_birth: "",
  phone: "",
  email: "",
  academic_year: getCurrentAcademicYear(),
  promotion: "Promoted",
  department: "",
  section: "",
  degree: "Bachelor",
  branch: "Battambang",
  origin: "Local",
  grade: "A",
  active: true,
  is_radie: false,
});

const genderOptions = ["M", "F"];
const promotionOptions = ["Promoted", "Repeat"];
const departmentOptions = ["ITC", "Business", "Arts"];
const sectionOptions = ["RTC", "RTA", "RTB"];

const closeAdd = () => {
  emit("close");
  // Reset form
  Object.assign(newStudent, {
    photo_url: "",
    file: null,
    khmer_name: "",
    latin_name: "",
    gender: "",
    date_of_birth: "",
    phone: "",
    email: "",
    academic_year: getCurrentAcademicYear(),
    promotion: "Promoted",
    department: "",
    section: "",
    degree: "Bachelor",
    branch: "Battambang",
    origin: "Local",
    grade: "A",
    active: true,
    is_radie: false,
  });
};

// Save student function - emit data to parent
const saveStudent = () => {
  // Basic validation
  if (!newStudent.khmer_name.trim()) {
    alert("Please enter the Khmer name");
    return;
  }
  if (!newStudent.latin_name.trim()) {
    alert("Please enter the Latin name");
    return;
  }
  if (!newStudent.gender) {
    alert("Please select gender");
    return;
  }
  if (!newStudent.date_of_birth) {
    alert("Please enter date of birth");
    return;
  }
  if (!newStudent.department) {
    alert("Please select department");
    return;
  }
  if (!newStudent.section) {
    alert("Please select section");
    return;
  }

  // Create complete student object
  const studentData = {
    khmer_name: newStudent.khmer_name,
    latin_name: newStudent.latin_name,
    full_name: newStudent.khmer_name, // Use Khmer name as full_name
    first_name: newStudent.latin_name.split(" ").slice(1).join(" "), // Extract first name from Latin name
    last_name: newStudent.latin_name.split(" ")[0], // Extract last name from Latin name
    gender: newStudent.gender,
    date_of_birth: newStudent.date_of_birth,
    phone: newStudent.phone,
    email:
      newStudent.email ||
      `${newStudent.latin_name
        .toLowerCase()
        .replace(/\s+/g, ".")}@student.rtc.edu.kh`,
    academic_year: newStudent.academic_year,
    promotion: newStudent.promotion,
    department: newStudent.department,
    section: newStudent.section,
    degree: newStudent.degree,
    branch: newStudent.branch,
    origin: newStudent.origin,
    grade: newStudent.grade,
    active: newStudent.active,
    is_radie: newStudent.is_radie,
    photo_url: newStudent.photo_url,
    // Additional required fields with defaults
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

  // Emit to parent component
  emit("save", studentData);
  closeAdd();
};

// image preview
const onPhotoChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  newStudent.file = file;
  const reader = new FileReader();
  reader.onload = () => (newStudent.photo_url = reader.result);
  reader.readAsDataURL(file);
};

// close on ESC
const onEsc = (e) => {
  if (e.key === "Escape") closeAdd();
};
onMounted(() => window.addEventListener("keydown", onEsc));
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
</style>
