<!-- EditStudentModal.vue -->
<template>
  <transition name="fade">
    <div v-if="open" class="fixed inset-0 z-50">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/40" @click="close"></div>

      <!-- Dialog -->
      <div class="absolute inset-0 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          class="w-full max-w-5xl rounded-2xl bg-white shadow-xl overflow-hidden"
          @click.stop
        >
          <!-- Header -->
          <div
            class="px-6 py-4 border-b bg-gray-50 flex items-center justify-between"
          >
            <div class="flex items-end gap-2">
              <div class="text-lg tracking-wider font-bold">STUDENT</div>
              <span class="text-sm text-[#235AA6]">Edit student</span>
            </div>
            <button
              class="p-2 rounded-md hover:bg-gray-100"
              @click="close"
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
                New Academic Information <span class="text-red-500">*</span>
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
                      <div
                        class="w-[120px] h-[150px] border rounded-md overflow-hidden bg-gray-100"
                      >
                        <img
                          v-if="form.photo_url"
                          :src="form.photo_url"
                          class="w-full h-full object-cover"
                          alt="Photo preview"
                        />
                      </div>
                      <label
                        class="mt-2 inline-flex items-center justify-center px-3 py-1.5 rounded-md border cursor-pointer text-sm"
                      >
                        <input
                          type="file"
                          accept="image/*"
                          class="hidden"
                          @change="onPhotoChange"
                        />
                        Choose File
                      </label>
                    </div>

                    <!-- Fields -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >ID Card</label
                        >
                        <input
                          v-model="form.id_card"
                          type="text"
                          disabled
                          class="w-full rounded-md border px-3 py-2 bg-gray-100 text-gray-700"
                        />
                      </div>

                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Name KH <span class="text-red-500">*</span></label
                        >
                        <input
                          v-model="form.khmer_name"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Name Latin <span class="text-red-500">*</span></label
                        >
                        <input
                          v-model="form.latin_name"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Gender <span class="text-red-500">*</span></label
                        >
                        <div class="relative">
                          <select
                            v-model="form.gender"
                            class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 pr-8 appearance-none bg-white"
                          >
                            <option value="" disabled>Select Gender</option>
                            <option
                              v-for="g in genderOptions"
                              :key="g"
                              :value="g"
                            >
                              {{ g === "M" ? "Male" : "Female" }}
                            </option>
                          </select>
                          <ChevronDown
                            class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Date of Birth
                          <span class="text-red-500">*</span></label
                        >
                        <input
                          v-model="form.date_of_birth"
                          type="date"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Place of Birth</label
                        >
                        <input
                          v-model="form.place_of_birth"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div class="flex items-center gap-4">
                        <label class="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            v-model="form.is_radie"
                            class="rounded border-gray-300"
                          />
                          <span class="text-sm text-gray-700">Radie</span>
                        </label>
                        <label class="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            v-model="form.active"
                            class="rounded border-gray-300"
                          />
                          <span class="text-sm text-gray-700">Active</span>
                        </label>
                      </div>

                      <div class="md:col-span-2">
                        <label class="block text-sm text-gray-600 mb-1"
                          >Biography</label
                        >
                        <textarea
                          v-model="form.bio"
                          rows="4"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                        </textarea>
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
                  <!-- inner tabs -->
                  <div class="px-3 pt-3">
                    <div class="flex flex-wrap gap-2">
                      <button
                        v-for="tab in moreTabs"
                        :key="tab.key"
                        class="px-3 py-1.5 rounded-md text-sm border"
                        :class="
                          innerTab === tab.key
                            ? 'bg-[#235AA6] text-white border-blue-600'
                            : 'bg-white text-gray-700 hover:bg-gray-50'
                        "
                        @click="innerTab = tab.key"
                      >
                        {{ tab.label }}
                      </button>
                    </div>
                  </div>

                  <div class="p-4">
                    <!-- Contact Information -->
                    <div
                      v-if="innerTab === 'contact'"
                      class="grid grid-cols-1 md:grid-cols-2 gap-3"
                    >
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Origin *</label
                        >
                        <div class="relative">
                          <select
                            v-model="form.origin"
                            class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 pr-8 appearance-none bg-white"
                          >
                            <option value="" disabled>Select Province</option>
                            <option
                              v-for="province in provinces"
                              :key="province"
                              :value="province"
                            >
                              {{ province }}
                            </option>
                          </select>
                          <ChevronDown
                            class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Phone Number</label
                        >
                        <input
                          v-model="form.phone"
                          type="tel"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Email</label
                        >
                        <input
                          v-model="form.email"
                          type="email"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div class="md:col-span-2">
                        <label class="block text-sm text-gray-600 mb-1"
                          >Current Address</label
                        >
                        <input
                          v-model="form.current_address"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div class="md:col-span-2">
                        <label class="block text-sm text-gray-600 mb-1"
                          >Permanent Address</label
                        >
                        <input
                          v-model="form.permanent_address"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <!-- Parent Information -->
                    <div
                      v-else-if="innerTab === 'parent'"
                      class="grid grid-cols-1 md:grid-cols-2 gap-3"
                    >
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Father Name</label
                        >
                        <input
                          v-model="form.father_name"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Father Phone</label
                        >
                        <input
                          v-model="form.father_phone"
                          type="tel"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Mother Name</label
                        >
                        <input
                          v-model="form.mother_name"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Mother Phone</label
                        >
                        <input
                          v-model="form.mother_phone"
                          type="tel"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div class="">
                        <label class="block text-sm text-gray-600 mb-1"
                          >Guardian Name</label
                        >
                        <input
                          v-model="form.guardian_name"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div class="">
                        <label class="block text-sm text-gray-600 mb-1"
                          >Guardian Phone</label
                        >
                        <input
                          v-model="form.guardian_phone"
                          type="tel"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <!-- High School Information -->
                    <div
                      v-else-if="innerTab === 'highschool'"
                      class="grid grid-cols-1 md:grid-cols-2 gap-3"
                    >
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >High School</label
                        >
                        <input
                          v-model="form.high_school"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >MCS No.</label
                        >
                        <input
                          v-model="form.mcs_no"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div class="md:col-span-2">
                        <label class="block text-sm text-gray-600 mb-1"
                          >Can ID</label
                        >
                        <input
                          v-model="form.can_id"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <!-- Bac II Information -->
                    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >Grade</label
                        >
                        <input
                          v-model="form.bac_grade"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label class="block text-sm text-gray-600 mb-1"
                          >From</label
                        >
                        <input
                          v-model="form.bac_from"
                          type="text"
                          class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div class="md:col-span-2">
                        <label class="block text-sm text-gray-600 mb-1"
                          >Program</label
                        >
                        <input
                          v-model="form.bac_program"
                          type="text"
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
                      >Academic Year <span class="text-red-500">*</span></label
                    >
                    <div class="relative">
                      <select
                        v-model="form.academic_year"
                        class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 pr-8 appearance-none bg-white"
                      >
                        <option v-for="y in academicYears" :key="y" :value="y">
                          {{ y }}
                        </option>
                      </select>
                      <ChevronDown
                        class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Promotion <span class="text-red-500">*</span></label
                    >
                    <div class="relative">
                      <select
                        v-model="form.promotion"
                        class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 pr-8 appearance-none bg-white"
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
                        class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Program<span class="text-red-500">*</span></label
                    >
                    <div class="relative">
                      <select
                        v-model="form.program"
                        class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 pr-8 appearance-none bg-white"
                      >
                        <option value="" disabled>Select Program</option>
                        <option v-for="d in programOptions" :key="d" :value="d">
                          {{ d }}
                        </option>
                      </select>
                      <ChevronDown
                        class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Department <span class="text-red-500">*</span></label
                    >
                    <div class="relative">
                      <select
                        v-model="form.department"
                        class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 pr-8 appearance-none bg-white"
                      >
                        <option value="" disabled>Select Department</option>
                        <option v-for="d in departments" :key="d" :value="d">
                          {{ d }}
                        </option>
                      </select>
                      <ChevronDown
                        class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Section<span class="text-red-500">*</span>
                    </label>
                    <input
                      v-model="form.section"
                      type="text"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Group</label
                    >
                    <input
                      v-model="form.group"
                      type="text"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div class="md:col-span-2">
                    <label class="block text-sm text-gray-600 mb-1"
                      >History</label
                    >
                    <input
                      v-model="form.history"
                      type="text"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <!-- Redouble checkboxes -->
                  <div class="md:col-span-2">
                    <div class="text-sm text-gray-600 mb-1">Redouble</div>
                    <div class="grid grid-cols-2 md:grid-cols-5 gap-2">
                      <label
                        v-for="n in [1, 2, 3, 4, 5]"
                        :key="n"
                        class="inline-flex items-center gap-2"
                      >
                        <input
                          type="checkbox"
                          v-model="form.redoubles"
                          :value="`Red. Y${n}`"
                          class="rounded border-gray-300"
                        />
                        <span class="text-sm">Red. Y{{ n }}</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Scholarships</label
                    >
                    <input
                      v-model="form.scholarships"
                      type="text"
                      class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label class="block text-sm text-gray-600 mb-1"
                      >Branch</label
                    >
                    <div class="relative">
                      <select
                        v-model="form.branch"
                        class="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 pr-8 appearance-none bg-white"
                      >
                        <option value="" disabled>Select Branch</option>
                        <option v-for="b in branches" :key="b" :value="b">
                          {{ b }}
                        </option>
                      </select>
                      <ChevronDown
                        class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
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
              @click="close"
            >
              Cancel
            </button>

            <div class="flex gap-2">
              <button
                class="px-4 py-2 rounded-lg bg-[#FF7700] text-white"
                @click="emitPromote"
              >
                Promote Student
              </button>
              <button
                class="px-4 py-2 rounded-lg bg-[#235AA6] text-white"
                @click="emitSave"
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
import { X, ChevronDown, Info } from "lucide-vue-next";
// Import provinces data
import provincesData from "@/db/CambodiaAdministrationArea/provinces.json";

