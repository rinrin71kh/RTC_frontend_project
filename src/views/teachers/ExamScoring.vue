<template>
  <div class="bg-white p-4 rounded shadow">
    <h2 class="text-xl font-bold mb-4">Input Exam Score</h2>
    <div class="mb-4">
      <label class="block text-gray-700">Choose a Subject</label>
      <select v-model="selectedSubject" class="w-full p-2 border rounded">
        <option v-for="subject in subjects" :key="subject" :value="subject">{{ subject }}</option>
      </select>
    </div>
    <div class="mb-4">
      <label class="block text-gray-700">Group</label>
      <select v-model="selectedGroup" class="w-full p-2 border rounded" @change="loadStudents">
        <option v-for="group in groups" :key="group" :value="group">{{ group }}</option>
      </select>
    </div>
    <div v-if="selectedGroup">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-gray-200 text-center border">
            <th class="p-2 border">ID</th>
            <th class="p-2 border">Latin Fullname</th>
            <th class="p-2 border">Gender</th>
            <th class="p-2 border">Score</th>
            <th class="p-2 border">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="student in students" :key="student.id" class="text-center border"> 
            <td class="p-2 border">{{ student.id }}</td>
            <td class="p-2 border">{{ student.name }}</td>
            <td class="p-2 border">{{ student.gender }}</td>
            <td class="p-2 border">{{ student.score }}</td>
            <td class="p-2 border">
              <button @click="showScoreInput(student)" class="text-blue-500 hover:text-blue-700">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                stroke-width="2" 
                stroke-linecap="round" 
                stroke-linejoin="round" 
                class="lucide size-4"
              >
                <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"></path>
                <path d="m15 5 4 4"></path>
              </svg>
            </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <FillScore v-if="showModal" :student="currentStudent" :subject="selectedSubject" @close="showModal = false" @submit="submitScore" />
  </div>
</template>

<script>
import FillScore from '@/components/teachers/FillScore.vue';
import { showNotification } from '@/lib/notifications';

export default {
  components: {
    FillScore
  },
  data() {
    return {
      subjects: ['Calculus II', 'Latin', 'Math'],
      groups: ['Group 1', 'Group 2', 'Group 3'],
      selectedSubject: 'Calculus II',
      selectedGroup: null,
      students: [],
      showModal: false,
      currentStudent: null
    };
  },
  methods: {
    loadStudents() {
      const mockData = {
        'Group 1': [
          { id: '#101', name: 'John Smith', gender: 'M', score: null },
          { id: '#102', name: 'Emma Davis', gender: 'F', score: null },
          { id: '#103', name: 'Michael Brown', gender: 'M', score: null },
          { id: '#104', name: 'Sophia Wilson', gender: 'F', score: null },
          { id: '#105', name: 'James Johnson', gender: 'M', score: null }
        ],
        'Group 2': [
          { id: '#201', name: 'Oliver Taylor', gender: 'M', score: null },
          { id: '#202', name: 'Ava Martinez', gender: 'F', score: null },
          { id: '#203', name: 'William Lee', gender: 'M', score: null },
          { id: '#204', name: 'Isabella Clark', gender: 'F', score: null },
          { id: '#205', name: 'Lucas Wright', gender: 'M', score: null }
        ],
        'Group 3': [
          { id: '#301', name: 'Ethan Anderson', gender: 'M', score: null },
          { id: '#302', name: 'Mia Thompson', gender: 'F', score: null },
          { id: '#303', name: 'Alexander White', gender: 'M', score: null },
          { id: '#304', name: 'Charlotte King', gender: 'F', score: null },
          { id: '#305', name: 'Daniel Harris', gender: 'M', score: null }
        ]
      };

      try {
        this.students = mockData[this.selectedGroup] || [];
        if (this.students.length > 0) {
          showNotification(`Loaded ${this.students.length} students from ${this.selectedGroup}`, 'success');
        } else {
          showNotification('Please select a group', 'info');
        }
      } catch (error) {
        console.error('Error loading students:', error);
        showNotification('Failed to load students', 'error');
        this.students = [];
      }
    },

    showScoreInput(student) {
      this.currentStudent = student;
      this.showModal = true;
    },

    submitScore(scores) {
      try {
        if (!this.currentStudent) return;

        // Validate scores
        const attendance = parseInt(scores.attendance);
        const midterm = parseInt(scores.midterm);
        const final = parseInt(scores.final);

        if (isNaN(attendance) || isNaN(midterm) || isNaN(final)) {
          showNotification('Invalid score values', 'error');
          return;
        }

        // Calculate total score
        const totalScore = (attendance * 0.1) + (midterm * 0.4) + (final * 0.5);
        
        // Update student score
        this.currentStudent.score = totalScore.toFixed(2);
        
        // Close modal and show success message
        this.showModal = false;
        showNotification(`Score updated successfully for ${this.currentStudent.name}`, 'success');

        // Save to mock API (replace with actual API call later)
        this.saveScore({
          studentId: this.currentStudent.id,
          subject: this.selectedSubject,
          group: this.selectedGroup,
          scores: {
            attendance,
            midterm,
            final,
            total: totalScore
          }
        });

      } catch (error) {
        console.error('Error submitting score:', error);
        showNotification('Failed to submit score', 'error');
      }
    },

    async saveScore(scoreData) {
      // Mock API call - replace with actual API implementation
      console.log('Saving score:', scoreData);
      // Simulating API delay
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  },

  watch: {
    selectedGroup(newGroup) {
      if (newGroup) {
        this.loadStudents();
      }
    },
    selectedSubject() {
      // Reset scores when subject changes
      this.students = this.students.map(student => ({
        ...student,
        score: null
      }));
    }
  },

  mounted() {
    this.loadStudents();
  }
};
</script>