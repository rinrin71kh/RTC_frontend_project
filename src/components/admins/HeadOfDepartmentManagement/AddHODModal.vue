<template>
  <!-- Add HOD Modal -->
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
            <h3 class="text-lg font-semibold">Add Head of Department</h3>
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
                    v-if="!newHOD.photo_url"
                    class="absolute inset-0 flex flex-col items-center justify-center text-gray-500"
                  >
                    <Plus class="w-8 mb-2" />
                    <span class="text-xs text-center">Upload photo</span>
                  </div>
                  <img
                    v-if="newHOD.photo_url"
                    :src="newHOD.photo_url"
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
                        v-model="newHOD.latin_name"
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
                        v-model="newHOD.khmer_name"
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
                          v-model="newHOD.gender"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          required
                        >
                          <option value="" disabled>Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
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
                        v-model="newHOD.date_of_birth"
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
                        v-model="newHOD.email"
                        type="email"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter email address"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Phone Number</label
                      >
                      <input
                        v-model="newHOD.phone"
                        type="tel"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Origin</label
                      >
                      <div class="relative">
                        <select
                          v-model="newHOD.origin"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                        >
                          <option value="" disabled>Select Province</option>
                          <option v-for="province in provinces" :key="province" :value="province">
                            {{ province }}
                          </option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Employee ID</label
                      >
                      <input
                        v-model="newHOD.employee_id"
                        type="text"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="HOD001"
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
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Department <span class="text-red-500">*</span></label
                      >
                      <div class="relative">
                        <select
                          v-model="newHOD.department"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          required
                        >
                          <option value="" disabled>Select Department</option>
                          <option value="ITC">ITC</option>
                          <option value="Business">Business</option>
                          <option value="Arts">Arts</option>
                          <option value="Engineering">Engineering</option>
                          <option value="Health Sciences">Health Sciences</option>
                          <option value="Agriculture">Agriculture</option>
                          <option value="Education">Education</option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Position <span class="text-red-500">*</span></label
                      >
                      <div class="relative">
                        <select
                          v-model="newHOD.position"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          required
                        >
                          <option value="" disabled>Select Position</option>
                          <option value="Head of Department">Head of Department</option>
                          <option value="Associate Head">Associate Head</option>
                          <option value="Acting Head">Acting Head</option>
                          <option value="Deputy Head">Deputy Head</option>
                        </select>
                        <ChevronDown
                          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Appointment Date <span class="text-red-500">*</span></label
                      >
                      <input
                        v-model="newHOD.appointment_date"
                        type="date"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Experience Years</label
                      >
                      <input
                        v-model.number="newHOD.experience_years"
                        type="number"
                        min="0"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Highest Qualification</label
                      >
                      <input
                        v-model="newHOD.highest_qualification"
                        type="text"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="PhD, Master, Bachelor"
                      />
                    </div>
                    <div>
                      <label class="block text-sm text-gray-600 mb-1"
                        >Graduate From</label
                      >
                      <input
                        v-model="newHOD.graduate_from"
                        type="text"
                        class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="University Name"
                      />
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
              @click="saveHOD"
            >
              Save HOD
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ChevronDown, Info, Plus, X } from "lucide-vue-next";
import { onMounted, onBeforeUnmount, reactive, computed } from "vue";
// Import provinces data
import provincesData from "@/db/CambodiaAdministrationArea/provinces.json";

// Props
const props = defineProps({
  showAdd: { type: Boolean, required: true },
});

// Emits
const emit = defineEmits(["close", "save"]);

// Sort provinces alphabetically for better UX
const provinces = computed(() => {
  return provincesData
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((province) => province.name);
});

// HOD form data
const newHOD = reactive({
  photo_url: "",
  file: null,
  latin_name: "",
  khmer_name: "",
  gender: "",
  date_of_birth: "",
  phone: "",
  email: "",
  origin: "",
  employee_id: "",
  department: "",
  position: "",
  appointment_date: "",
  experience_years: 0,
  highest_qualification: "",
  graduate_from: "",
  status: "Active",
  active: true,
});

const closeAdd = () => {
  emit("close");
  resetForm();
};

const resetForm = () => {
  Object.assign(newHOD, {
    photo_url: "",
    file: null,
    latin_name: "",
    khmer_name: "",
    gender: "",
    date_of_birth: "",
    phone: "",
    email: "",
    origin: "",
    employee_id: "",
    department: "",
    position: "",
    appointment_date: "",
    experience_years: 0,
    highest_qualification: "",
    graduate_from: "",
    status: "Active",
    active: true,
  });
};

// Save HOD function
const saveHOD = () => {
  // Basic validation
  if (!newHOD.latin_name.trim()) {
    alert("Please enter the Latin name");
    return;
  }
  if (!newHOD.khmer_name.trim()) {
    alert("Please enter the Khmer name");
    return;
  }
  if (!newHOD.gender) {
    alert("Please select gender");
    return;
  }
  if (!newHOD.date_of_birth) {
    alert("Please enter date of birth");
    return;
  }
  if (!newHOD.department) {
    alert("Please select department");
    return;
  }
  if (!newHOD.position) {
    alert("Please select position");
    return;
  }
  if (!newHOD.appointment_date) {
    alert("Please enter appointment date");
    return;
  }

  // Generate employee ID if not provided
  if (!newHOD.employee_id.trim()) {
    const deptCode = newHOD.department.substring(0, 3).toUpperCase();
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    newHOD.employee_id = `HOD${deptCode}${randomNum}`;
  }

  // Create HOD object
  const hodData = {
    khmer_name: newHOD.khmer_name,
    latin_name: newHOD.latin_name,
    full_name: newHOD.khmer_name,
    first_name: newHOD.latin_name.split(" ").slice(1).join(" "),
    last_name: newHOD.latin_name.split(" ")[0],
    gender: newHOD.gender,
    date_of_birth: newHOD.date_of_birth,
    phone: newHOD.phone,
    email:
      newHOD.email ||
      `${newHOD.latin_name
        .toLowerCase()
        .replace(/\s+/g, ".")}.hod@rtc.edu.kh`,
    origin: newHOD.origin,
    employee_id: newHOD.employee_id,
    department: newHOD.department,
    position: newHOD.position,
    appointment_date: newHOD.appointment_date,
    experience_years: newHOD.experience_years || 0,
    highest_qualification: newHOD.highest_qualification,
    graduate_from: newHOD.graduate_from,
    status: newHOD.status,
    active: newHOD.active,
    photo_url: newHOD.photo_url,
    responsibilities: [],
    qualifications: [],
    salary: 0,
  };

  // Emit to parent component
  emit("save", hodData);
  closeAdd();
};

// Photo handling
const onPhotoChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  newHOD.file = file;
  const reader = new FileReader();
  reader.onload = () => (newHOD.photo_url = reader.result);
  reader.readAsDataURL(file);
};

// ESC key handling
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

/* Custom select styling */
select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}
</style>
