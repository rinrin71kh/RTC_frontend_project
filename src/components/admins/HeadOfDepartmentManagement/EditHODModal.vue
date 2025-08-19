<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 z-50">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/40" @click="closeModal"></div>

      <!-- Dialog -->
      <div class="absolute inset-0 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          class="w-full max-w-4xl rounded-2xl bg-white shadow-xl overflow-hidden"
          @click.stop
        >
          <!-- Header -->
          <div
            class="px-6 py-4 border-b bg-gray-50 flex items-center justify-between"
          >
            <div class="flex items-end gap-2">
              <div class="text-lg tracking-wider font-bold">HEAD OF DEPARTMENT</div>
              <span class="text-sm text-[#235AA6]">Edit HOD</span>
            </div>
            <button
              class="p-2 rounded-md hover:bg-gray-100"
              @click="closeModal"
              aria-label="Close"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Top Tabs -->
          <div class="px-6 pt-4">
            <div
              class="inline-flex rounded-lg border border-gray-200 overflow-hidden"
            >
              <button
                class="px-4 py-2 text-sm"
                :class="
                  topTab === 'general'
                    ? 'bg-[#235AA6] text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                "
                @click="topTab = 'general'"
              >
                General Information
              </button>
              <button
                class="px-4 py-2 text-sm"
                :class="
                  topTab === 'professional'
                    ? 'bg-[#235AA6] text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                "
                @click="topTab = 'professional'"
              >
                Professional Information <span class="text-red-500">*</span>
              </button>
            </div>
          </div>

          <!-- Body -->
          <div class="px-6 pb-2 pt-4 max-h-[70vh] overflow-y-auto">
            <!-- ===== General Information ===== -->
            <section v-if="topTab === 'general'" class="space-y-6">
              <!-- Basic Information (collapsible) -->
              <div>
                <button
                  class="w-full text-left flex items-center gap-2 font-semibold"
                  @click="basicOpen = !basicOpen"
                >
                  <Info class="w-4 text-gray-500 mr-1" />
                  Basic Information
                  <ChevronDown
                    class="ml-1 w-4 h-4 transition-transform"
                    :class="{ 'rotate-180': basicOpen }"
                  />
                </button>

                <div v-show="basicOpen" class="mt-3 border rounded-lg p-4">
                  <div class="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-4">
                    <!-- Photo -->
                    <div class="flex flex-col items-center">
                      <div class="w-32 h-40 bg-gray-100 border rounded-lg overflow-hidden mb-2">
                        <img
                          v-if="form.photo_url"
                          :src="form.photo_url"
                          alt="HOD Photo"
                          class="w-full h-full object-cover"
                        />
                        <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
                          <User class="w-12 h-12" />
                        </div>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        @change="onPhotoChange"
                        class="hidden"
                        id="photo-upload"
                        ref="fileInput"
                      />
                      <button
                        type="button"
                        @click="$refs.fileInput.click()"
                        class="px-3 py-1.5 text-xs bg-gray-200 rounded-md hover:bg-blue-700 transition-colors"
                      >
                        Choose a file
                      </button>
                    </div>

                    <!-- Fields -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">Employee ID</label>
                        <input
                          v-model="form.employee_id"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="HOD001"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">Name KH</label>
                        <input
                          v-model="form.khmer_name"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">Name Latin</label>
                        <input
                          v-model="form.latin_name"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">Gender</label>
                        <select
                          v-model="form.gender"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">Date of Birth</label>
                        <input
                          v-model="form.date_of_birth"
                          type="date"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">Place of Birth</label>
                        <input
                          v-model="form.place_of_birth"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div class="flex items-center gap-4 md:col-span-2">
                        <label class="flex items-center gap-2">
                          <input
                            v-model="form.active"
                            type="checkbox"
                            class="rounded"
                          />
                          <span class="text-sm text-gray-600">Active</span>
                        </label>
                      </div>
                      <div class="md:col-span-2">
                        <label class="block text-sm text-gray-600 mb-1">Bio</label>
                        <textarea
                          v-model="form.bio"
                          rows="3"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- More Information (collapsible) -->
              <div>
                <button
                  class="w-full text-left flex items-center gap-2 font-semibold"
                  @click="moreOpen = !moreOpen"
                >
                  <Info class="w-4 text-gray-500 mr-1" />
                  More Information
                  <ChevronDown
                    class="ml-1 w-4 h-4 transition-transform"
                    :class="{ 'rotate-180': moreOpen }"
                  />
                </button>

                <div v-show="moreOpen" class="mt-3 border rounded-lg">
                  <div class="p-4">
                    <!-- Contact Information -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">Origin</label>
                        <select
                          v-model="form.origin"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select Province</option>
                          <option v-for="province in provinces" :key="province" :value="province">
                            {{ province }}
                          </option>
                        </select>
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">Phone Number</label>
                        <input
                          v-model="form.phone"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">Email</label>
                        <input
                          v-model="form.email"
                          type="email"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">Current Address</label>
                        <input
                          v-model="form.current_address"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div class="md:col-span-2">
                        <label class="block text-sm text-gray-600 mb-1">Permanent Address</label>
                        <input
                          v-model="form.permanent_address"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- ===== Professional Information ===== -->
            <section v-else class="space-y-4">
              <div class="border rounded-lg p-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Department <span class="text-red-500">*</span></label
                    >
                    <select
                      v-model="form.department"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Department</option>
                      <option v-for="dept in departments" :key="dept" :value="dept">
                        {{ dept }}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Position <span class="text-red-500">*</span></label
                    >
                    <select
                      v-model="form.position"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Position</option>
                      <option v-for="pos in positions" :key="pos" :value="pos">
                        {{ pos }}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Appointment Date <span class="text-red-500">*</span></label
                    >
                    <input
                      v-model="form.appointment_date"
                      type="date"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Experience Years <span class="text-red-500">*</span></label
                    >
                    <input
                      v-model.number="form.experience_years"
                      type="number"
                      min="0"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1">Highest Qualification</label>
                    <input
                      v-model="form.highest_qualification"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="PhD, Master, Bachelor"
                    />
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1">Graduate From</label>
                    <input
                      v-model="form.graduate_from"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="University Name"
                    />
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1">Status</label>
                    <select
                      v-model="form.status"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="On_Leave">On Leave</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1">Salary</label>
                    <input
                      v-model.number="form.salary"
                      type="number"
                      min="0"
                      step="0.01"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Monthly Salary (USD)"
                    />
                  </div>
                </div>

                <!-- Responsibilities Section -->
                <div class="mt-4">
                  <label class="block text-sm text-gray-600 mb-1">Key Responsibilities</label>
                  <div class="space-y-2">
                    <div v-for="(responsibility, index) in form.responsibilities" :key="index" class="flex gap-2">
                      <input
                        v-model="form.responsibilities[index]"
                        class="flex-1 rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter responsibility"
                      />
                      <button
                        type="button"
                        @click="removeResponsibility(index)"
                        class="px-3 py-2 text-red-600 hover:bg-red-50 rounded-md border border-red-200"
                      >
                        Remove
                      </button>
                    </div>
                    <button
                      type="button"
                      @click="addResponsibility"
                      class="px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-md border border-blue-200"
                    >
                      Add Responsibility
                    </button>
                  </div>
                </div>

                <!-- Qualifications Section -->
                <div class="mt-4">
                  <label class="block text-sm text-gray-600 mb-1">Qualifications</label>
                  <div class="space-y-2">
                    <div v-for="(qualification, index) in form.qualifications" :key="index" class="flex gap-2">
                      <input
                        v-model="form.qualifications[index]"
                        class="flex-1 rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter qualification"
                      />
                      <button
                        type="button"
                        @click="removeQualification(index)"
                        class="px-3 py-2 text-red-600 hover:bg-red-50 rounded-md border border-red-200"
                      >
                        Remove
                      </button>
                    </div>
                    <button
                      type="button"
                      @click="addQualification"
                      class="px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-md border border-blue-200"
                    >
                      Add Qualification
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <!-- Footer -->
          <div
            class="px-6 py-4 border-t bg-gray-50 flex items-center justify-between"
          >
            <button
              class="px-4 py-2 rounded-lg border hover:bg-gray-100"
              @click="closeModal"
            >
              Cancel
            </button>

            <div class="flex gap-2">
              <button
                class="px-4 py-2 rounded-lg bg-[#235AA6] text-white hover:bg-[#1e4a94] transition-colors"
                @click="saveChanges"
              >
                Update HOD
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { X, ChevronDown, Info, User } from "lucide-vue-next";
// Import provinces data
import provincesData from "@/db/CambodiaAdministrationArea/provinces.json";

