<!-- src/components/Feedback.vue -->
<template>
  <section class="px-4 sm:px-8 lg:px-13 py-6">
    <div class="flex items-center gap-2 mb-4">
      <Newspaper />
      <h2 class="text-xl font-semibold">Feedback</h2>
    </div>

    <div v-if="loading" class="text-sm text-gray-500 border rounded-xl p-6">
      Loading feedback…
    </div>

    <div v-else-if="items.length === 0" class="text-sm text-gray-500 border rounded-xl p-6">
      No feedback yet.
    </div>

    <div v-else>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <article
          v-for="fb in pagedItems"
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
              <textarea
                :value="fb.remark ?? '—'"
                readonly
                rows="3"
                class="w-full px-3 py-2 border bg-white border-gray-300 rounded-md resize-none overflow-auto"
                placeholder="Remark"
              />
            </div>
            <p v-if="fb.created_at" class="text-[11px] text-gray-500">
              {{ fb.created_at }}
            </p>
          </div>
        </article>
      </div>
      <div class="mt-4 flex flex-col sm:flex-row gap-2 items-center justify-between">
        <button
          type="button"
          @click="reload"
          class="text-sm px-3 py-2 rounded-md border bg-white hover:bg-gray-50"
        >
          Reload
        </button>
        <Pagination
          v-if="totalPages > 1"
          :current-page="currentPage"
          :total-items="items.length"
          :page-size="pageSize"
          :show-page-size-selector="false"
          @update:currentPage="currentPage = $event"
        />
      </div>
    </div>
  </section>
</template>


<script setup>
import { ref, computed, onMounted, defineExpose } from 'vue'
import api from '@/stores/apis/axios.js'
import { Newspaper } from 'lucide-vue-next'
import Pagination from '@/components/features/Pagination.vue'


const items = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = 6
const totalPages = computed(() => Math.max(1, Math.ceil(items.value.length / pageSize)))
const pagedItems = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return items.value.slice(start, start + pageSize)
})

/** Load from GET /locations/get_all_feedbacks (LocationCRUD style) */
async function reload() {
  loading.value = true
  try {
    // Use the endpoint and response shape from Postman
    const res = await api.get('/feedbacks/get_feedbacks')
    // Response: { feedback: { data: [...] } }
    items.value = res?.data?.feedbacks?.data ?? []
    // Reset to first page on reload
    currentPage.value = 1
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
  // Optionally, go to first page to show new feedback
  currentPage.value = 1
}

onMounted(reload)
defineExpose({ append, reload })
</script>
