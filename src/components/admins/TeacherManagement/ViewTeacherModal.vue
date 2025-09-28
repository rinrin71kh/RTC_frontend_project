<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div class="relative">

        <div class="bg-white rounded-lg max-w-6xl w-full shadow-2xl max-h-[80vh] overflow-hidden">
          <!-- Header -->
          <div class="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-3 border-b border-gray-200">
            
             <!-- Close button -->
            <button
              @click="closeModal"
              aria-label="Close"
              class="absolute top-3 right-3 p-2 rounded-full hover:bg-white/70 text-gray-600 hover:text-gray-800 transition"
            >
              <X class="w-5 h-5" />
            </button>

            <div class="flex items-end gap-1">
              <div class="flex items-center gap-3">
                <h3 class="text-xl font-bold text-gray-800">Teacher Profile</h3>
              </div>
              <div class="text-sm text-gray-500">
                View Details
              </div>
            </div>
          </div>

          <div class="flex overflow-y-auto max-h-[calc(80vh-120px)]" v-if="teacher">
            <!-- Left Panel - Personal Information -->
            <div class="w-1/2 p-4 border-r border-gray-200">
              <!-- Profile Section -->
              <div class="text-center mb-4">
                <div class="w-30 h-38 mx-auto mb-3 rounded-lg flex items-center justify-center border-4 border-white shadow-lg">
                  <img 
                    v-if="teacher.photo_url || teacher.profile_picture || teacher.user_detail?.profile_picture"
                    :src="`https://ccunlms.com/api_smis_hospital/storage/${teacher.profile_picture || teacher.photo_url || teacher.user_detail?.profile_picture}`"
                    :alt="teacher.full_name || teacher.latin_name"
                    class="w-full h-full rounded-lg object-cover"
                  />
                  <User v-else class="text-white" :size="32" />
                </div>
                <h1 class="text-lg font-bold text-gray-900 mb-1">
                  {{ teacher.full_name }}
                </h1>
                <p class="text-gray-600 text-sm">{{ teacher.department }} • {{ teacher.position }}</p>
              </div>

              <!-- Personal Information -->
              <div>
                <h2 class="text-md font-semibold text-gray-900 mb-3">
                  Personal Information
                </h2>
                
                <div class="space-y-2">
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Full Name
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ teacher.full_name }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Latin Name
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ teacher.latin_name }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Teacher ID
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ teacher.id_card }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Date of Birth
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ formatDate(teacher.date_of_birth) }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Gender
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ teacher.gender === 'M' ? 'Male' : 'Female' }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Email Address
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ teacher.email || 'N/A' }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Telephone
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ teacher.phone || 'N/A' }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Panel - Professional Information -->
            <div class="w-1/2 p-4">
              <h2 class="text-md font-semibold text-gray-900 mb-3">
                Professional Information
              </h2>

              <!-- Professional Details -->
              <div class="space-y-2 mb-4">
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Department
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ teacher.department }}
                    </div>
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Program
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ programLabel(teacher) }}
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-3">
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Experience
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ teacher.experience_years || 0 }} years
                    </div>
                  </div>
                </div>
              </div>

              <!-- Subjects/Courses Section -->
              <div v-if="teacher.courses_taught && teacher.courses_taught.length">
                <h3 class="text-md font-semibold text-gray-900 mb-3">Courses Taught</h3>
                
                <!-- Table Header -->
                <div class="flex mb-3 pb-2 border-b border-gray-200">
                  <div class="w-2/3">
                    <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Subject
                    </span>
                  </div>
                  <div class="w-1/3 text-right">
                    <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Experience
                    </span>
                  </div>
                </div>

                <!-- Courses List -->
                <div class="space-y-2">
                  <div v-for="(course, index) in teacher.courses_taught" :key="index" 
                       class="flex items-center py-2 px-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                    <div class="w-2/3">
                      <span class="text-sm font-medium text-gray-800">
                        {{ course }}
                      </span>
                    </div>
                    <div class="w-1/3 text-right">
                      <span class="text-sm text-gray-600">
                        {{ teacher.experience_years || 0 }} years
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Default subjects if no courses_taught -->
              <div v-else>
                <h3 class="text-md font-semibold text-gray-900 mb-3">Teaching Areas</h3>
                
                <!-- Table Header -->
                <div class="flex mb-3 pb-2 border-b border-gray-200">
                  <div class="w-2/3">
                    <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Department
                    </span>
                  </div>
                  <div class="w-1/3 text-right">
                    <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Experience
                    </span>
                  </div>
                </div>

                <!-- Default teaching area -->
                <div class="space-y-2">
                  <div class="flex items-center py-2 px-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                    <div class="w-2/3">
                      <span class="text-sm font-medium text-gray-800">
                        {{ teacher.department }}
                      </span>
                    </div>
                    <div class="w-1/3 text-right">
                      <span class="text-sm text-gray-600">
                        {{ teacher.experience_years || 0 }} years
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="bg-gray-50 px-6 py-4 border-t border-gray-200" v-if="teacher">
            <div class="flex items-center justify-between">
              <div class="text-xs text-gray-500">
                Last updated: {{ new Date().toLocaleDateString() }}
              </div>
              <div class="flex gap-3">
                <button
                  @click="closeModal"
                  class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>

          <!-- No data state -->
          <div v-if="!teacher" class="flex items-center justify-center py-12">
            <div class="text-center text-gray-500">
              <User class="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p class="text-lg font-medium">No teacher data available</p>
              <p class="text-sm text-gray-400 mt-1">Please try again or contact support</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { X, User } from "lucide-vue-next";

// Props
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  teacher: { type: Object, default: () => null }
});

// Emits
const emit = defineEmits(["update:modelValue"]);

const closeModal = () => {
  emit("update:modelValue", false);
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const programLabel = (t) =>
  t?.program_name || t?.program?.name || t?.program || 'N/A';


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
