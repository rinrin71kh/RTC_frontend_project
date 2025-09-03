<template>
  <transition name="fade">
    <div
      v-if="modelValue"
      class="fixed inset-0 bg-black/40 grid place-items-center justify-center z-50 p-3 sm:p-4"
    >
      
        <!-- Modal -->
        <div
          role="dialog"
          aria-modal="true"
          class="bg-white rounded-xl w-full mx-auto shadow-2xl overflow-hidden
                 max-w-full sm:max-w-2xl md:max-w-3xl lg:max-w-5xl xl:max-w-6xl
                 flex flex-col
                 max-h-[90vh] md:max-h-[80vh]"
        >
          <!-- Header -->
          <div class="bg-white px-4 sm:px-6 py-3 border-b border-gray-200 relative">
            <div class="flex items-end gap-1">
              <div class="flex items-center gap-3">
                <h3 class="text-lg sm:text-xl font-bold text-gray-800">Teacher Profile</h3>
              </div>
              <div class="text-xs sm:text-sm text-gray-500">
                View Details
              </div>
            </div>
            <button
              @click="closeModal"
              aria-label="Close"
              class="absolute top-2 right-2 p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300"
            >
              <X class="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <!-- Body -->
          <div class="flex-1 overflow-y-auto" v-if="teacher">
            <div class="flex flex-col md:flex-row">
              <!-- Left Panel - Personal Information -->
              <div class="w-full md:w-1/2 p-4 border-b md:border-b-0 md:border-r border-gray-200">
                <!-- Profile Section -->
                <div class="text-center mb-4">
                  <div
                    class="mx-auto mb-3 rounded-lg flex items-center justify-center border-4 border-white shadow-lg
                           w-28 h-36 sm:w-32 sm:h-40 md:w-36 md:h-44"
                  >
                    <img
                      v-if="teacher.photo_url"
                      :src="teacher.photo_url"
                      :alt="teacher.full_name"
                      class="w-full h-full rounded-lg object-cover"
                    />
                    <User v-else class="text-gray-300" :size="32" />
                  </div>
                  <h1 class="text-base sm:text-lg font-bold text-gray-900 mb-1">
                    {{ teacher.full_name }}
                  </h1>
                  <p class="text-gray-600 text-xs sm:text-sm">
                    {{ teacher.program }} • {{ teacher.department }}
                  </p>
                </div>

                <!-- Personal Information -->
                <div>
                  <h2 class="text-sm sm:text-md font-semibold text-gray-900 mb-3">
                    Personal Information
                  </h2>

                  <div class="space-y-2">
                    <div>
                      <label class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                        Teacher ID
                      </label>
                      <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                        {{ teacher.id }}
                      </div>
                    </div>

                    <div>
                      <label class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                        Latin Name
                      </label>
                      <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                        {{ teacher.latin_name }}
                      </div>
                    </div>

                    <div>
                      <label class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                        Date of Birth
                      </label>
                      <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                        {{ formatDate(teacher.date_of_birth) }}
                      </div>
                    </div>

                    <div>
                      <label class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                        Gender
                      </label>
                      <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                        {{ teacher.gender === 'M' ? 'Male' : 'Female' }}
                      </div>
                    </div>

                    <div>
                      <label class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                        Email Address
                      </label>
                      <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                        {{ teacher.email || 'N/A' }}
                      </div>
                    </div>

                    <div>
                      <label class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                        Telephone
                      </label>
                      <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                        {{ teacher.phone || 'N/A' }}
                      </div>
                    </div>

                    <div>
                      <label class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                        Address
                      </label>
                      <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                        {{ teacher.current_address }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right Panel - Professional Information -->
              <div class="w-full md:w-1/2 p-4">
                <h2 class="text-sm sm:text-md font-semibold text-gray-900 mb-3">
                  Professional Information
                </h2>

                <!-- Professional Details -->
                <div class="space-y-2 mb-4">
                  <div class="flex flex-col sm:flex-row gap-3">
                    <div class="flex-1 min-w-0">
                      <label class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                        Program
                      </label>
                      <div class="bg-gray-100 p-2 rounded text-sm text-gray-800 whitespace-nowrap overflow-hidden text-ellipsis">
                        {{ teacher.program }}
                      </div>
                    </div>
                    <div class="flex-1 min-w-0">
                      <label class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                        Department
                      </label>
                      <div class="bg-gray-100 p-2 rounded text-sm text-gray-800 whitespace-nowrap overflow-hidden text-ellipsis">
                        {{ teacher.department }}
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Courses Section -->
                <div v-if="teacher.courses_taught && teacher.courses_taught.length">
                  <h3 class="text-sm sm:text-md font-semibold text-gray-900 mb-3">Courses Taught</h3>

                  <!-- Table Header -->
                  <div class="flex mb-3 pb-2 border-b border-gray-200">
                    <div class="w-2/3">
                      <span class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Subject
                      </span>
                    </div>
                    <div class="w-1/3 text-right">
                      <span class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Experience
                      </span>
                    </div>
                  </div>

                  <!-- Courses List -->
                  <div class="space-y-2">
                    <div
                      v-for="(course, index) in teacher.courses_taught"
                      :key="index"
                      class="flex items-center py-2 px-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors"
                    >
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
                  <h3 class="text-sm sm:text-md font-semibold text-gray-900 mb-3">Teaching Areas</h3>

                  <!-- Table Header -->
                  <div class="flex mb-3 pb-2 border-b border-gray-200">
                    <div class="w-2/3">
                      <span class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Department
                      </span>
                    </div>
                    <div class="w-1/3 text-right">
                      <span class="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wide">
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
          </div>

          <!-- No data state -->
          <div v-else class="flex-1 flex items-center justify-center py-12">
            <div class="text-center text-gray-500">
              <User class="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p class="text-lg font-medium">No teacher data available</p>
              <p class="text-sm text-gray-400 mt-1">Please try again or contact support</p>
            </div>
          </div>

          <!-- Footer -->
          <div class="bg-gray-50 px-4 sm:px-6 py-3 border-t border-gray-200">
            <div class="flex items-center justify-between">
              <div class="text-[10px] sm:text-xs text-gray-500">
                Last updated: {{ new Date().toLocaleDateString() }}
              </div>
              <div class="flex gap-2 sm:gap-3">
                <button
                  @click="closeModal"
                  class="px-4 sm:px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>

        </div>
        <!-- /Modal -->
      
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