/** Props / Emits */
const props = defineProps({
  modelValue: { type: Boolean, default: false }, // v-model
  student: { type: Object, default: () => ({}) }, // initial data
  academicYears: {
    type: Array,
    default: () => ["2022-2023", "2023-2024", "2024-2025"],
  },
  promotionOptions: { type: Array, default: () => ["Promoted", "Repeat"] },
  programOptions: {
    type: Array,
    default: () => [
      "Bachelor",
      "Associate",
      "Master",
      "Diploma",
      "Certificate",
    ],
  }, // Added programOptions
  degreeOptions: {
    type: Array,
    default: () => ["Bachelor", "Associate", "Master"],
  },
  departments: { type: Array, default: () => ["ITC", "Business", "Arts"] },
  branches: { type: Array, default: () => ["Battambang", "Phnom Penh"] },
});
const emit = defineEmits(["update:modelValue", "save", "promote"]);

const open = computed(() => props.modelValue);
const close = () => emit("update:modelValue", false);

/** Tabs / sections */
const topTab = ref("general"); // 'general' | 'academic'
const basicOpen = ref(true);
const moreOpen = ref(true);
const moreTabs = [
  { key: "contact", label: "Contact Information" },
  { key: "parent", label: "Parent Information" },
  { key: "highschool", label: "High School Information" },
  { key: "bac2", label: "Bac II Information" },
];
const innerTab = ref("contact");

