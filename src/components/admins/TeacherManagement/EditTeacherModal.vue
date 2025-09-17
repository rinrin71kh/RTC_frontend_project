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
              <div class="text-lg tracking-wider font-bold">TEACHER</div>
              <span class="text-sm text-[#235AA6]">Edit Teacher</span>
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
                  topTab === 'academic'
                    ? 'bg-[#235AA6] text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                "
                @click="topTab = 'academic'"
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
                          alt="Teacher Photo"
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
                        class="px-3 py-1.5 text-xs bg-gray-200 rounded-md transition-colors"
                      >
                        Choose a file
                      </button>
                    </div>

                    <!-- Fields -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label class="block text-sm text-gray-600 mb-1">ID Card</label>
                        <input
                          v-model="form.id_card"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e024116"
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
                        <div class="relative">
                          <select
                            v-model="form.gender"
                            class="w-full rounded-md border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          >
                            <option value="">Select Gender</option>
                            <option value="M">Male</option>
                            <option value="F">Female</option>
                          </select>
                          <ChevronDown class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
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
                            v-model="form.radie"
                            type="checkbox"
                            class="rounded"
                          />
                          <span class="text-sm text-gray-600">Radie</span>
                        </label>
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
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- More Information (collapsible + inner tabs) -->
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
                        <div class="relative">
                          <select
                            v-model="form.origin"
                            class="w-full rounded-md border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          >
                            <option value="">Select Province</option>
                            <option v-for="province in provinces" :key="province" :value="province">
                              {{ province }}
                            </option>
                          </select>
                          <ChevronDown class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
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

            <!-- ===== New Academic Information ===== -->
            <section v-else class="space-y-4">
              <div class="border rounded-lg p-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Join RTC <span class="text-red-500">*</span></label
                    >
                    <input
                      v-model="form.join_rtc"
                      type="date"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Graduate From <span class="text-red-500">*</span></label
                    >
                    <input
                      v-model="form.graduate_from"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Graduate Year / Start Year <span class="text-red-500">*</span></label
                    >
                    <div class="flex gap-2">
                      <input
                        v-model="form.start_year"
                        type="date"
                        class="flex-1 rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Input Year"
                      />
                      <input
                        v-model="form.end_year"
                        type="date"
                        class="flex-1 rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Input Year"
                      />
                    </div>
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
                class="px-4 py-2 rounded-lg bg-[#FF7700] text-white hover:bg-[#e66a00] transition-colors"
                @click="promoteTeacher"
              >
                Promote Teacher
              </button>
              <button
                class="px-4 py-2 rounded-lg bg-[#235AA6] text-white hover:bg-[#1e4a94] transition-colors"
                @click="saveChanges"
              >
                Update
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
  teacher: { type: Object, default: () => ({}) },
  departments: { type: Array, default: () => [] },
  positions: { type: Array, default: () => [] }
});

// Emits
const emit = defineEmits(["update:modelValue", "save", "promote"]);

// Reactive state
const topTab = ref("general"); // 'general' | 'academic'
const basicOpen = ref(true);
const moreOpen = ref(true);
const innerTab = ref("contact");

// Tab configuration
const moreTabs = [
  { key: "contact", label: "Contact Information" }
];

// Sort provinces alphabetically for better UX
const provinces = computed(() => {
  return provincesData
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((province) => province.name);
});

// Form data structure for teacher
const blank = () => ({
  id_card: "",
  khmer_name: "",
  latin_name: "",
  full_name: "",
  gender: "",
  date_of_birth: "",
  place_of_birth: "",
  active: false,
  radie: false,
  bio: "",
  origin: "",
  phone: "",
  email: "",
  current_address: "",
  permanent_address: "",
  graduate_year: "",
  graduate_from: "",
  degree: "",
  join_rtc: "",
  start_year: "",
  end_year: "",
  department: "",
  position: "",
  experience_years: 0,
  academic_year: "2024-2025",
  photo_url: "",
  file: null,
});

const form = ref(blank());

// Watch for prop changes and hydrate form
watch(
  () => [props.modelValue, props.teacher],
  () => {
    if (!props.modelValue) return;
    // Deep clone props.teacher into form, with defaults
    const base = blank();
    const data = JSON.parse(JSON.stringify(props.teacher || {}));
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

  emit("save", formData);
  closeModal();
};

const promoteTeacher = () => {
  emit("promote", {
    id_card: form.value.id_card,
    department: form.value.department,
    position: form.value.position,
  });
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
