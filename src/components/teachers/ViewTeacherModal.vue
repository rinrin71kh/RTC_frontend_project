<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 z-50">
      <!-- backdrop -->
      <div class="absolute inset-0 bg-black/40" @click="closeModal"></div>

      <!-- dialog -->
      <div class="absolute inset-0 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          class="w-full max-w-4xl rounded-2xl bg-white shadow-xl"
        >
          <!-- header -->
          <div class="flex items-center justify-between px-5 py-4 border-b">
            <h3 class="text-lg font-semibold">Teacher Details</h3>
            <button class="p-2 rounded-md hover:bg-gray-100" @click="closeModal">
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- body -->
          <div class="px-6 py-5 max-h-[70vh] overflow-y-auto">
            <div v-if="teacher" class="space-y-6">
              <!-- Teacher Photo and Basic Info -->
              <div class="flex items-start gap-6">
                <div class="flex-shrink-0">
                  <div class="w-32 h-40 bg-gray-200 rounded-lg flex items-center justify-center">
                    <img 
                      v-if="teacher.photo_url" 
                      :src="teacher.photo_url" 
                      :alt="teacher.full_name"
                      class="w-full h-full object-cover rounded-lg"
                    />
                    <div v-else class="text-4xl text-gray-400">
                      {{ getInitials(teacher.full_name) }}
                    </div>
                  </div>
                </div>
                <div class="flex-1">
                  <h2 class="text-2xl font-bold text-gray-900 mb-2">{{ teacher.full_name }}</h2>
                  <p class="text-lg text-gray-600 mb-1">{{ teacher.latin_name }}</p>
                  <div class="space-y-2">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-medium text-gray-500">Position:</span>
                      <span class="text-sm text-gray-900">{{ teacher.position }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-medium text-gray-500">Department:</span>
                      <span class="text-sm text-gray-900">{{ teacher.department }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-medium text-gray-500">Status:</span>
                      <span
                        :class="[
                          'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                          teacher.status === 'Active'
                            ? 'bg-green-100 text-green-800'
                            : teacher.status === 'Inactive'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        ]"
                      >
                        {{ teacher.status }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Contact Information -->
              <div>
                <h3 class="text-lg font-semibold text-gray-900 mb-3">Contact Information</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span class="text-sm font-medium text-gray-500">Email:</span>
                    <p class="text-sm text-gray-900">{{ teacher.email || 'N/A' }}</p>
                  </div>
                  <div>
                    <span class="text-sm font-medium text-gray-500">Phone:</span>
                    <p class="text-sm text-gray-900">{{ teacher.phone || 'N/A' }}</p>
                  </div>
                  <div>
                    <span class="text-sm font-medium text-gray-500">Gender:</span>
                    <p class="text-sm text-gray-900">{{ teacher.gender === 'M' ? 'Male' : 'Female' }}</p>
                  </div>
                  <div>
                    <span class="text-sm font-medium text-gray-500">Date of Birth:</span>
                    <p class="text-sm text-gray-900">{{ formatDate(teacher.date_of_birth) }}</p>
                  </div>
                </div>
              </div>

              <!-- Professional Information -->
              <div>
                <h3 class="text-lg font-semibold text-gray-900 mb-3">Professional Information</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span class="text-sm font-medium text-gray-500">Hire Date:</span>
                    <p class="text-sm text-gray-900">{{ formatDate(teacher.hire_date) }}</p>
                  </div>
                  <div>
                    <span class="text-sm font-medium text-gray-500">Experience:</span>
                    <p class="text-sm text-gray-900">{{ teacher.experience_years || 0 }} years</p>
                  </div>
                  <div>
                    <span class="text-sm font-medium text-gray-500">Teacher ID:</span>
                    <p class="text-sm text-gray-900">{{ teacher.id }}</p>
                  </div>
                </div>
              </div>

              <!-- Additional Information -->
              <div v-if="teacher.qualifications || teacher.courses_taught">
                <h3 class="text-lg font-semibold text-gray-900 mb-3">Additional Information</h3>
                <div class="space-y-4">
                  <div v-if="teacher.qualifications && teacher.qualifications.length">
                    <span class="text-sm font-medium text-gray-500">Qualifications:</span>
                    <ul class="list-disc list-inside text-sm text-gray-900 mt-1">
                      <li v-for="qualification in teacher.qualifications" :key="qualification">
                        {{ qualification }}
                      </li>
                    </ul>
                  </div>
                  <div v-if="teacher.courses_taught && teacher.courses_taught.length">
                    <span class="text-sm font-medium text-gray-500">Courses Taught:</span>
                    <div class="flex flex-wrap gap-2 mt-1">
                      <span 
                        v-for="course in teacher.courses_taught" 
                        :key="course"
                        class="inline-flex px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                      >
                        {{ course }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="text-center text-gray-500 py-8">
              <p>No teacher data available</p>
            </div>
          </div>

          <!-- footer -->
          <div class="px-6 py-4 border-t flex justify-end">
            <button
              class="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              @click="closeModal"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { X } from "lucide-vue-next";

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

const getInitials = (name) => {
  if (!name) return 'T'
  const parts = name.split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return name[0].toUpperCase()
}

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
