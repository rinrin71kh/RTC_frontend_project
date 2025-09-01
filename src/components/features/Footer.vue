<template>
  <footer class="flex flex-col lg:flex-row items-start lg:items-end bg-[#E3E3E3] py-5 px-4 sm:px-8 lg:px-13 gap-6 lg:gap-3 justify-between">
    <!-- Contact Form Section -->
    <div class="w-full lg:w-fit px-0 sm:px-4 lg:px-8">
      <div>
        <div class="flex flex-col gap-1 mb-6">
          <h1
            :class="[
              'text-xl sm:text-2xl font-bold text-gray-900',
              locale === 'kh' ? 'khmer-text' : '',
            ]"
          >
            {{ t("contact_here") }}
          </h1>
          <p
            :class="[
              'text-xs text-[#74828F]',
              locale === 'kh' ? 'khmer-text' : '',
            ]"
          >
            {{ t("feedback_more_info") }}
          </p>
        </div>

        <form @submit.prevent="submitForm" class="space-y-4">
          <!-- Email Address Field -->
          <div>
            <label
              for="email"
              :class="[
                'block text-sm font-medium text-gray-700 mb-1',
                locale === 'kh' ? 'khmer-text' : '',
              ]"
            >
              {{ t("email_address") }}
            </label>
            <input
              id="email"
              v-model="formData.email"
              type="email"
              :placeholder="t('enter_email_address')"
              :class="[
                'w-full sm:w-80 md:w-96 lg:w-125 px-3 py-2 border bg-white border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                locale === 'kh' ? 'khmer-text' : ''
              ]"
            />
          </div>

          <!-- Add Remark Field -->
          <div>
            <label
              for="remark"
              :class="[
                'block text-sm font-medium text-gray-700 mb-1',
                locale === 'kh' ? 'khmer-text' : '',
              ]"
            >
              {{ t("add_remark") }} <span class="text-red-500">*</span>
            </label>
            <textarea
              id="remark"
              v-model="formData.remark"
              :placeholder="t('enter_remark_here')"
              rows="4"
              :class="[
                'w-full sm:w-80 md:w-96 lg:w-125 px-3 py-2 border bg-white border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none',
                locale === 'kh' ? 'khmer-text' : ''
              ]"
              required
            ></textarea>
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :class="[
              'w-full sm:w-fit bg-[#235AA6] text-white py-3 px-6 rounded-md font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors',
              locale === 'kh' ? 'khmer-text' : '',
            ]"
          >
            {{ t("submit_here") }}
          </button>
        </form>
      </div>
    </div>

    <!-- Copyright Section -->
    <div class="text-center lg:text-right w-full lg:w-auto">
      <p class="text-sm text-gray-600">
        Copyright © 2025 RTC | Battambang. All rights reserved.
      </p>
    </div>
  </footer>
</template>


<script setup>
import { ref } from 'vue'
import api from '@/stores/apis/axios.js'
import { useI18n } from 'vue-i18n'
const {t, locale} = useI18n()

// Form data reactive object
const formData = ref({
    email: '',
    remark: ''
})

const submitting = ref(false)

// Submit form function
const submitForm = async () => {
    if (!formData.value.remark.trim()) {
        alert('Please enter a remark before submitting.')
        return
    }
    submitting.value = true
    try {
        // POST to backend
        const res = await api.post('/feedbacks/submit_feedback', {
            email: formData.value.email,
            remark: formData.value.remark
        })
        // Success: show message
        alert('Thank you for your feedback! We will get back to you soon.')
        // Optionally emit event for parent to reload/append
        // this.$emit('feedback-submitted', res.data)
        // Reset form
        formData.value.email = ''
        formData.value.remark = ''
    } catch (e) {
        // Error: show message
        let msg = e?.response?.data?.message || 'Failed to submit feedback. Please try again.'
        alert(msg)
        console.error('Feedback submit error:', e)
    } finally {
        submitting.value = false
    }
}
</script>