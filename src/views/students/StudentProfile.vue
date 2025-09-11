<template>
  <section class="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
    <!-- Card -->
    <div class="rounded-2xl bg-gray-100 shadow-sm ring-1 ring-black/5 overflow-hidden">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 p-6">
        <img
          :src="profile.avatar || defaultAvatar"
          alt="Profile photo"
          class="h-24 w-24 rounded-full object-cover ring-2 ring-white/70 shadow"
        />
        <div class="min-w-0 flex-1">
          <h1
            class="text-2xl sm:text-3xl font-bold tracking-tight truncate"
            :title="profile.fullName"
          >
            {{ profile.fullName }}
          </h1>
          <p class="text-gray-600 mt-1 flex flex-wrap items-center gap-x-2">
            <span>{{ profile.major || '—' }}</span>
            <span class="hidden sm:inline">•</span>
            <span>{{ profile.yearText || '—' }}</span>
          </p>
        </div>
      </div>

      <!-- Body -->
      <div class="p-6 pt-0">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Personal -->
          <div class="rounded-xl bg-gray-200 p-5">
            <div class="mb-4 flex items-center gap-2">
              <span class="text-xl">👤</span>
              <h2 class="text-lg font-semibold">Personal Information</h2>
            </div>
            <div class="grid grid-cols-1 gap-4">
              <FormRow label="Full Name"      :value="profile.fullName" />
              <FormRow label="Date of Birth"  :value="profile.dob" />
              <FormRow label="Gender"         :value="profile.gender" />
              <FormRow label="Address"        :value="profile.address" />
              <FormRow label="Email Address"  :value="profile.email" />
              <FormRow label="Phone Number"   :value="profile.phone" />
            </div>
          </div>

          <!-- Academic -->
          <div class="rounded-xl bg-gray-200 p-5">
            <div class="mb-4 flex items-center gap-2">
              <span class="text-xl">🎓</span>
              <h2 class="text-lg font-semibold">Academic Information</h2>
            </div>
            <div class="grid grid-cols-1 gap-4">
              <FormRow label="ID"             :value="profile.studentId" />
              <FormRow label="Degree"         :value="profile.degree" />
              <FormRow label="Grade"          :value="profile.grade" />
              <FormRow label="Department"     :value="profile.department" />
              <FormRow label="Promotion"      :value="profile.promotion" />
              <FormRow label="Sub-Department" :value="profile.subDepartment" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'

/**
 * Props
 * You can pass a `profile` object; sensible defaults are provided for quick testing.
 */
const props = defineProps({
  profile: {
    type: Object,
    default: () => ({
      avatar: '',
      fullName: 'John Doooooooooooooe',
      major: 'Medical',
      yearText: '2nd Year Student',
      dob: '20-July-2005',
      gender: 'Male',
      address: 'St 123, NO 50Z',
      email: 'JohnDonut@gmail.com',
      phone: '011 123 123',
      studentId: 'e20211234',
      degree: 'Bachelor',
      grade: 'Year 4',
      department: 'GIC',
      promotion: '25',
      subDepartment: 'WEB'
    })
  }
})

const profile = computed(() => props.profile)

// simple fallback avatar (solid color SVG) – replace with your asset if you want
const defaultAvatar =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">
      <rect width="100%" height="100%" fill="#e5e7eb"/>
      <circle cx="128" cy="96" r="48" fill="#9ca3af"/>
      <rect x="48" y="168" width="160" height="64" rx="32" fill="#9ca3af"/>
    </svg>
  `)
</script>

<!-- Reusable read-only field -->
<script>
export default {
  components: {
    FormRow: {
      props: {
        label: { type: String, required: true },
        value: { type: [String, Number], default: '' }
      },
      template: `
        <label class="block">
          <span class="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">{{ label }}</span>
          <div
            class="w-full rounded-full bg-white px-4 py-2 text-gray-900 shadow-sm ring-1 ring-black/10
                   focus-within:ring-2 focus-within:ring-black/20">
            <input
              :value="value || '—'"
              readonly
              class="w-full bg-transparent outline-none cursor-default"
              aria-readonly="true"
            />
          </div>
        </label>
      `
    }
  }
}
</script>

<style scoped>
/* Keep long emails/addresses tidy on small screens */
input {
  text-overflow: ellipsis;
}
</style>
