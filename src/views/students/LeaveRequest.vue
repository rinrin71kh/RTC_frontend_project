<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- Modal Form -->
    <div 
      v-if="showForm"
      class="fixed inset-0 flex items-center justify-center ">

      <div class="bg-gray-100 p-6 rounded-[10px] shadow-[0px_4px_4px_#00000040] w-[700px] max-h-[100vh] overflow-y-auto">
        <!-- Header -->
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-bold">Leave Request</h2>
          <button @click="showForm = false" class="text-gray-500 hover:text-black text-xl">✕</button>
        </div>

        <!-- Form -->
        <form @submit.prevent="submitLeaveRequest" class="space-y-4">
          <!-- Full Name + ID -->
          <div class="grid grid-cols-2 gap-4">
            <div>
            <label class="font-semi-bold">Full name<span class="text-red-500">*</span></label>
            <input 
              v-model="form.fullName" 
              type="text" 
              placeholder="Enter your Full name" 
              class="border p-2 rounded-[10px] w-full"
              required 
            />
            </div>
            
            <div>
              <label class="font-semi-bold">
                ID<span class="text-red-500">*</span>
              </label>
              <input 
                v-model="form.id" 
                type="text" 
                placeholder="Enter your ID" 
                class="border p-2 rounded-[10px] w-full" 
                required 
              />
            </div>
          </div>

          <!-- Department + Section -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="flex font-semi-bold">Department<span class="text-red-500">*</span></label>
              <select v-model="form.department" class="border p-2 rounded-[10px] w-full" required>
              <option disabled value="">Choose your Department</option>
              <option>HR</option>
              <option>IT</option>
            </select>
            </div>
            <div>
            <label class="flex font-semi-bold">Section<span class="text-red-500">*</span></label>
              <select v-model="form.section" class="border p-2 rounded-[10px] w-full" required>
              <option disabled value="">Choose your Section</option>
              <option>Finance</option>
              <option>Support</option>
            </select>
          </div>
          </div>

          <!-- Leave Type -->
<div>
  <label class="font-semi-bold">Leave Type <span class="text-red-500">*</span></label>
  <div class="flex flex-wrap gap-2 mt-2">
    <button 
      type="button" 
      @click="selectLeaveType('Annual Leave')" 
      :class="['leave-button', { 'bg-gray-400 text-black': form.leaveType === 'Annual Leave' }]"
    >
      Annual Leave
    </button>
    <button 
      type="button" 
      @click="selectLeaveType('Sick Leave')" 
      :class="['leave-button', { 'bg-gray-400 text-black': form.leaveType === 'Sick Leave' }]"
    >
      Sick Leave
    </button>
    <button 
      type="button" 
      @click="selectLeaveType('Personal Leave')" 
      :class="['leave-button', { 'bg-gray-400 text-black': form.leaveType === 'Personal Leave' }]"
    >
      Personal Leave
    </button>
    <button 
      type="button" 
      @click="selectLeaveType('Emergency')" 
      :class="['leave-button', { 'bg-gray-400 text-black': form.leaveType === 'Emergency' }]"
    >
      Emergency
    </button>
    <button 
      type="button" 
      @click="selectLeaveType('Maternity')" 
      :class="['leave-button', { 'bg-gray-400 text-black': form.leaveType === 'Maternity' }]"
    >
      Maternity
    </button>
    <button 
      type="button" 
      @click="selectLeaveType('Other')" 
      :class="['leave-button', { 'bg-gray-400 text-black': form.leaveType === 'Other' }]"
    >
      Other
    </button>
  </div>
