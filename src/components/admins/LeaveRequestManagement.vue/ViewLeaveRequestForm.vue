<template>
  <div class="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-[#E3E3E3] rounded-2xl shadow-xl w-3xl max-h-[90vh] flex flex-col">
      
      <!-- Header - Fixed -->
      <div class="flex justify-between items-center p-6 flex-shrink-0">
        <div class="text-center flex-1">
          <h2 class="text-xl font-bold text-center flex-1">Leave Request</h2>
          <p class="text-center text-gray-600">Submit your leave application for approval !</p>
        </div>
    
        <button
          @click="$emit('close')"
          class="text-gray-500 hover:text-black text-xl font-bold"
        >
          ✕
        </button>
      </div>

      <!-- Body - Scrollable -->
      <div class="flex-1 overflow-y-auto px-12 py-4">
        <div class="space-y-4">
          
          <!-- ID and Full Name -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-semibold mb-1">
                ID <span class="text-red-500">*</span>
              </label>
              <input
                :value="leaveRequest.id_card"
                type="text"
                class="w-full p-2 border border-gray-400 rounded-lg bg-white"
                readonly
              />
            </div>
            <div>
              <label class="block text-sm font-semibold mb-1">
                Full name <span class="text-red-500">*</span>
              </label>
              <input
                :value="leaveRequest.latin_name"
                type="text"
                class="w-full p-2 border border-gray-400 rounded-lg bg-white"
                readonly
              />
            </div>
          </div>

          <!-- Leave Type -->
          <div>
            <label class="block text-sm font-semibold mb-2">
              Leave Type <span class="text-red-500">*</span>
            </label>
            <div class="grid grid-cols-3 gap-2">
              <div
                v-for="type in leaveTypes"
                :key="type"
                :class="[
                  'p-2 text-center rounded-lg border text-sm',
                  leaveRequest.originalData?.type === type
                    ? 'bg-blue-500 text-white border-blue-500'
                    : 'bg-gray-100 text-gray-500 border-gray-300'
                ]"
              >
                {{ type }}
              </div>
            </div>
          </div>

          <!-- Dates -->
          <div class="grid grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-semibold mb-1">
                Start Date <span class="text-red-500">*</span>
              </label>
              <input
                :value="leaveRequest.originalData?.start_date"
                type="text"
                class="w-full p-2 border border-gray-400 rounded-lg bg-white"
                readonly
              />
            </div>
            <div>
              <label class="block text-sm font-semibold mb-1">
                End Date <span class="text-red-500">*</span>
              </label>
              <input
                :value="leaveRequest.originalData?.end_date"
                type="text"
                class="w-full p-2 border border-gray-400 rounded-lg bg-white"
                readonly
              />
            </div>
            <div>
              <label class="block text-sm font-semibold mb-1">Total Days</label>
              <input
                :value="leaveRequest.originalData?.total_days + ' days'"
                type="text"
                class="w-full p-2 border border-gray-400 rounded-lg bg-white"
                readonly
              />
            </div>
          </div>

          <!-- Reason for Leave -->
          <div>
            <label class="block text-sm font-semibold mb-1">
              Reason for Leave <span class="text-red-500">*</span>
            </label>
            <textarea
              :value="leaveRequest.originalData?.reason"
              class="w-full p-2 border border-gray-400 rounded-lg bg-white h-20 resize-none"
              readonly
            ></textarea>
          </div>

          <!-- Handover Details -->
          <div>
            <label class="block text-sm font-semibold mb-1">Handover Details</label>
            <textarea
              :value="leaveRequest.originalData?.handover_detail || 'No handover details provided'"
              class="w-full p-2 border border-gray-400 rounded-lg bg-white h-20 resize-none"
              readonly
            ></textarea>
          </div>

          <!-- Emergency Contact -->
          <div>
            <label class="block text-sm font-semibold mb-1">
              Emergency Contact Information <span class="text-red-500">*</span>
            </label>
            <input
              :value="leaveRequest.originalData?.emergency_contact"
              type="text"
              class="w-full p-2 border border-gray-400 rounded-lg bg-white"
              readonly
            />
          </div>

          <!-- Supporting Documents -->
          <div>
            <label class="block text-sm font-semibold mb-2">Supporting Documents</label>
            <div v-if="leaveRequest.originalData?.document" class="border border-gray-400 rounded-lg p-4 bg-white">
              <div class="flex items-center space-x-2">
                <svg class="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                </svg>
                <span class="text-sm text-blue-600 cursor-pointer hover:underline" @click="downloadDocument">
                  {{ getFileName(leaveRequest.originalData.document) }}
                </span>
              </div>
            </div>
            <div v-else class="border border-gray-400 rounded-lg p-4 bg-white text-center text-gray-500">
              No supporting documents provided
            </div>
          </div>

          <!-- Remark -->
          <div>
            <label class="block text-sm font-semibold mb-1">Remark</label>
            <textarea
              v-model="remark"
              placeholder="Reason for Reject..."
              class="w-full p-2 border border-gray-400 rounded-lg bg-white h-16 resize-none"
            ></textarea>
          </div>

        </div>
      </div>

      <!-- Footer - Fixed -->
      <div class="flex justify-center space-x-4 p-6 border-t flex-shrink-0">
        <button
          @click="handleReject"
          :disabled="loading || !remark || !remark.trim()"
          class="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ loading && actionType === 'reject' ? 'Rejecting...' : 'Reject' }}
        </button>
        <button
          @click="handleApprove"
          :disabled="loading"
          class="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ loading && actionType === 'approve' ? 'Approving...' : 'Approve' }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { approveLeaveRequest, rejectLeaveRequest, downloadLeaveRequestDocument } from '@/stores/apis/LeaveRequestManagement.js';

