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
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2">
                  <svg class="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                  </svg>
                  <span class="text-sm">
                    {{ fileDisplayName }}
                    <span v-if="previewMime" class="text-gray-500"> · {{ previewMime }}</span>
                  </span>
                </div>

                <div class="flex items-center gap-2">
                  <button
                    class="px-3 py-1.5 text-sm rounded bg-blue-600 text-white hover:bg-blue-700"
                    @click="previewDocument"
                    :disabled="previewLoading"
                  >
                    {{ previewLoading ? 'Loading…' : 'Preview' }}
                  </button>

                  <button
                    class="px-3 py-1.5 text-sm rounded border hover:bg-gray-50"
                    @click="downloadDocument"
                  >
                    Download
                  </button>
                </div>
              </div>

              <!-- Preview area -->
              <div v-if="showPreview" class="mt-4">
                <!-- If we have a public URL and file is Office, use viewer on that URL -->
                <UniversalFilePreview
                  v-if="publicDocUrlForOffice"
                  :src="publicDocUrlForOffice"
                  :filename="fileDisplayName"
                  :mime="previewMime"
                  officeViewer="google"
                  height="70vh"
                />

                <!-- Otherwise use the blob URL (works for pdf/image/video/audio) -->
                <UniversalFilePreview
                  v-else-if="previewUrl"
                  :src="previewUrl"
                  :filename="fileDisplayName"
                  :mime="previewMime"
                  height="70vh"
                />

                <!-- Office doc with no public URL -> explain limitation -->
                <div v-else class="text-sm text-gray-600">
                  This file seems to be a Microsoft Office document. Inline preview requires a public URL (Google/Office Viewer).
                  Ask backend to provide a public or time-limited URL, or convert to PDF for preview.
                </div>

                <div class="mt-3 text-right">
                  <button class="px-3 py-1.5 text-sm rounded border hover:bg-gray-50" @click="closePreview">
                    Close preview
                  </button>
                </div>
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
import { ref, computed, onBeforeUnmount } from 'vue'
import { approveLeaveRequest, rejectLeaveRequest, downloadLeaveRequestDocument } from '@/stores/apis/LeaveRequestManagement.js'
import { showNotification } from '@/lib/notifications.js'
import UniversalFilePreview from '@/components/features/UniversalFilePreview.vue' // used in template preview area

const props = defineProps({
  leaveRequest: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'updated'])

const leaveTypes = [
  'Annual Leave',
  'Sick Leave',
  'Personal Leave',
  'Emergency',
  'Maternity',
  'Other'
]

const remark = ref('')
const loading = ref(false)
const actionType = ref('')

// ============ APPROVE ============
const handleApprove = async () => {
  loading.value = true
  actionType.value = 'approve'
  try {
    const requestId = props.leaveRequest.originalData?.id || props.leaveRequest.id
    const result = await approveLeaveRequest(requestId, {
      approved_by_name: 'Admin', // TODO: pull from auth store
      approval_notes: remark.value || 'Approved by admin'
    })
    if (result.success) {
      showNotification('Leave request approved successfully!', 'success')
      emit('updated')
      emit('close')
    } else {
      showNotification(result.error || 'Failed to approve leave request', 'error')
    }
  } catch (error) {
    console.error('Error approving leave request:', error)
    showNotification('Failed to approve leave request: ' + (error?.message || 'Unknown error'), 'error')
  } finally {
    loading.value = false
    actionType.value = ''
  }
}

// ============ REJECT ============
const handleReject = async () => {
  if (!remark.value.trim()) {
    showNotification('Please provide a reason for rejection', 'error')
    return
  }
  loading.value = true
  actionType.value = 'reject'
  try {
    const requestId = props.leaveRequest.originalData?.id || props.leaveRequest.id
    const result = await rejectLeaveRequest(requestId, {
      rejected_by_name: 'Admin', // TODO: pull from auth store
      remark: remark.value
    })
    if (result.success) {
      showNotification('Leave request rejected successfully!', 'success')
      emit('updated')
      emit('close')
    } else {
      showNotification(result.error || 'Failed to reject leave request', 'error')
    }
  } catch (error) {
    console.error('Error rejecting leave request:', error)
    showNotification('Failed to reject leave request: ' + (error?.message || 'Unknown error'), 'error')
  } finally {
    loading.value = false
    actionType.value = ''
  }
}