</div>

          <!-- Start Date, End Date, Total Days -->
          <div class="grid grid-cols-3 gap-4">
            <div>
            <label class="flex font-semi-bold">Start Day<span class="text-red-500">*</span></label>
            <input v-model="form.startDate" type="date" class="border p-2 rounded-[10px] w-full" required />
            </div>
            <div>
            <label class="flex font-semi-bold">End Day<span class="text-red-500">*</span></label>
            <input v-model="form.endDate" type="date" class="border p-2 rounded-[10px] w-full" required />
            </div>
            <div>
            <label class="flex font-semi-bold">Total Day</label>
            <input type="text" v-model="form.totalDays" placeholder="Total Days" class="border p-2 rounded-[10px] w-full" readonly />
            </div>
          </div>

          <!-- Reason -->
           <label class="text-semi-bold">Reason for Leave <span class="text-red-500">*</span></label>
          <textarea v-model="form.reason" placeholder="Please provide detail about your leave request ..." class="border p-2 rounded-[10px] w-full"></textarea>

          <!-- Handover -->
           <label class="text-semi-bold">Handover Details</label>
          <textarea v-model="form.handover" placeholder="Describe work handover arrangements or coverage plans ... " class="border p-2 rounded-[10px] w-full"></textarea>

          <!-- Emergency Contact -->
           <label class="text-semi-bold">Emergency Contact <span class="text-red-500">*</span></label>
          <input v-model="form.emergencyContact" type="text" placeholder="Emergency Contact Information" class="border p-2 rounded-[10px] w-full" required />

          <!-- File Upload -->
          <div>
          <label class="font-semi-bold">Supporting Documents</label>
          <div
            class="border-2 border-dashed border-gray-300 rounded-[10px] p-3 text-center cursor-pointer hover:border-blue-500 transition"
            @click="$refs.fileInput.click()"
          >
            <p class="text-gray-500">Drag & Drop your file here</p>
            <input 
              ref="fileInput"
              type="file" 
              class="hidden" 
              @change="handleFileUpload"
            />
          </div>
          <div v-if="form.fileName" class="mt-2 text-sm text-gray-700">
            Selected: {{ form.fileName }}
          </div>
        </div>

          <!-- Submit Button -->
          <div class="flex justify-center mt-6">
          <button 
            type="submit" 
            class="bg-blue-500 text-white px-6 py-2 rounded-[10px] w-[250px] hover:bg-blue-500 transition"
          >
            Submit Leave Request
          </button>
        </div>
        </form>
      </div>
    </div>

    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold">My Leave Request</h1>
        <p class="text-gray-500">Track and manage leave applications</p>
      </div>
      <button 
        @click="showForm = true"
        class="font-bold bg-[#235AA6] text-white px-4 py-2 rounded-[10px]"
      >
        + Add Leave Request
      </button>
    </div>

    <!-- Status Cards -->
    <div class="flex flex-wrap justify-center text-center gap-8 mb-6">
      <div class="flex flex-col w-[250px] items-center justify-center gap-2.5 px-[50px] py-5 bg-white rounded-[10px] max-sm:w-40 border-t-[3px] border-blue-500 shadow-[0px_4px_4px_#00000040]">
        <div class="font-normal text-blue text-base">Total Request</div>
        <div class="font-bold text-blue-500 text-xl">{{ stats.total }}</div>
      </div>
      
      <div class="flex flex-col w-[250px] items-center justify-center gap-2.5 px-[50px] py-5 bg-white rounded-[10px] max-sm:w-40 border-t-[3px] border-green-500 shadow-[0px_4px_4px_#00000040]">
        <div class="font-normal text-blue text-base">Approved</div>
        <div class="font-bold text-green-500 text-xl">{{ stats.approved }}</div>
      </div>

      <div class="flex flex-col w-[250px] items-center justify-center gap-2.5 px-[50px] py-5 bg-white rounded-[10px] max-sm:w-40 border-t-[3px] border-red-500 shadow-[0px_4px_4px_#00000040]">
        <div class="font-normal text-blue text-base">Rejected</div>
        <div class="font-bold text-red-500 text-xl">{{ stats.rejected }}</div>
      </div>
      
      <div class="flex flex-col w-[250px] items-center justify-center gap-2.5 px-[50px] py-5 bg-white rounded-[10px] max-sm:w-40 border-t-[3px] border-yellow-500 shadow-[0px_4px_4px_#00000040]">
        <div class="font-normal text-blue text-base">Pending</div>
        <div class="font-bold text-yellow-500 text-xl">{{ stats.pending }}</div>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded shadow-lg overflow-x-auto">
      <table class="min-w-full border-collapse">
        <thead>
          <tr class="bg-gray-300 border-b">
            <th class="p-3 text-center">Leave Type</th>
            <th class="p-3 text-center">Start Date</th>
            <th class="p-3 text-center">End Date</th>
            <th class="p-3 text-center">Total Day</th>
            <th class="p-3 text-center">Submit Date</th>
            <th class="p-3 text-center">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(leave, index) in leaves" :key="index" class="border-b hover:bg-gray-50">
            <td class="p-3 text-center">{{ leave.type }}</td>
            <td class="p-3 text-center">{{ leave.start }}</td>
            <td class="p-3 text-center">{{ leave.end }}</td>
            <td class="p-3 text-center">{{ String(leave.totalDays).padStart(2, '0') }}</td>
            <td class="p-3 text-center">{{ leave.submit }}</td>
            <td class="p-3 text-center"> 
              <span
                class="inline-flex items-center justify-center px-3 py-1 rounded-md text-sm w-24"
                :class="{
                  'bg-green-500 text-white px-2 py-2 rounded-md text-sm': leave.status === 'Approved',
                  'bg-yellow-500 text-white px-2 py-2 rounded-md text-sm': leave.status === 'Pending',
                  'bg-red-500 text-white px-2 py-2 rounded-md text-sm': leave.status === 'Rejected'}">
                {{ leave.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";  

const showForm = ref(false);

const stats = reactive({
  pending: 3,
  approved: 1,
  rejected: 5,
  total: 9
});

const leaves = reactive([
  { type: "Sick Leave", start: "01-08-2025", end: "02-08-2025", totalDays: 1, submit: "01-08-2025", status: "Approved" },
  { type: "Personal Leave", start: "01-08-2025", end: "02-08-2025", totalDays: 1, submit: "01-08-2025", status: "Rejected" },
  { type: "Maternity", start: "01-08-2025", end: "01-10-2025", totalDays: 60, submit: "28-07-2025", status: "Pending" },
  { type: "Mechanic II", start: "01-08-2025", end: "02-08-2025", totalDays: 1, submit: "01-08-2025", status: "Pending" },
  { type: "Sick Leave", start: "01-08-2025", end: "02-08-2025", totalDays: 1, submit: "01-08-2025", status: "Pending" },
  { type: "Sick Leave", start: "01-08-2025", end: "02-08-2025", totalDays: 1, submit: "01-08-2025", status: "Rejected" },
  { type: "Personal Leave", start:"01-08-2025", end: "03-08-2025", totalDays:2, submit:"01-08-2025", status:"Rejected",}
]);

// ✅ Fixed: Added missing comma before fileName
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
});

