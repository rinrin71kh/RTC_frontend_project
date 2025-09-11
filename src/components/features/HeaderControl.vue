<template>
  <div class="w-full flex justify-between items-center bg-[#235AA6] px-12">
    <h1 :class="['text-xl text-white font-bold', locale === 'kh' ? 'khmer-text' : '']">
      {{ t(authStore.userRole) }}
    </h1>
    <!-- Right side - Controls -->
    <div class="flex items-center gap-4">
      <Bell class="text-white" />
      <ChangeLanguage class="text-white" />

      <!-- User Profile Dropdown -->
      <div
        class="relative"
        @mouseenter="showDropdown"
        @mouseleave="hideDropdown"
      >
        <button
          @click="toggleDropdown"
          class="flex items-center gap-2 px-2 py-1 rounded"
        >
          <img src="/logo.png" alt="Logo" class="w-15 h-15 rounded-full" />
          <p class="text-white">{{ authStore.user?.name || t('user') }}</p>
        </button>

        <!-- Dropdown Menu -->
        <div
          v-if="isDropdownOpen"
          class="absolute right-0 top-full mt-2 w-50 bg-[#E3E3E3] rounded-lg shadow-lg overflow-hidden z-50"
          @mouseenter="showDropdown"
          @mouseleave="hideDropdown"
        >
          <!-- Menu Items -->
          <div class="py-2">
            <button
              @click="viewProfile"
              class="flex items-center gap-3 w-full px-4 py-3 text-black"
            >
              <img src="/logo.png" alt="Profile" class="w-15 rounded-full" />
              <span>
              <template v-if="authStore.userRole === 'student'">Student Profile</template>
              <template v-else-if="authStore.userRole === 'teacher'">Teacher Profile</template>
              <template v-else-if="authStore.userRole === 'hod'">Head of Department Profile</template>
              <template v-else>Profile</template>
            </span>
            </button>

            <button
              @click="logout"
              class="flex items-center justify-center w-full my-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
            >
              <LogOut class="w-4 h-4" />
              <span :class="locale === 'kh' ? 'khmer-text' : ''">{{ t('logout') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>

import { ref, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuthStore } from "@/stores/Authentication/authStore.js";
import ChangeLanguage from "@/components/language/ChangLanguage.vue";
import { Bell, LogOut } from "lucide-vue-next";
import { getStudentProfile } from '@/stores/Student/StudentProfile'

const { t, locale } = useI18n();

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const isDropdownOpen = ref(false);
let hoverTimeout = null;

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value;
};

const showDropdown = () => {
  if (hoverTimeout) {
    clearTimeout(hoverTimeout);
  }
  isDropdownOpen.value = true;
};

const hideDropdown = () => {
  hoverTimeout = setTimeout(() => {
    isDropdownOpen.value = false;
  }, 150); // Small delay to prevent flickering when moving between elements
};

const viewProfile = () => {
  let profileRoute = '/en/student/Student-Profile';
  if (authStore.userRole === 'student') profileRoute = '/en/student/Student-Profile';
  else if (authStore.userRole === 'teacher') profileRoute = '/teacher/profile';
  else if (authStore.userRole === 'hod') profileRoute = '/hod/profile';
  // Add more roles as needed

  router.push(profileRoute);
  isDropdownOpen.value = false;
};

const logout = () => {
  authStore.logout();
  const currentLang = route.params.lang || "en";
  router.push(`/${currentLang}/login`);
  isDropdownOpen.value = false;
};

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
  if (!event.target.closest(".relative")) {
    isDropdownOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
  if (hoverTimeout) {
    clearTimeout(hoverTimeout);
  }
});
</script>
