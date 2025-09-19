<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- Academic Year Selector -->
    <div class="mb-4">
      <select
        v-model="selectedYear"
        class="border border-gray-700 p-2 rounded-[10px] w-40 text-center"
      >
        <option disabled value="">Academic Year</option>
        <option v-for="year in years" :key="year" :value="year">
          {{ year }}
        </option>
      </select>
    </div>

    <!-- Semester 1 -->
    <h2 class="font-bold mb-2">Semester 1</h2> 
    <div
      v-if="academicData[selectedYear]"
      class="mb-6 bg-white rounded-xl shadow-lg text-center overflow-hidden"
    >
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
            v-for="(item, index) in academicData[selectedYear]?.semester1 || []"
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
    <div
      v-if="academicData[selectedYear]"
      class="bg-white rounded-lg shadow-lg text-center overflow-hidden"
    >
      <table class="min-w-full border-collapse text-center table-fixed">
        <thead>
          <tr class="bg-gray-200 border-b">
            <th class="p-2 text-center w-1/4">Subject</th>
            <th class="p-2 text-center w-1/4">Credit</th>
            <th class="p-2 text-center w-1/4">Absence</th>
            <th class="p-2 text-center w-1/4">Score</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in academicData[selectedYear]?.semester2 || []"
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
import { ref, onMounted } from "vue";
import { getAcademicInfo } from "@/stores/Student/AcademicInfo";

const years = ref([]);
const selectedYear = ref("");
const academicData = ref({});

onMounted(async () => {
  try {
    const response = await getAcademicInfo(); // call API
    console.log("Academic Info (raw):", response);

    // ✅ Get duration from backend
    const durationYears =
      response.user?.user_detail?.program?.duration_years || 4;

    // ✅ Generate Year1 → YearN
    years.value = Array.from({ length: durationYears }, (_, i) => `Year${i + 1}`);
    selectedYear.value = years.value[0]; // default first year

    // ✅ Initialize academicData for each year
    const mappedData = {};
    years.value.forEach((year) => {
      mappedData[year] = { semester1: [], semester2: [] };
    });

    // ✅ Fill Year1 from groups (backend currently only returns Year1 groups)
    if (response.groups) {
      mappedData["Year1"].semester1 = response.groups
        .filter((g) => g.semester_number === 1)
        .map((g) => ({
          subject: g.name || "Unknown Subject",
          credit: "-", // backend doesn’t provide
          absence: "-", // backend doesn’t provide
          score: "-", // backend doesn’t provide
        }));

      mappedData["Year1"].semester2 = response.groups
        .filter((g) => g.semester_number === 2)
        .map((g) => ({ 
          subject: g.name || "Unknown Subject",
          credit: "-",
          absence: "-",
          score: "-",
        }));
    }

    academicData.value = mappedData;
    console.log("📌 academicData mapped:", academicData.value);
  } catch (error) {
    console.error("❌ Failed to fetch academic info:", error);
  }
});
</script>
 