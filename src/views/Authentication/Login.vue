<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <div
      class="flex flex-col items-center justify-center bg-[#E3E3E3] rounded-lg shadow-lg gap-5 p-13 w-full max-w-fit"
    >
      <!-- Header with Logo -->
      <div class="flex flex-col items-center gap-5">
        <img
          src="/logo.png"
          alt="Logo"
          width="120"
          height="120"
          class="mx-auto rounded-full mb-4"
        />

        <!-- Organization Name -->
        <div class="flex flex-col items-center text-center">
          <h1 class="text-sm font-medium text-[#235AA6] khmer-text-light">
            សាលាមធ្យមសិក្សា​សុខាភិបាល​ភូមិភាគបាត់ដំបង
          </h1>
          <h1
            class="text-xs text-[#235AA6] font-medium tracking-wide uppercase"
          >
            BATTAMBANG REGIONAL TRAINING CENTER FOR HEALTH
          </h1>
        </div>
      </div>

      <!-- Login Title -->
      <h3
        :class="[
          'text-2xl font-bold text-[#235AA6]',
          locale === 'kh' ? 'khmer-text' : '',
        ]"
      >
        {{ t("login") }}
      </h3>

      <!-- Login Form -->
      <form
        @submit.prevent="handleSubmit"
        class="flex flex-col gap-3 w-full max-w-md"
      >
        <!-- Error Message -->
        <div
          v-if="loginError || authStore.error"
          class="text-red-500 text-sm text-center p-2 bg-red-50 rounded-lg"
        >
          {{ loginError || authStore.error }}
        </div>

        <!-- Email Field -->
        <div class="w-full">
          <label
            :class="[
              'text-sm font-medium',
              locale === 'kh' ? 'khmer-text' : '',
            ]"
            >{{ t("email_address") }}</label
          >
          <input
            type="email"
            v-model="email"
            :placeholder="t('enter_email')"
            :disabled="authStore.isLoading"
            class="w-full p-4 border border-gray-300 rounded-2xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400 disabled:opacity-50"
            required
          />
        </div>

        <!-- Password Field -->
        <div class="w-full">
          <label
            :class="[
              'text-sm font-medium',
              locale === 'kh' ? 'khmer-text' : '',
            ]"
            >{{ t("password") }}</label
          >
          <div class="relative">
            <input
              :type="showPassword ? 'text' : 'password'"
              v-model="password"
              :placeholder="t('enter_password')"
              :disabled="authStore.isLoading"
              class="w-full p-4 pr-12 border border-gray-300 rounded-2xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400 disabled:opacity-50"
              required
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              <svg
                v-if="showPassword"
                class="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                ></path>
              </svg>
              <svg
                v-else
                class="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                ></path>
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                ></path>
              </svg>
            </button>
          </div>
        </div>

        <!-- Remember Me & Forgot Password -->
        <div class="flex items-center justify-between w-full">
          <label class="flex items-center">
            <input
              type="checkbox"
              v-model="rememberMe"
              class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
            />
            <span
              :class="[
                'ml-2 text-sm text-gray-600',
                locale === 'kh' ? 'khmer-text' : '',
              ]"
            >
              Remember me
            </span>
          </label>
          <a
            href="#"
            @click.prevent="handleForgotPassword"
            :class="[
              'text-sm text-blue-600 hover:text-blue-800',
              locale === 'kh' ? 'khmer-text' : '',
            ]"
          >
            {{ t("forgot_password") }}
          </a>
        </div>

        <!-- Language Dropdown -->
        <div class="flex items-center justify-center w-full">
          <ChangeLanguage />
        </div>

        <!-- Login Button -->
        <button
          type="submit"
          :disabled="authStore.isLoading"
          :class="[
            'w-full bg-[#235AA6] text-white font-semibold py-3 px-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
            locale === 'kh' ? 'khmer-text' : '',
          ]"
        >
          <span v-if="authStore.isLoading">{{
            t("logging_in") || "Logging in..."
          }}</span>
          <span v-else>{{ t("login") }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuthStore } from "@/stores/Authentication/authStore.js";
import ChangeLanguage from "@/components/language/ChangLanguage.vue";

const router = useRouter();
const route = useRoute();
const { t, locale } = useI18n();
const authStore = useAuthStore();

// Initialize locale from route path
onMounted(() => {
  const pathParts = route.path.split("/");
  const routeLang = pathParts[1]; // Get language from path like /en/login

  if (routeLang && ["en", "fr", "kh"].includes(routeLang)) {
    locale.value = routeLang;
    console.log("Login component: locale set from route:", routeLang);
  }

  // Set remember me checkbox based on stored preference
  rememberMe.value = authStore.isRememberMeEnabled();

  // Load saved email and password if remember me was previously enabled
  if (rememberMe.value) {
    email.value = authStore.getSavedEmail();
    password.value = authStore.getSavedPassword();
  }
});

// Debug: watch locale changes
watch(
  locale,
  (newLocale) => {
    console.log("Locale changed to:", newLocale);
  },
  { immediate: true }
);

const email = ref("");
const password = ref("");
const rememberMe = ref(false);
const showPassword = ref(false);
const loginError = ref("");

