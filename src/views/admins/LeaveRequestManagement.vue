<template>
  <div class="flex flex-col gap-4 sm:gap-5 py-3 sm:py-5">
    <!-- Header - Responsive Only -->
    <div class="flex items-center px-3 sm:px-5">
      <span class="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mr-2 flex items-center">
        <ClipboardList class="h-6 w-6 sm:h-8 sm:w-8 mr-2" />        
        List of Leave Request
      </span>
    </div>

    <!-- Status Bar - Responsive Only -->
    <AdminLeaveRequestStatus
      :pending="statusCounts.pending"
      :approved="statusCounts.approved"
      :rejected="statusCounts.rejected"
      :total="statusCounts.total"
      class="px-3 sm:px-5"
    />

    <!-- Search and Filter - Responsive Only -->
    <div class="flex flex-col px-3 sm:px-5">
      <div class="relative mb-3 w-full max-w-lg">
        <input
          v-model="search"
          type="text"
          placeholder="Search by name, ID, or leave type..."
          :disabled="loading"
          class="w-full border border-gray-300 rounded-lg px-4 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm disabled:bg-gray-100 disabled:cursor-not-allowed text-sm sm:text-base"
        />
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 pointer-events-none" />
      </div>
      <div class="w-full">
        <div class="flex flex-wrap gap-2">
          <LeaveRequestFilter @update:filters="handleFilterUpdate" :disabled="loading" />
        </div>
      </div>
    </div>

    <!-- Table - Responsive Only -->
    <div class="px-3 sm:px-5 overflow-x-auto">
      <LeaveRequestTable
        :leave-requests="filteredLeaveRequests"
        :loading="loading"
        @view="handleView"
      />
    </div>

    <!-- View Leave Request Modal -->
    <ViewLeaveRequestForm
      v-if="showViewModal"
      :leave-request="selectedLeaveRequest"
      @close="closeViewModal"
      @updated="handleLeaveRequestUpdated"
    />

    <!-- Pagination - Responsive Only -->
    <div class="flex justify-center mt-4 px-3 sm:px-5">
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
import ViewLeaveRequestForm from '@/components/admins/LeaveRequestManagement.vue/ViewLeaveRequestForm.vue';
import { ClipboardList, Search } from 'lucide-vue-next';
import Pagination from '@/components/features/Pagination.vue';
import apiLeave from '@/stores/apis/LeaveRequestManagement.js';

// Reactive data
const allLeaveRequests = ref([]); 
const loading = ref(false);
const error = ref(null);
const search = ref('');
const filters = ref({});
const page = ref(1);
const pageSize = ref(10);
const totalItems = ref(0);
const currentPage = ref(1);
const showViewModal = ref(false);
const selectedLeaveRequest = ref(null);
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
      page: page.value,
      limit: pageSize.value,
      search: search.value,
      ...filters.value
    };

    console.log('🔍 Fetching with params:', params);

    // ✅ use destructuring here
    const { success, requests, pagination, error: apiError } = await apiLeave.getAllLeaveRequests(params);
    
    if (success) {
      console.log('Raw requests from API:', requests);
      console.log('Pagination info:', pagination);
      allLeaveRequests.value = requests.map(transformLeaveRequestData);
      
      // Update pagination info
      totalItems.value = pagination.total || 0;
      currentPage.value = pagination.current_page || 1;
      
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

// Filtering + pagination (now using backend pagination)
const filteredLeaveRequests = computed(() => {
  // Backend handles filtering and pagination, so we just return the current page data
  return allLeaveRequests.value;
});

const totalFilteredItems = computed(() => {
  // Use backend total instead of client-side filtering
  return totalItems.value;
});

const statusCounts = computed(() => statusStats.value);

function handleView(row) {
  selectedLeaveRequest.value = row;
  showViewModal.value = true;
}

function closeViewModal() {
  showViewModal.value = false;
  selectedLeaveRequest.value = null;
}

function handleLeaveRequestUpdated() {
  // Refresh the leave requests data after approval/rejection
  fetchLeaveRequests();
  closeViewModal();
}

function handleFilterUpdate(newFilters) {
  filters.value = newFilters;
  page.value = 1;
  fetchLeaveRequests();
}

onMounted(fetchLeaveRequests);

// Watch for changes that should trigger new API calls
watch([page, pageSize], () => {
  fetchLeaveRequests();
});

// Debounce search to avoid too many API calls
let searchTimeout;
watch(search, () => {
  page.value = 1;
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    fetchLeaveRequests();
  }, 500);
});
</script>