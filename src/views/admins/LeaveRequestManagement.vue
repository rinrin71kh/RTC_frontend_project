<template>
  <div class="flex flex-col gap-5 py-5">
    <div class="flex items-center">
      <span class="text-3xl font-bold text-gray-900 mr-2 flex items-center px-5">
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
          placeholder="Search by name, ID, or leave type..."
          :disabled="loading"
          class="w-full border border-gray-300 rounded-lg px-4 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        <Search class="absolute left-7 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
      </div>
      <div class="w-full overflow-x-auto">
        <div class="flex flex-wrap gap-2">
          <LeaveRequestFilter @update:filters="handleFilterUpdate" :disabled="loading" />
        </div>
      </div>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="px-5">
      <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
        </svg>
        <span>{{ error }}</span>
        <button 
          @click="fetchLeaveRequests()" 
          class="ml-auto text-red-800 hover:text-red-900 underline font-medium"
        >
          Retry
        </button>
      </div>
    </div>

    <!-- Table -->
    <LeaveRequestTable
      :leave-requests="filteredLeaveRequests"
      :loading="loading"
      @view="handleView"
    />

    <!-- Pagination -->
    <div class="flex justify-center mt-4 px-5">
      <Pagination
        :current-page="page"
        :total-items="totalFilteredItems"
        :page-size="pageSize"
        :page-size-options="[5, 10, 25, 50]"
        item-label="requests"
        @update:currentPage="val => page = val"
        @update:pageSize="val => { pageSize = val; page = 1; }"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import AdminLeaveRequestStatus from '@/components/admins/LeaveRequestManagement.vue/AdminLeaveRequestStatus.vue';
import LeaveRequestFilter from '@/components/admins/LeaveRequestManagement.vue/LeaveRequestFilter.vue';
import LeaveRequestTable from '@/components/admins/LeaveRequestManagement.vue/LeaveRequestTable.vue';
import { ClipboardList, Search } from 'lucide-vue-next';
import Pagination from '@/components/features/Pagination.vue';
import apiLeave from '@/stores/apis/LeaveRequestManagement.js'; // ✅ import the default object

// Reactive data
const allLeaveRequests = ref([]); 
const loading = ref(false);
const error = ref(null);
const search = ref('');
const filters = ref({});
const page = ref(1);
const pageSize = ref(10);
const statusStats = ref({
  pending: 0,
  approved: 0,
  rejected: 0,
  total: 0
});

// API functions
const fetchLeaveRequests = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    const params = {
      search: search.value,
      ...filters.value
    };

    // ✅ use destructuring here
    const { success, requests, pagination, error: apiError } = await apiLeave.getAllLeaveRequests(params);
    
    if (success) {
      console.log('Raw requests from API:', requests);
      allLeaveRequests.value = requests.map(transformLeaveRequestData);
      calculateStatusStats();
    } else {
      error.value = apiError || 'Failed to fetch leave requests';
      allLeaveRequests.value = [];
    }
  } catch (err) {
    error.value = 'Failed to fetch leave requests';
    console.error('Error fetching leave requests:', err);
  } finally {
    loading.value = false;
  }
};

// Calculate status statistics
const calculateStatusStats = () => {
  const pending = allLeaveRequests.value.filter(lr => lr.status.toLowerCase() === 'pending').length;
  const approved = allLeaveRequests.value.filter(lr => lr.status.toLowerCase() === 'approved').length;
  const rejected = allLeaveRequests.value.filter(lr => lr.status.toLowerCase() === 'rejected').length;
  const total = allLeaveRequests.value.length;
  statusStats.value = { pending, approved, rejected, total };
};

// Transform API data → table row
const transformLeaveRequestData = (request) => {
  return {
    id_card: request.id_card || 'N/A',
    latin_name: request.latin_name || `User ${request.user_id}` || 'Unknown User', // ✅ safer mapping
    leaveType: request.type || 'N/A',
    submitDate: request.requested_at || 'N/A',
    status: capitalizeFirst(request.status) || 'Pending',
    originalData: request
  };
};

const capitalizeFirst = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// Filtering + pagination
const filteredLeaveRequests = computed(() => {
  let data = allLeaveRequests.value;
  if (search.value) {
    const searchTerm = search.value.toLowerCase();
    data = data.filter(row =>
      row.latin_name.toLowerCase().includes(searchTerm) ||
      row.id_card.toString().toLowerCase().includes(searchTerm) ||
      row.leaveType.toLowerCase().includes(searchTerm) ||
      row.status.toLowerCase().includes(searchTerm)
    );
  }
  const startIndex = (page.value - 1) * pageSize.value;
  return data.slice(startIndex, startIndex + pageSize.value);
});

const totalFilteredItems = computed(() => {
  let data = allLeaveRequests.value;
  if (search.value) {
    const searchTerm = search.value.toLowerCase();
    data = data.filter(row =>
      row.latin_name.toLowerCase().includes(searchTerm) ||
      row.id_card.toString().toLowerCase().includes(searchTerm) ||
      row.leaveType.toLowerCase().includes(searchTerm) ||
      row.status.toLowerCase().includes(searchTerm)
    );
  }
  return data.length;
});

const statusCounts = computed(() => statusStats.value);

function handleView(row) {
  console.log('View leave request:', row.originalData);
  alert('View: ' + JSON.stringify(row.originalData, null, 2));
}

function handleFilterUpdate(newFilters) {
  filters.value = newFilters;
  page.value = 1;
}

onMounted(fetchLeaveRequests);

watch(search, () => {
  page.value = 1;
});
</script>