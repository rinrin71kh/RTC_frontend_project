<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- Academic Year Selector -->
    <div class="mb-4">
      <select
        v-model="selectedYear"
        class="border p-2 rounded-[10px] w-30 text-center"
      >
        <option v-for="year in years" :key="year" :value="year">
          {{ year }}
        </option>
      </select>
    </div>

    <!-- Semester 1 -->
     <h2 class="font-bold mb-2">Semester 1</h2>
    <div v-if="data[selectedYear]" class="mb-6 bg-white p-4 rounded-lg shadow-lg text-center">
      <table class="min-w-full border-collapse text-center table-fixed">
        <thead>
          <tr class="bg-gray-200 border-b">
            <th class="p-3 text-center w-1/4">Subject</th>
            <th class="p-3 text-center w-1/4">Credit</th>
            <th class="p-3 text-center w-1/4">Absence</th>
            <th class="p-3 text-center w-1/4">Score</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in data[selectedYear]?.semester1 || []"
            :key="index"
            class="border-b"
          >
            <td class="p-3 text-center">{{ item.subject }}</td>
            <td class="p-3 text-center">{{ item.credit }}</td>
            <td class="p-3 text-center">{{ item.absence }}</td>
            <td class="p-3 text-center">{{ item.score }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Semester 2 -->
    <h2 class="font-bold mb-2">Semester 2</h2>
    <div v-if="data[selectedYear]" class="bg-white p-4 rounded-lg shadow-lg text-center">
      <table class="min-w-full border-collapse text-center table-fixed">
        <thead>
          <tr class="bg-gray-200 border-b ">
            <th class="p-2 text-center w-1/4">Subject</th>
            <th class="p-2 text-center w-1/4">Credit</th>
            <th class="p-2 text-center w-1/4">Absence</th>
            <th class="p-2 text-center w-1/4">Score</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in data[selectedYear]?.semester2 || []"
            :key="index"
            class="border-b"
          >
            <td class="p-2 text-center">{{ item.subject }}</td>
            <td class="p-2 text-center">{{ item.credit }}</td>
            <td class="p-2 text-center">{{ item.absence }}</td>
            <td class="p-2 text-center">{{ item.score }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

const years = ["Year1", "Year2", "Year3"];
const selectedYear = ref(years[0]);

const data = {
  Year1: {
    semester1: [
      { subject: "Calculus III", credit: 2, absence: 0, score: 10 },
      { subject: "Electricity", credit: 3, absence: 2, score: 10 },
      { subject: "Linear Algebra", credit: 2, absence: 4, score: 10 },
      { subject: "Mechanic II", credit: 3, absence: 3, score: 10 },
    ],
    semester2: [
      { subject: "Calculus III", credit: 2, absence: 0, score: 10 },
      { subject: "Electricity", credit: 3, absence: 2, score: 10 },
      { subject: "Linear Algebra", credit: 2, absence: 4, score: 10 },
      { subject: "Mechanic II", credit: 3, absence: 3, score: 10 },
    ],
  },
  Year2: {
    semester1: [
      { subject: "Calculus III", credit: 2, absence: 0, score: 10 },
      { subject: "Electricity", credit: 3, absence: 2, score: 10 },
      { subject: "Linear Algebra", credit: 2, absence: 4, score: 10 },
      { subject: "Mechanic II", credit: 3, absence: 3, score: 10 },
    ],
    semester2: [
      { subject: "Calculus III", credit: 2, absence: 0, score: 10 },
      { subject: "Electricity", credit: 3, absence: 2, score: 10 },
      { subject: "Linear Algebra", credit: 2, absence: 4, score: 10 },
      { subject: "Mechanic II", credit: 3, absence: 3, score: 10 },
    ],
  },
  Year3: {
    semester1: [
      { subject: "Programming", credit: 3, absence: 0, score: 10 },
      { subject: "Database", credit: 3, absence: 1, score: 9 },
    ],
    semester2: [
      { subject: "Networking", credit: 3, absence: 2, score: 8 },
      { subject: "AI Basics", credit: 2, absence: 0, score: 10 },
    ],
  },
};
</script>

