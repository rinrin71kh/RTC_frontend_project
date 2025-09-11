<template>
  <!-- Modal Form -->
  <div class="fixed inset-0 flex items-center justify-center">
    <div class="bg-gray-100 p-6 rounded-[10px] shadow-[0px_4px_4px_#00000040] w-[700px] max-h-[100vh] overflow-y-auto">
      <!-- Header -->
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-2xl font-bold">Leave Request</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-black text-xl">✕</button>
      </div>

      <!-- Form -->
      <form @submit.prevent="submitLeaveRequest" class="space-y-4">
        <!-- Full Name + ID -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="font-semi-bold">
              ID<span class="text-red-500">*</span>
            </label>
            <input v-model="form.id" type="text" placeholder="Enter your ID" class="border p-2 rounded-[10px] w-full" required />
          </div>
          <div>
            <label class="font-semi-bold">Full name<span class="text-red-500">*</span></label>
            <input v-model="form.fullName" type="text" placeholder="Enter your Full name" class="border p-2 rounded-[10px] w-full" required />
          </div>
        </div>

        <!-- Leave Type -->
        <div>
          <label class="font-semi-bold">Leave Type <span class="text-red-500">*</span></label>
          <div class="grid grid-cols-3 gap-4 mt-2">
            <button type="button" v-for="type in leaveTypes" :key="type" @click="selectLeaveType(type)"
              :class="['leave-button', { 'bg-gray-400 text-black': form.leaveType === type }]">
              {{ type }}
            </button>
          </div>
        </div>

        <!-- Dates -->
        <div class="grid grid-cols-3 gap-4">
          <div>
            <label class="flex font-semi-bold">Start Day<span class="text-red-500">*</span></label>
            <input v-model="form.startDate" type="date" class="border p-2 rounded-[10px] w-full" @change="updateTotalDays" required />
          </div>
          <div>
            <label class="flex font-semi-bold">End Day<span class="text-red-500">*</span></label>
            <input v-model="form.endDate" type="date" class="border p-2 rounded-[10px] w-full" @change="updateTotalDays" required />
          </div>
          <div>
            <label class="flex font-semi-bold">Total Day</label>
            <input type="text" v-model="form.totalDays" placeholder="Total Days" class="border p-2 rounded-[10px] w-full" readonly />
          </div>
        </div>

        <!-- Reason -->
        <label class="text-semi-bold">Reason for Leave <span class="text-red-500">*</span></label>
        <textarea v-model="form.reason" placeholder="Please provide detail about your leave request ..." class="border p-2 rounded-[10px] w-full" required></textarea>

        <!-- Handover -->
        <label class="text-semi-bold">Handover Details</label>
        <textarea v-model="form.handover" placeholder="Describe work handover arrangements or coverage plans ..." class="border p-2 rounded-[10px] w-full"></textarea>

        <!-- Emergency Contact -->
        <label class="text-semi-bold">Emergency Contact <span class="text-red-500">*</span></label>
        <input v-model="form.emergencyContact" type="text" placeholder="Emergency Contact Information" class="border p-2 rounded-[10px] w-full" required />

        <!-- File Upload -->
        <div>
          <label class="font-semi-bold">Supporting Documents</label>
          <div class="border-2 border-dashed border-gray-300 rounded-[10px] p-3 text-center cursor-pointer hover:border-blue-500 transition" @click="$refs.fileInput.click()">
            <p class="text-gray-500">Drag & Drop your file here</p>
            <input ref="fileInput" type="file" class="hidden" @change="handleFileUpload" />
          </div>
          <div v-if="form.fileName" class="mt-2 text-sm text-gray-700">
            Selected: {{ form.fileName }}
          </div>
        </div>

        <!-- Submit -->
        <div class="flex justify-center mt-6">
          <button type="submit" class="bg-blue-500 text-white px-6 py-2 rounded-[10px] w-[250px] hover:bg-blue-500 transition">
            Submit Leave Request
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive } from "vue";

const emit = defineEmits(['close', 'submit'])

const leaveTypes = ['Annual Leave','Sick Leave','Personal Leave','Emergency','Maternity','Other']

const form = reactive({
  fullName: '',
  id: '',
  department: '',
  section: '',
  leaveType: '',
  startDate: '',
  endDate: '',
  totalDays: '',
  reason: '',
  handover: '',
  emergencyContact: '',
  fileName: ''
})

// File upload
const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (file) form.fileName = file.name
}

// Select leave type
const selectLeaveType = (type) => form.leaveType = type

// Update total days
const updateTotalDays = () => {
  if (!form.startDate || !form.endDate) return
  const start = new Date(form.startDate)
  const end = new Date(form.endDate)
  const diff = Math.ceil((end - start) / (1000*3600*24)) + 1
  form.totalDays = diff
}

// Submit leave request
const submitLeaveRequest = () => {
  updateTotalDays()
  const leaveData = {
    type: form.leaveType,
    start: form.startDate,
    end: form.endDate,
    totalDays: form.totalDays,
    submit: new Date().toISOString().slice(0,10),
    status: 'Pending'
  }
  emit('submit', leaveData)
  emit('close')
  // reset form
  Object.keys(form).forEach(key => form[key] = '')
}
</script>

<style scoped>
.leave-button {
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  border: 1px solid #d1d5db;
  transition: background-color 0.2s ease;
  cursor: pointer;
}
.leave-button:hover {
  background-color: rgba(37, 99, 235, 0.1);
}
</style>
