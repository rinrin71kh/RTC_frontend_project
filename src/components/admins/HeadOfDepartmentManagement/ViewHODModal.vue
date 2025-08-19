<template>
  <transition name="fade">
    <div v-if="modelValue" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div class="relative">

        <div class="bg-white rounded-lg max-w-3xl w-full shadow-2xl max-h-[80vh] overflow-hidden">
          <!-- Header -->
          <div class="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-3 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <h3 class="text-xl font-bold text-gray-800">Head of Department Profile</h3>
              </div>
              <div class="text-sm text-gray-500">
                View Details
              </div>
            </div>
          </div>

          <div class="flex overflow-y-auto max-h-[calc(80vh-120px)]" v-if="hod">
            <!-- Left Panel - Personal Information -->
            <div class="w-1/2 p-4 border-r border-gray-200">
              <!-- Profile Section -->
              <div class="text-center mb-4">
                <div class="w-20 h-20 mx-auto mb-3 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center border-4 border-white shadow-lg">
                  <img 
                    v-if="hod.photo_url" 
                    :src="hod.photo_url" 
                    :alt="hod.full_name"
                    class="w-full h-full object-cover rounded-full"
                  />
                  <User v-else class="text-white" :size="32" />
                </div>
                <h1 class="text-lg font-bold text-gray-900 mb-1">
                  {{ hod.full_name }}
                </h1>
                <p class="text-gray-600 text-sm">{{ hod.department }} • {{ hod.position }}</p>
              </div>

              <!-- Personal Information -->
              <div>
                <h2 class="text-md font-semibold text-gray-900 mb-3">
                  Personal Information
                </h2>
                
                <div class="space-y-2">
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Khmer Name
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.khmer_name || hod.full_name }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Latin Name
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.latin_name || 'N/A' }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Employee ID
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.employee_id || hod.id }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Date of Birth
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ formatDate(hod.date_of_birth) }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Gender
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.gender || 'N/A' }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Email Address
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.email || 'N/A' }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Telephone
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.phone || 'N/A' }}
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Origin
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.origin || 'N/A' }}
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
                      {{ hod.department }}
                    </div>
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Position
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.position }}
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Experience
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.experience_years || 0 }} years
                    </div>
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Status
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      <span 
                        class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                        :class="getStatusBadgeClass(hod.status)"
                      >
                        {{ hod.status || 'Active' }}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-3">
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Appointment Date
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ formatDate(hod.appointment_date) }}
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-3">
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Highest Qualification
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.highest_qualification || 'N/A' }}
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-3">
                  <div>
                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                      Graduate From
                    </label>
                    <div class="bg-gray-100 p-2 rounded text-sm text-gray-800">
                      {{ hod.graduate_from || 'N/A' }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Key Responsibilities Section -->
              <div v-if="hod.responsibilities && hod.responsibilities.length">
                <h3 class="text-md font-semibold text-gray-900 mb-3">Key Responsibilities</h3>
                
                <!-- Responsibilities List -->
                <div class="space-y-2">
                  <div v-for="(responsibility, index) in hod.responsibilities" :key="index" 
                       class="flex items-start py-2 px-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                    <div class="w-full">
                      <span class="text-sm text-gray-800">
                        • {{ responsibility }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Qualifications Section -->
              <div v-if="hod.qualifications && hod.qualifications.length" class="mt-4">
                <h3 class="text-md font-semibold text-gray-900 mb-3">Qualifications</h3>
                
                <!-- Qualifications List -->
                <div class="space-y-2">
                  <div v-for="(qualification, index) in hod.qualifications" :key="index" 
                       class="flex items-start py-2 px-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                    <div class="w-full">
                      <span class="text-sm text-gray-800">
                        • {{ qualification }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Default department info if no specific responsibilities/qualifications -->
              <div v-if="(!hod.responsibilities || !hod.responsibilities.length) && (!hod.qualifications || !hod.qualifications.length)">
                <h3 class="text-md font-semibold text-gray-900 mb-3">Department Leadership</h3>
                
                <!-- Default leadership info -->
                <div class="space-y-2">
                  <div class="flex items-center py-2 px-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                    <div class="w-full">
                      <span class="text-sm font-medium text-gray-800">
                        Head of {{ hod.department }} Department
                      </span>
                      <div class="text-xs text-gray-600 mt-1">
                        Leading and managing the {{ hod.department }} department operations
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="bg-gray-50 px-6 py-4 border-t border-gray-200" v-if="hod">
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
          <div v-if="!hod" class="flex items-center justify-center py-12">
            <div class="text-center text-gray-500">
              <User class="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p class="text-lg font-medium">No HOD data available</p>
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
  hod: { type: Object, default: () => null }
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

const getStatusBadgeClass = (status) => {
  const classes = {
    Active: "bg-green-100 text-green-800",
    Inactive: "bg-red-100 text-red-800",
    On_Leave: "bg-orange-100 text-orange-800",
    Suspended: "bg-red-100 text-red-800",
  };
  return classes[status] || "bg-gray-100 text-gray-800";
};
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
