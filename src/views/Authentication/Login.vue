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
          <h1 class="text-sm font-medium text-[#235AA6] leading-tight">
            សាលាបណ្តុះបណ្តាលសុខាភិបាលតំបន់បាត់ដំបង
          </h1>
          <h1
            class="text-xs text-[#235AA6] font-medium tracking-wide uppercase"
          >
            BATTAMBANG REGIONAL TRAINING CENTER FOR HEALTH
          </h1>
        </div>
      </div>

      <!-- Login Title -->
      <h3 class="text-2xl font-bold text-[#235AA6]">Login</h3>

      <!-- Login Form -->
      <form
        @submit.prevent="handleSubmit"
        class="flex flex-col gap-3 w-full max-w-md"
      >
        <!-- Email Field -->
        <div class="w-full">
          <label class="text-sm font-medium">Email Address</label>
          <input
            type="email"
            v-model="email"
            placeholder="Enter your E-mail"
            class="w-full p-4 border border-gray-300 rounded-2xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
          />
        </div>

        <!-- Password Field -->
        <div class="w-full">
          <label class="text-sm font-medium">Password</label>
          <input
            type="password"
            v-model="password"
            placeholder="Enter your password"
            class="w-full p-4 border border-gray-300 rounded-2xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
          />
        </div>

        <!-- Language Dropdown -->
        <div class="flex items-center justify-center w-full">
          <div class="relative">
            <button
              type="button"
              @click="isLanguageDropdownOpen = !isLanguageDropdownOpen"
              class="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <span class="text-lg">{{ currentLanguage.flag }}</span>
              <span class="text-sm font-medium">{{
                currentLanguage.name
              }}</span>
              <svg
                class="w-4 h-4 transition-transform"
                :class="{ 'rotate-180': isLanguageDropdownOpen }"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            <div
              v-if="isLanguageDropdownOpen"
              class="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-10"
            >
              <button
                v-for="language in languages"
                :key="language.code"
                type="button"
                @click="handleLanguageSelect(language.code)"
                class="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg transition-colors"
                :class="{
                  'bg-blue-50 text-blue-700':
                    language.code === selectedLanguage,
                  'text-gray-700': language.code !== selectedLanguage,
                }"
              >
                <span class="text-lg">{{ language.flag }}</span>
                <span class="text-sm font-medium">{{ language.name }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Login Button -->
        <button
          type="submit"
          class="w-full bg-[#235AA6] text-white font-semibold py-3 px-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Login
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

const email = ref("");
const password = ref("");
const isLanguageDropdownOpen = ref(false);
const selectedLanguage = ref("en");

const languages = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "kh", name: "ខ្មែរ", flag: "🇰🇭" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
];

const handleSubmit = () => {
  console.log("Login attempt:", {
    email: email.value,
    password: password.value,
    language: selectedLanguage.value,
  });
};

const handleLanguageSelect = (langCode) => {
  selectedLanguage.value = langCode;
  isLanguageDropdownOpen.value = false;
  router.push(`/${langCode}/login`);
};

const currentLanguage = computed(() => {
  return (
    languages.find((lang) => lang.code === selectedLanguage.value) ||
    languages[0]
  );
});
</script>

<style scoped>
.rotate-180 {
  transform: rotate(180deg);
}
</style>