// Props
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  hod: { type: Object, default: () => ({}) },
  departments: { type: Array, default: () => [] },
  positions: { type: Array, default: () => [] }
});

// Emits
const emit = defineEmits(["update:modelValue", "save"]);

// Reactive state
const topTab = ref("general"); // 'general' | 'professional'
const basicOpen = ref(true);
const moreOpen = ref(true);

// Sort provinces alphabetically for better UX
const provinces = computed(() => {
  return provincesData
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((province) => province.name);
});

// Form data structure for HOD
const blank = () => ({
  employee_id: "",
  khmer_name: "",
  latin_name: "",
  full_name: "",
  gender: "",
  date_of_birth: "",
  place_of_birth: "",
  active: true,
  bio: "",
  origin: "",
  phone: "",
  email: "",
  current_address: "",
  permanent_address: "",
  department: "",
  position: "",
  appointment_date: "",
  experience_years: 0,
  highest_qualification: "",
  graduate_from: "",
  status: "Active",
  salary: 0,
  responsibilities: [],
  qualifications: [],
  photo_url: "",
  file: null,
});

const form = ref(blank());

// Watch for prop changes and hydrate form
watch(
  () => [props.modelValue, props.hod],
  () => {
    if (!props.modelValue) return;
    // Deep clone props.hod into form, with defaults
    const base = blank();
    const data = JSON.parse(JSON.stringify(props.hod || {}));
    
    // Ensure arrays are initialized
    if (!data.responsibilities) data.responsibilities = [];
    if (!data.qualifications) data.qualifications = [];
    
    form.value = { ...base, ...data };
  },
  { immediate: true, deep: true }
);

// Methods
const closeModal = () => {
  emit("update:modelValue", false);
};

const saveChanges = () => {
  // Ensure all name fields are properly synchronized
  const formData = { ...form.value };

  // Update full_name to match khmer_name if available
  if (formData.khmer_name) {
    formData.full_name = formData.khmer_name;
  } else if (formData.latin_name) {
    formData.full_name = formData.latin_name;
  }

  // Clean up empty arrays
  formData.responsibilities = formData.responsibilities.filter(r => r.trim());
  formData.qualifications = formData.qualifications.filter(q => q.trim());

  emit("save", formData);
  closeModal();
};

// Responsibility management
const addResponsibility = () => {
  form.value.responsibilities.push("");
};

const removeResponsibility = (index) => {
  form.value.responsibilities.splice(index, 1);
};

// Qualification management
const addQualification = () => {
  form.value.qualifications.push("");
};

const removeQualification = (index) => {
  form.value.qualifications.splice(index, 1);
};

// Image upload handler
const onPhotoChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  form.value.file = file;
  const reader = new FileReader();
  reader.onload = () => (form.value.photo_url = reader.result);
  reader.readAsDataURL(file);
};

// ESC key handler
const onEsc = (ev) => {
  if (ev.key === "Escape") closeModal();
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