// ============ DOWNLOAD (kept as-is) ============
const downloadDocument = async () => {
  try {
    await downloadLeaveRequestDocument(props.leaveRequest.originalData.id)
    showNotification('Document downloaded successfully!', 'success')
  } catch (error) {
    console.error('Error downloading document:', error)
    showNotification('Failed to download document', 'error')
  }
}

const getFileName = (documentPath) => {
  if (!documentPath) return 'Document'
  return documentPath.split('/').pop() || 'Document'
}

// ============ PREVIEW STATE/HELPERS ============
// UI state
const showPreview = ref(false)
const previewLoading = ref(false)
const previewUrl = ref(null)    // object URL made from Blob (images/pdf/video/audio)
const previewMime = ref('')
const previewName = ref('')
let revokeTimer = null

// If your backend already returns a public absolute URL in `document`, use it for Office viewer
const publicDocUrlForOffice = computed(() => {
  const doc = props.leaveRequest?.originalData?.document
  return typeof doc === 'string' && /^https?:\/\//i.test(doc) ? doc : null
})

const fileDisplayName = computed(() =>
  previewName.value || getFileName(props.leaveRequest?.originalData?.document)
)

const closePreview = () => {
  showPreview.value = false
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = null
  previewMime.value = ''
  previewName.value = ''
  if (revokeTimer) clearTimeout(revokeTimer)
}

onBeforeUnmount(closePreview)

const isOffice = (name = '', mime = '') => {
  const ext = (name.split('.').pop() || '').toLowerCase()
  const officeExts = ['doc','docx','ppt','pptx','xls','xlsx']
  const officeMimes = [
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
  return officeExts.includes(ext) || officeMimes.includes((mime || '').toLowerCase())
}

// MAIN: Preview (client-only: fetch → Blob → object URL)
const previewDocument = async () => {
  const id = props.leaveRequest.originalData?.id || props.leaveRequest.id
  if (!id) return

  // If Office and we have a public absolute URL → use viewer on that URL (handled in template)
  const currentName = getFileName(props.leaveRequest.originalData?.document)
  if (publicDocUrlForOffice.value && isOffice(currentName, '')) {
    previewMime.value = ''
    previewName.value = currentName
    previewUrl.value = null
    showPreview.value = true
    return
  }

  previewLoading.value = true
  closePreview()

  try {
    // ⚠️ Adjust this endpoint to your actual "get file" route that returns the bytes.
    // Important: responseType: 'blob' prevents browser download and gives you raw bytes.
    const res = await api.get(`/request/leave_request_document/${id}`, {
      responseType: 'blob',
      withCredentials: true // if you use cookie-based auth (Sanctum)
    })

    const blob = res.data
    const mime = res.headers['content-type'] || ''
    const cd = res.headers['content-disposition'] || ''
    const match = /filename\*?=(?:UTF-8''|")?([^\";]+)/i.exec(cd)
    const filenameFromHeader = match ? decodeURIComponent(match[1]) : undefined
    const fallbackName = currentName || `document.${mime.split('/')[1] || 'bin'}`

    previewMime.value = mime
    previewName.value = filenameFromHeader || fallbackName

    // Office blobs cannot be previewed via Google/Office viewer (they require a public URL)
    if (isOffice(previewName.value, previewMime.value)) {
      showPreview.value = true
      previewUrl.value = null
      return
    }

    // Images / PDF / Video / Audio → preview via object URL
    previewUrl.value = URL.createObjectURL(blob)
    showPreview.value = true

    // Auto-revoke after 10 minutes (safety)
    revokeTimer = setTimeout(() => {
      if (previewUrl.value) {
        URL.revokeObjectURL(previewUrl.value)
        previewUrl.value = null
      }
    }, 10 * 60 * 1000)
  } catch (e) {
    console.error('Error previewing document:', e)
    showNotification('Failed to preview document', 'error')
  } finally {
    previewLoading.value = false
  }
}
</script>