const props = defineProps({
  leaveRequest: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['close', 'updated']);

const leaveTypes = [
  'Annual Leave',
  'Sick Leave', 
  'Personal Leave',
  'Emergency',
  'Maternity',
  'Other'
];

const remark = ref('');
const loading = ref(false);
const actionType = ref('');

const handleApprove = async () => {
  if (!confirm('Are you sure you want to approve this leave request?')) return;
  
  loading.value = true;
  actionType.value = 'approve';
  
  try {
    // Get the correct ID from the leave request
    const requestId = props.leaveRequest.originalData?.id || props.leaveRequest.id;
    console.log('Approving leave request with ID:', requestId);
    
    const result = await approveLeaveRequest(requestId, {
      approved_by_name: 'Admin', // You can get this from auth store
      approval_notes: remark.value || 'Approved by admin'
    });
    
    console.log('Approval result:', result);
    
    if (result.success) {
      alert('Leave request approved successfully!');
      emit('updated');
      emit('close');
    } else {
      alert(result.error || 'Failed to approve leave request');
    }
  } catch (error) {
    console.error('Error approving leave request:', error);
    alert('Failed to approve leave request: ' + error.message);
  } finally {
    loading.value = false;
    actionType.value = '';
  }
};

const handleReject = async () => {
  if (!remark.value.trim()) {
    alert('Please provide a reason for rejection');
    return;
  }
  
  if (!confirm('Are you sure you want to reject this leave request?')) return;
  
  loading.value = true;
  actionType.value = 'reject';
  
  try {
    // Get the correct ID from the leave request
    const requestId = props.leaveRequest.originalData?.id || props.leaveRequest.id;
    console.log('Rejecting leave request with ID:', requestId);
    
    const result = await rejectLeaveRequest(requestId, {
      rejected_by_name: 'Admin', // You can get this from auth store
      remark: remark.value
    });
    
    console.log('Rejection result:', result);
    
    if (result.success) {
      alert('Leave request rejected successfully!');
      emit('updated');
      emit('close');
    } else {
      alert(result.error || 'Failed to reject leave request');
    }
  } catch (error) {
    console.error('Error rejecting leave request:', error);
    alert('Failed to reject leave request: ' + error.message);
  } finally {
    loading.value = false;
    actionType.value = '';
  }
};

const downloadDocument = async () => {
  try {
    await downloadLeaveRequestDocument(props.leaveRequest.originalData.id);
  } catch (error) {
    console.error('Error downloading document:', error);
    alert('Failed to download document');
  }
};

const getFileName = (documentPath) => {
  if (!documentPath) return 'Document';
  return documentPath.split('/').pop() || 'Document';
};
</script>