// ✅ Only keep one handleFileUpload function
const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    form.fileName = file.name;
  }
};

const selectLeaveType = (type) => {
  form.leaveType = type;
};

const submitLeaveRequest = () => {
  const newLeaveRequest = {
    type: form.leaveType,
    start: form.startDate,
    end: form.endDate,
    totalDays: calculateTotalDays(form.startDate, form.endDate),
    submit: new Date().toLocaleDateString(),
    status: "Pending"
  };

  leaves.push(newLeaveRequest);
  updateStats();
  showForm.value = false;
  resetForm();
};

const calculateTotalDays = (start, end) => {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const timeDiff = endDate - startDate;
  return Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // Include both start and end date
};

const updateStats = () => {
  stats.total = leaves.length;
  stats.pending = leaves.filter(leave => leave.status === "Pending").length;
  stats.approved = leaves.filter(leave => leave.status === "Approved").length;
  stats.rejected = leaves.filter(leave => leave.status === "Rejected").length;
};

const resetForm = () => {
  Object.keys(form).forEach(key => form[key] = '');
  form.totalDays = ''; // Reset total days
};
</script>


<style scoped>
table th {
  font-weight: 600;
}
.leave-button {
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  border: 1px solid #d1d5db; /* Tailwind gray-300 */
  transition: background-color 0.2s ease;
  cursor: pointer;
}
.leave-button:hover {
  background-color: rgba(37, 99, 235, 0.1); /* Light hover effect */
}
</style>