const handleSubmit = async () => {
  try {
    loginError.value = "";
    
    console.log('🔄 Starting login process for:', email.value);

    const result = await authStore.login(
      {
        email: email.value,
        password: password.value,
      },
      rememberMe.value
    );

    console.log('📋 Login result:', result);

    if (result.success) {
      const currentLang = route.params.lang || "en";
      const userRole = result.user.role;
      
      console.log('🎯 User role after login:', userRole);
      console.log('🗺️ Current language:', currentLang);
      console.log('🔑 Available USER_ROLES:', authStore.USER_ROLES);
      console.log('� Login email:', email.value);
      console.log('�🔍 Role comparison:', {
        userRole,
        ADMIN: authStore.USER_ROLES.ADMIN,
        STUDENT: authStore.USER_ROLES.STUDENT,
        TEACHER: authStore.USER_ROLES.TEACHER,
        HOD: authStore.USER_ROLES.HEAD_OF_DEPARTMENT,
        isAdmin: userRole === authStore.USER_ROLES.ADMIN,
        isStudent: userRole === authStore.USER_ROLES.STUDENT,
        isTeacher: userRole === authStore.USER_ROLES.TEACHER,
        isHOD: userRole === authStore.USER_ROLES.HEAD_OF_DEPARTMENT
      });
      
      // Safety check for teacher email pattern
      if (email.value.includes('teacher') && userRole !== authStore.USER_ROLES.TEACHER) {
        console.log('🚨 Teacher email detected but wrong role, forcing teacher redirect');
        console.log('🚨 Expected:', authStore.USER_ROLES.TEACHER, 'Got:', userRole);
        await router.push(`/${currentLang}/teacher/overview`);
        return;
      }
      
      // Redirect based on user role - Use constants for exact comparison
      if (userRole === authStore.USER_ROLES.ADMIN) {
        console.log('➡️ Redirecting to admin dashboard');
        await router.push(`/${currentLang}/admin/overview`);
      } else if (userRole === authStore.USER_ROLES.HEAD_OF_DEPARTMENT) {
        console.log('➡️ Redirecting to HOD dashboard');
        await router.push(`/${currentLang}/hod/overview`);
      } else if (userRole === authStore.USER_ROLES.TEACHER) {
        console.log('➡️ Redirecting to teacher dashboard');
        await router.push(`/${currentLang}/teacher/overview`);
      } else if (userRole === authStore.USER_ROLES.STUDENT) {
        console.log('➡️ Redirecting to student dashboard');
        await router.push(`/${currentLang}/student/overview`);
      } else {
        console.log('❓ Unknown role, checking for variations...');
        console.log('❓ Received role:', userRole, 'Type:', typeof userRole);
        console.log('❓ Expected roles:', authStore.USER_ROLES);
        
        // Check for common role variations
        const lowerRole = userRole?.toLowerCase();
        if (lowerRole === 'teacher' || lowerRole === 'teachers') {
          console.log('➡️ Found teacher variation, redirecting to teacher dashboard');
          await router.push(`/${currentLang}/teacher/overview`);
        } else if (lowerRole === 'admin' || lowerRole === 'administrator') {
          console.log('➡️ Found admin variation, redirecting to admin dashboard');
          await router.push(`/${currentLang}/admin/overview`);
        } else if (lowerRole === 'student' || lowerRole === 'students') {
          console.log('➡️ Found student variation, redirecting to student dashboard');
          await router.push(`/${currentLang}/student/overview`);
        } else if (lowerRole?.includes('head') || lowerRole?.includes('department')) {
          console.log('➡️ Found HOD variation, redirecting to HOD dashboard');
          await router.push(`/${currentLang}/hod/overview`);
        } else {
          console.log('❌ Completely unknown role, checking for teacher email override');
          if (email.value.includes('teacher')) {
            console.log('🧑‍🏫 Teacher email detected, forcing teacher route');
            await router.push(`/${currentLang}/teacher/overview`);
          } else {
            console.log('❌ No fallback available, showing error');
            console.log('❓ Final role received:', JSON.stringify(userRole));
            console.log('❓ All auth store data:', authStore.$state);
            loginError.value = "Unknown user role: " + userRole + ". Please contact support.";
            return;
          }
        }
      }
    } else {
      console.log('❌ Login failed:', result.error);
      loginError.value = result.error;
    }
  } catch (error) {
    console.error('🔥 Login error:', error);
    loginError.value = "An unexpected error occurred. Please try again.";
  }
};

// Watch for changes to rememberMe checkbox to clear preference if unchecked
watch(rememberMe, (newValue) => {
  if (!newValue) {
    // If user unchecks remember me, clear the stored preference and saved credentials
    authStore.clearRememberMePreference();
    // Don't clear the fields immediately, let user decide
  } else {
    // If user checks remember me, load saved credentials if available
    const savedEmail = authStore.getSavedEmail();
    const savedPassword = authStore.getSavedPassword();
    if (savedEmail && !email.value) {
      email.value = savedEmail;
    }
    if (savedPassword && !password.value) {
      password.value = savedPassword;
    }
  }
});

const handleForgotPassword = () => {
  // Get current language from route
  const currentLang = route.params.lang || "en";
  // Navigate to forgot password page (you can implement this later)
  console.log("Navigate to forgot password page");
  // router.push(`/${currentLang}/forgot-password`);
};
</script>

<style scoped>
.rotate-180 {
  transform: rotate(180deg);
}
</style>
