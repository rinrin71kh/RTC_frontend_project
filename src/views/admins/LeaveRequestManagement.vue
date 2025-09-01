<template>
  <div class="flex flex-col gap-5">
    <div class="flex items-center">
      <span class="text-3xl font-bold text-gray-900 mr-2 flex items-center px-5 pt-5">
        <ClipboardList class="h-8 w-8" />        
        List of Leave Request
      </span>
    </div>

    <!-- Status Bar -->
    <AdminLeaveRequestStatus
      :pending="statusCounts.pending"
      :approved="statusCounts.approved"
      :rejected="statusCounts.rejected"
      :total="statusCounts.total"
      class="px-5"
    />

    <!-- Search and Filter -->
    <div class="flex flex-col">
      <div class="relative mb-3 w-full max-w-lg px-5">
        <input
          v-model="search"
          type="text"
          placeholder="Search"
          class="w-full border border-gray-300 rounded-lg px-4 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
        />
        <Search class="absolute left-7 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
      </div>
      <div class="w-full overflow-x-auto">
        <div class="flex flex-wrap gap-2">
          <LeaveRequestFilter @update:filters="handleFilterUpdate" />
        </div>
      </div>
    </div>

    <!-- Table -->
    <LeaveRequestTable
      :leave-requests="filteredLeaveRequests"
      :loading="loading"
      @view="handleView"
    />

    <!-- Pagination -->
    <div class="flexjustify-center mt-4 px-5">
      <Pagination
        :current-page="page"
        :total-items="allLeaveRequests.length"
        :page-size="pageSize"
        :page-size-options="[5, 10, 25, 50]"
        item-label="requests"
        @update:currentPage="val => page = val"
        @update:pageSize="val => pageSize = val"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import AdminLeaveRequestStatus from '@/components/admins/LeaveRequestManagement.vue/AdminLeaveRequestStatus.vue';
import LeaveRequestFilter from '@/components/admins/LeaveRequestManagement.vue/LeaveRequestFilter.vue';
import LeaveRequestTable from '@/components/admins/LeaveRequestManagement.vue/LeaveRequestTable.vue';
import { ClipboardList, Search } from 'lucide-vue-next';

import Pagination from '@/components/features/Pagination.vue';

// Mock data for demo
const allLeaveRequests = ref([
  { fullName: 'Piseth', id: 'xxxxxxxxxxxx', leaveType: 'Sick Leave', submitDate: '01-08-2025', status: 'Pending' },
  { fullName: 'Piseth', id: 'xxxxxxxxxxxx', leaveType: 'Personal Leave', submitDate: '01-08-2025', status: 'Rejected' },
  { fullName: 'Piseth', id: 'xxxxxxxxxxxx', leaveType: 'Maternity', submitDate: '28-07-2025', status: 'Approved' },
  { fullName: 'Piseth', id: 'xxxxxxxxxxxx', leaveType: 'Sick Leave', submitDate: '28-06-2025', status: 'Approved' },
  { fullName: 'Piseth', id: 'xxxxxxxxxxxx', leaveType: 'Sick Leave', submitDate: '26-06-2025', status: 'Approved' },
  { fullName: 'Piseth', id: 'xxxxxxxxxxxx', leaveType: 'Sick Leave', submitDate: '25-06-2025', status: 'Rejected' },
]);

const loading = ref(false);
const search = ref('');
const filters = ref({});
const page = ref(1);
const pageSize = 5;

const filteredLeaveRequests = computed(() => {
  let data = allLeaveRequests.value;
  // Simple search filter
  if (search.value) {
    const s = search.value.toLowerCase();
    data = data.filter(row =>
      row.fullName.toLowerCase().includes(s) ||
      row.id.toLowerCase().includes(s) ||
      row.leaveType.toLowerCase().includes(s)
    );
  }
  // Add filter logic here if needed (filters.value)
  // Pagination
  return data.slice((page.value - 1) * pageSize, page.value * pageSize);
});

const totalPages = computed(() => Math.ceil(allLeaveRequests.value.length / pageSize));

const statusCounts = computed(() => {
  const pending = allLeaveRequests.value.filter(lr => lr.status === 'Pending').length;
  const approved = allLeaveRequests.value.filter(lr => lr.status === 'Approved').length;
  const rejected = allLeaveRequests.value.filter(lr => lr.status === 'Rejected').length;
  const total = allLeaveRequests.value.length;
  return { pending, approved, rejected, total };
});

function handleView(row) {
  // Handle view action (show modal, navigate, etc.)
  alert('View: ' + JSON.stringify(row));
}

function handleFilterUpdate(newFilters) {
  filters.value = newFilters;
  // Add filter logic as needed
}
</script>