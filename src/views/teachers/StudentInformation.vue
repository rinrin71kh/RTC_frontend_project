<template>
  <div class="content p-6">
    <!-- Header Section -->
    <div class="header flex justify-between items-center mb-6">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search by ID or Name"
        class="search-bar p-2 border rounded-lg w-1/4"
      />
      <div class="flex items-center">
        <button class="export-btn bg-orange-500 text-white px-4 py-2 rounded-lg">
          Export
        </button>
      </div>
    </div>

    <!-- Student Table Component --> 
    <StudentTable
      :students="filteredStudents"
      :selected-ids="selectedStudents"
      :show-selection="true"
      :show-actions="true"
      :show-view-action="true"
      :show-edit-action="false"
      :show-delete-action="false"
      @view="viewProfile"
      @select="updateSelected"
      @selectAll="updateAllSelected"
      @sort="handleSort"
    />

    <!-- Add Modal Component -->
    <ViewStudentModal 
      v-if="showViewModal"
      :student="selectedStudent"
      @close="showViewModal = false"
    />
  </div>
</template>

<script>
import StudentTable from '@/components/admins/StudentManagement/StudentTable.vue'
import ViewStudentModal from '@/components/admins/StudentManagement/ViewStudentModal.vue'
import { showNotification } from '@/lib/notifications'

export default {
  name: 'StudentManagement',
  components: {
    StudentTable,
    ViewStudentModal
  },
  data() {
    return {
      searchQuery: '',
      selectedStudents: [],
      sortField: '',
      sortDirection: 'asc',
      showViewModal: false,
      selectedStudent: null,
      loading: false,
      students: [
        {
          id: '#10933',
          id_card: '#10933',
          khmer_name: 'Piseth',
          latin_name: 'ABA',
          date_of_birth: '12 Jan 2023',
          gender: 'M',
          department_id: 'rtc_001',
          sub_department_id: 'section_1time',
          grade: 'A',
          phone_number: '123-456-7890',
          email: 'piseth@example.com',
          academic_year: '2023-2024',
          program_id: 'prog_001'
        },
        {
          id: '#10934',
          id_card: '#10934',
          khmer_name: 'Dara',
          latin_name: 'CDD',
          date_of_birth: '4 Feb 2023',
          gender: 'M',
          department_id: 'rtc_001',
          sub_department_id: 'section_2time',
          grade: 'B',
          phone_number: '987-654-3210',
          email: 'dara@example.com',
          academic_year: '2023-2024',
          program_id: 'prog_002'
        },
        {
          id: '#10935',
          id_card: '#10935',
          khmer_name: 'Sok',
          latin_name: 'EEE',
          date_of_birth: '18 Mar 2023',
          gender: 'F',
          department_id: 'it_001',
          sub_department_id: 'section_3time',
          grade: 'A',
          phone_number: '555-123-4567',
          email: 'sok@example.com',
          academic_year: '2023-2024',
          program_id: 'prog_003'
        }
      ]
    }
  },
  computed: {
    filteredStudents() {
      return this.students
        .filter((student) => {
          const searchLower = this.searchQuery.toLowerCase()
          return (
            student.id_card.includes(this.searchQuery) ||
            student.khmer_name.toLowerCase().includes(searchLower) ||
            student.latin_name.toLowerCase().includes(searchLower)
          )
        })
        .sort((a, b) => {
          if (!this.sortField) return 0
          const valueA = a[this.sortField] || ''
          const valueB = b[this.sortField] || ''
          const direction = this.sortDirection === 'asc' ? 1 : -1
          return valueA.toString().localeCompare(valueB.toString()) * direction
        })
    }
  },
  methods: {
    async viewProfile(id) {
      try {
        this.loading = true
        this.selectedStudent = this.students.find(student => student.id === id)
        
        if (!this.selectedStudent) {
          throw new Error('Student not found')
        }

        this.showViewModal = true
      } catch (error) {
        console.error('Error viewing profile:', error)
        showNotification('Failed to load student profile', 'error')
      } finally {
        this.loading = false
      }
    },

    updateSelected(selectedIds) {
      this.selectedStudents = selectedIds
    },

    updateAllSelected(selectedIds) {
      this.selectedStudents = selectedIds
    },

    handleSort({ field, direction }) {
      this.sortField = field
      this.sortDirection = direction
    },

    async exportStudents() {
      try {
        if (this.selectedStudents.length === 0) {
          showNotification('Please select students to export', 'warning')
          return
        }

        // TODO: Implement export functionality
        showNotification('Export feature coming soon', 'info')
      } catch (error) {
        console.error('Export error:', error)
        showNotification('Failed to export data', 'error')
      }
    },

    closeViewModal() {
      this.showViewModal = false
      this.selectedStudent = null
    }
  }
}
</script>

<style scoped>
.search-bar:focus {
  outline: none;
  border-color: #f97316;
  box-shadow: 0 0 5px rgba(249, 115, 22, 0.5);
}

.export-btn:hover {
  background-color: #e69500;
}
</style>