/** Selects */
const genderOptions = ["M", "F"];

// Sort provinces alphabetically for better UX
const provinces = computed(() => {
  return provincesData
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((province) => province.name);
});

/** Form (clone of incoming student) */
const blank = () => ({
  id_card: "",
  khmer_name: "",
  latin_name: "",
  full_name: "", // Add full_name field
  first_name: "", // Add first_name field
  last_name: "", // Add last_name field
  gender: "",
  date_of_birth: "",
  place_of_birth: "",
  is_radie: false,
  active: true,
  bio: "",
  origin: "",
  phone: "",
  email: "",
  current_address: "",
  permanent_address: "",
  father_name: "",
  father_phone: "",
  mother_name: "",
  mother_phone: "",
  guardian_name: "",
  guardian_phone: "",
  high_school: "",
  mcs_no: "",
  can_id: "",
  bac_grade: "",
  bac_from: "",
  bac_program: "",
  academic_year: props.academicYears.at(-1) ?? "",
  promotion: "",
  program: "", // Added program field for Academic Information tab
  degree: "",
  department: "",
  section: "",
  group: "",
  history: "",
  redoubles: [],
  scholarships: "",
  branch: props.branches[0] ?? "",
  photo_url: "",
  file: null,
});

const form = ref(blank());

/** hydrate form when opening / when student changes */
watch(
  () => [props.modelValue, props.student],
  () => {
    if (!props.modelValue) return;
    // deep clone props.student into form, with defaults
    const base = blank();
    const data = JSON.parse(JSON.stringify(props.student || {}));
    form.value = { ...base, ...data };
  },
  { immediate: true, deep: true }
);

/** Save / Promote */
const emitSave = () => {
  // Ensure all name fields are properly synchronized
  const formData = { ...form.value };

  // Update full_name to match khmer_name (since table displays full_name)
  if (formData.khmer_name) {
    formData.full_name = formData.khmer_name;
  }

  // Update first_name/last_name from latin_name if provided
  if (formData.latin_name) {
    const nameParts = formData.latin_name.trim().split(" ");
    if (nameParts.length >= 2) {
      formData.last_name = nameParts[0];
      formData.first_name = nameParts.slice(1).join(" ");
    }
  }

  emit("save", formData);
};
const emitPromote = () =>
  emit("promote", {
    id_card: form.value.id_card,
    promotion: form.value.promotion,
    academic_year: form.value.academic_year,
  });

/** Image preview */
const onPhotoChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  form.value.file = file;
  const reader = new FileReader();
  reader.onload = () => (form.value.photo_url = reader.result);
  reader.readAsDataURL(file);
};

/** ESC to close */
const onEsc = (ev) => {
  if (ev.key === "Escape") close();
};
onMounted(() => window.addEventListener("keydown", onEsc));
onBeforeUnmount(() => window.removeEventListener("keydown", onEsc));
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
