<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold">My Leave Request</h1>
        <p class="text-gray-500">Track and manage leave applications</p>
      </div>
      <!-- Add Leave Button -->
      <button
        @click="showForm = true"
        class="bg-blue-800 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-500 transition font-bold"
      >
        + Add Leave Request
      </button>
    </div>
    <!-- Status cards -->
    <LeaveRequestStatus :stats="leaveStats" />
    <!-- Table -->
    <LeaveRequestTable :leaves="leaves" />
    <!-- Modal Form -->
    <div
      v-if="showForm"
      class="fixed inset-0 flex items-center justify-center bg-black/40"
    >
      <LeaveRequestForm
        @close="showForm = false"
        @submit="handleNewLeave"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import LeaveRequestStatus from "@/components/students/LeaveReqestStatus.vue";
import LeaveRequestTable from "@/components/students/LeaveRequestTable.vue";
import LeaveRequestForm from "@/components/features/LeaveRequestForm.vue";
import { getLeaveRequestsService } from "@/stores/Student/LeaveRequestFrom"; 

// Modal visibility
const showForm = ref(false);

// Reactive leave data
const leaves = reactive([]);

// ✅ Fetch leave requests from backend on mount
const fetchLeaves = async () => {
  try {
    const requests = await getLeaveRequestsService();
    // Transform fetched data to match table format
    const formattedLeaves = requests.map((request) => ({
      id: request.id,
      type: request.type,
      start: request.start_date,
      end: request.end_date,
      totalDays: request.total_days,
      submit: request.requested_at,
      status: request.status,
      reason: request.reason,
      handover_detail: request.handover_detail,
      emergency_contact: request.emergency_contact,
      document: request.document,
    }));
    leaves.splice(0, leaves.length, ...formattedLeaves); // Reset and fill reactive array
  } catch (err) {
    console.error("❌ Failed to fetch leaves:", err);
  }
};

onMounted(fetchLeaves);

// ✅ Handle new leave after form submission
const handleNewLeave = (newLeave) => {
  // Use the formatted data from LeaveRequestForm.vue
  leaves.push(newLeave); // Push new leave into table
  showForm.value = false;
};

// ✅ Compute stats dynamically
const leaveStats = computed(() => ({
  total: leaves.length,
  approved: leaves.filter((l) => l.status === "Approved").length,
  rejected: leaves.filter((l) => l.status === "Rejected").length,
  pending: leaves.filter((l) => l.status === "Pending").length,
}));
</script>