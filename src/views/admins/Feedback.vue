<!-- src/components/Feedback.vue -->
<template>
  <section class="px-4 sm:px-8 lg:px-13 py-6">
    <div class="flex items-center gap-2 mb-4">
      <span class="inline-block h-3 w-3 rounded-full bg-gray-900"></span>
      <h2 class="text-lg font-semibold">Feedback</h2>
    </div>

    <div v-if="loading" class="text-sm text-gray-500 border rounded-xl p-6">
      Loading feedback…
    </div>

    <div v-else-if="items.length === 0" class="text-sm text-gray-500 border rounded-xl p-6">
      No feedback yet.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <article
        v-for="fb in items"
        :key="fb.id"
        class="rounded-xl bg-[#E3E3E3] p-4"
      >
        <div class="space-y-3">
          <div>
            <label class="block text-sm text-gray-700 mb-1">From</label>
            <input
              :value="!fb.email ? 'Anonymous' : fb.email"
              disabled
              class="w-full px-3 py-2 border bg-white border-gray-300 rounded-md"
              placeholder="Email"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-700 mb-1">Remark</label>
            <input
              :value="fb.remark ?? '—'"
              disabled
              class="w-full px-3 py-2 border bg-white border-gray-300 rounded-md"
              placeholder="Remark"
            />
          </div>
          <p v-if="fb.created_at" class="text-[11px] text-gray-500">
            {{ fb.created_at }}
          </p>
        </div>
      </article>
    </div>

    <div class="mt-4 flex gap-2">
      <button
        type="button"
        @click="reload"
        class="text-sm px-3 py-2 rounded-md border bg-white hover:bg-gray-50"
      >
        Reload
      </button>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, defineExpose } from 'vue'
import api from '@/stores/apis/axios.js'

const items = ref([])
const loading = ref(false)

/** Load from GET /locations/get_all_feedbacks (LocationCRUD style) */
async function reload() {
  loading.value = true
  try {
    // Use the endpoint and response shape from Postman
  const res = await api.get('/feedbacks/get_feedbacks')
    // Response: { feedback: { data: [...] } }
    items.value = res?.data?.feedbacks?.data ?? []
    console.log('Loaded feedback:', items.value)
  } catch (e) {
    console.error('Failed to load feedback:', e)
    items.value = []
  } finally {
    loading.value = false
  }
}

/** Append newly created item from the submit form without refetch */
function append(newItem) {
  // Normalize fields in case backend returns null email
  items.value.unshift({
    id: newItem?.id,
    email: newItem?.email ?? null,
    remark: newItem?.remark ?? '',
    created_at: newItem?.created_at ?? new Date().toISOString()
  })
}

onMounted(reload)
defineExpose({ append, reload })
</script>
