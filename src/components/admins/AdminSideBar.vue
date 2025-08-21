<script setup lang="ts">
import { defineProps, withDefaults, computed } from "vue";
import { useRoute } from "vue-router";
import NavMain from "@/components/features/NavMain.vue";

import { Sidebar, SidebarContent } from "@/components/ui/sidebar";
import {
  Book,
  CalendarDays,
  Gauge,
  HomeIcon,
  User,
  UserCheck,
  Clock,
  Users,
  Building,
  BookOpen,
  MapPin,
} from "lucide-vue-next";
import SidebarTrigger from "../ui/sidebar/SidebarTrigger.vue";

const props = withDefaults(
  defineProps<{
    collapsible?: "offcanvas" | "icon" | "none";
    isOpen?: boolean;
  }>(),
  {
    collapsible: "icon",
    isOpen: false,
  }
);

const route = useRoute();

const data = computed(() => {
  const currentLang = route.params.lang || "en";
  const currentPath = route.path;

  return {
    navMain: [
      {
        title: "Overview",
        url: `/${currentLang}/admin/overview`,
        icon: Gauge,
        isActive: currentPath.includes("/admin/overview"),
      },
      {
        title: "Students Management",
        url: `/${currentLang}/admin/students`,
        icon: User,
        isActive: currentPath.includes("/admin/students"),
      },
      {
        title: "Teachers Management",
        url: `/${currentLang}/admin/teachers`,
        icon: UserCheck,
        isActive: currentPath.includes("/admin/teachers"),
      },
      {
        title: "Head-of-Department Management",
        url: `/${currentLang}/admin/hod`,
        icon: User,
        isActive: currentPath.includes("/admin/hod"),
      },
      {
        title: "Programs Management",
        url: `/${currentLang}/admin/programs`,
        icon: Book,
        isActive: currentPath.includes("/admin/programs"),
      },
      {
        title: "Departments Management",
        url: `/${currentLang}/admin/departments`,
        icon: Building,
        isActive: currentPath.includes("/admin/departments"),
      },
      {
        title: "Subjects Management",
        url: `/${currentLang}/admin/subjects`,
        icon: BookOpen,
        isActive: currentPath.includes("/admin/subjects"),
      },
      {
        title: "Groups Management",
        url: `/${currentLang}/admin/groups`,
        icon: Users,
        isActive: currentPath.includes("/admin/groups"),
      },
      {
        title: "Location Management",
        url: `/${currentLang}/admin/location`,
        icon: MapPin,
        isActive: currentPath.includes("/admin/location"),
      },
      {
        title: "Timetable",
        url: `/${currentLang}/admin/timetable`,
        icon: CalendarDays,
        isActive: currentPath.includes("/admin/timetable"),
      },
      {
        title: "Leave Request Management",
        url: `/${currentLang}/admin/leave-requests`,
        icon: Clock,
        isActive: currentPath.includes("/admin/leave-requests"),
      },
    ],
  };
});
</script>

<template>
  <Sidebar
    :collapsible="props.collapsible"
    :default-open="false"
    variant="sidebar"
    class="border-r border-gray-200 min-w-0 flex-shrink-0"
  >
    <SidebarContent class="bg-[#235AA6]">
      <!-- Sidebar Header -->
      <div class="flex items-center p-3 border-b border-white/20 gap-2">
        <SidebarTrigger class="text-white hover:bg-white/10" />
        <!-- Show title when sidebar is expanded -->
        <div class="text-white text-xl font-semibold">Management</div>
      </div>

      <!-- Navigation -->
      <div class="flex-1 overflow-y-auto">
        <NavMain :items="data.navMain" />
      </div>
    </SidebarContent>
  </Sidebar>
</template>
