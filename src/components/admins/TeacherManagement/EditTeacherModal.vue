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
          class="w-full max-w-3xl rounded-2xl bg-white shadow-xl"
        >
          <!-- header -->
          <div class="flex items-center justify-between px-5 py-4 border-b">
            <h3 class="text-lg font-semibold">Edit Teacher</h3>
            <button class="p-2 rounded-md hover:bg-gray-100" @click="closeModal">
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- body -->
          <div class="px-6 py-5 max-h-[70vh] overflow-y-auto">
            <div class="text-center text-gray-500 py-8">
              <h3 class="text-lg font-medium mb-2">Edit Teacher Modal</h3>
              <p>Teacher editing functionality will be implemented here.</p>
              <p class="text-sm mt-2">Teacher: {{ teacher?.full_name || 'N/A' }}</p>
            </div>
          </div>

          <!-- footer -->
          <div class="px-6 py-4 border-t flex justify-end gap-2">
            <button
              class="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              @click="closeModal"
            >
              Cancel
            </button>
            <button
              class="px-4 py-2 rounded-lg bg-[#235AA6] text-white hover:bg-[#1e4a94] transition-colors"
              @click="saveChanges"
            >
              Save Changes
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
  teacher: { type: Object, default: () => ({}) },
  departments: { type: Array, default: () => [] },
  positions: { type: Array, default: () => [] }
});

// Emits
const emit = defineEmits(["update:modelValue", "save"]);

const closeModal = () => {
  emit("update:modelValue", false);
};

const saveChanges = () => {
  // Placeholder for save functionality
  emit("save", props.teacher);
  closeModal();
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
