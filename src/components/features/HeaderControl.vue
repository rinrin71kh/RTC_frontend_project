<template>
  <div class="w-full flex justify-between items-center bg-[#235AA6] px-12">
    <h1 :class="['text-xl text-white font-bold', khmerTextClass]">
      {{ roleDisplay }}
    </h1>
    <!-- Right side - Controls -->
    <div class="flex items-center gap-4">
      <Bell class="w-4 h-4 text-white" />
      <ChangeLanguage class="text-white" />
      <!-- User Profile Dropdown -->
      <div
        ref="dropdownRef"
        class="relative"
        @mouseenter="showDropdown"
        @mouseleave="hideDropdown"
      >
        <button
          @click="toggleDropdown"
          class="flex items-center gap-2 px-2 py-1 rounded"
          aria-label="Toggle user profile dropdown"
          :aria-expanded="isDropdownOpen"
        >
          <img 
            :src="profile.photo 
              ? `https://ccunlms.com/api_smis_hospital/storage/${profile.photo}` 
              : image"
            alt="Profile photo"
            class="w-12 h-12 object-cover rounded-full"
          />

          <p class="text-white">{{ profile.name }}</p>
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
              <img 
                :src="profile.photo ? `https://ccunlms.com/api_smis_hospital/storage/${profile.photo}` : image"
                alt="Profile Photo" class="w-12 h-12 object-cover rounded-full" />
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
import { ref, reactive, computed, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuthStore } from "@/stores/Authentication/authStore.js";
import ChangeLanguage from "@/components/language/ChangLanguage.vue";
import { Bell, LogOut } from "lucide-vue-next";
import { getStudentProfile } from '@/stores/Student/StudentProfile';
// import { getTeacherProfile } from '@/stores/Teacher/TeacherProfile';
// import { getHodProfile } from '@/stores/Hod/HodProfile';
import image from '@/assets/default-avatar.png';
const { t, locale } = useI18n();
const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const dropdownRef = ref(null);
const isDropdownOpen = ref(false);
const hoverTimeout = ref(null);
const error = ref(null);
const loading = ref(false);

const profile = reactive({
  name: '',
  photo:''
});

const khmerTextClass = computed(() => (locale.value === 'kh' ? 'khmer-text' : ''));
const roleDisplay = computed(() => t(authStore.userRole) || authStore.userRole);

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value;
};

const showDropdown = () => {
  if (hoverTimeout.value) {
    clearTimeout(hoverTimeout.value);
  }
  isDropdownOpen.value = true;
};

const hideDropdown = () => {
  hoverTimeout.value = setTimeout(() => {
    isDropdownOpen.value = false;
  }, 150);
};

const viewProfile = () => {
  let profileRoute;
  if (authStore.userRole.toLowerCase() === 'student') { 
    profileRoute = `/${locale.value}/student/student-profile`;
  } 
  else if (authStore.userRole.toLowerCase() === 'teacher') {
    profileRoute = `/${locale.value}/teacher/teacher-profile`; 
  } 
  else if (authStore.userRole.toLowerCase() === 'hod') {
    profileRoute = `/${locale.value}/hod/profile`;
  }
  router.push(profileRoute);
  isDropdownOpen.value = false;
};

const logout = () => {
  authStore.logout();
  const currentLang = route.params.lang || "en";
  router.push(`/${currentLang}/login`);
  isDropdownOpen.value = false;
};

const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    isDropdownOpen.value = false;
  }
};

onMounted(async () => {
  document.addEventListener("click", handleClickOutside);
  try {
    loading.value = true;
    const data = await getStudentProfile(); // Replace with role-based fetching if needed
    profile.name = data?.user?.name || '';
    profile.photo = data.user.user_detail?.profile_picture || '';
  } catch (err) {
    console.error('❌ Failed to fetch profile:', err);
    error.value = err.message || 'Unknown error';
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
  if (hoverTimeout.value) {
    clearTimeout(hoverTimeout.value);
  }
});
</script>

