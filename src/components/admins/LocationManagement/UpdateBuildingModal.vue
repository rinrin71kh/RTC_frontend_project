<!-- UpdateBuildingModal.vue -->
<template>
  <transition name="fade">
    <div v-if="open" class="fixed inset-0 z-50">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/40" @click="close"></div>

      <!-- Dialog -->
      <div class="absolute inset-0 flex items-center justify-center p-4">
        <div class="w-full max-w-lg rounded-2xl bg-white shadow-xl">
          <!-- Header -->
          <div class="flex items-center justify-between px-5 py-4 border-b">
            <h2 class="text-lg font-semibold">
              {{ isEdit ? $t('edit_building') : $t('add_building') }}
            </h2>
            <button
              class="rounded p-1 hover:bg-gray-100"
              @click="close"
              aria-label="Close"
            >✕</button>
          </div>

          <!-- Body -->
          <div class="px-5 py-4 space-y-3">
            <label class="block text-sm font-medium text-gray-700">
              {{ $t("building_name") }}
              <input
                v-model.trim="localForm.name"
                type="text"
                :placeholder="placeholder"
                class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>

            <p v-if="nameError" class="text-sm text-red-600">{{$t('building_name_required')}}</p>
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-end gap-3 px-5 py-4 border-t">
            <button
              v-if="isEdit"
              class="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
              type="button"
              @click="close"
            >
              {{$t('cancel')}}
            </button>
            <button
              class="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              type="button"
              :disabled="submitting || !canSubmit"
              @click="onSubmit"
            >
              {{ isEdit ? $t('save') : $t('create') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed, reactive, watch } from "vue";

const props = defineProps({
  mode: { type: String, default: "create" }, // "create" or "edit"
  open: { type: Boolean, default: false },   // v-model:open
  initial: { type: Object, default: () => ({ name: "" }) },
  submitting: { type: Boolean, default: false },
  placeholder: { type: String, default: "Enter Department Code" }
});

const emit = defineEmits(["update:open", "submit"]);

const isEdit = computed(() => props.mode === "edit");
const placeholder = computed(() => props.placeholder);

const localForm = reactive({
  name: props.initial?.name || ""
});

// reset when `initial` changes
watch(
  () => props.initial,
  (val) => {
    localForm.name = val?.name || "";
  },
  { deep: true }
);

const nameError = computed(() =>
  !localForm.name.trim() ? "Building name is required." : ""
);

const canSubmit = computed(() => !nameError.value);

function close() {
  emit("update:open", false);
}

function onSubmit() {
  if (!canSubmit.value) return;
  emit("submit", { name: localForm.name.trim(), mode: props.mode });
}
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
