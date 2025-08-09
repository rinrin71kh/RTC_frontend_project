import AdminDashboard from '@/views/admins/Overview.vue';
import { requireRole } from './guards.js';

export const adminRoutes = [
  {
    path: '/:lang(en|fr|kh)/admin',
    name: 'AdminLayout',
    // meta: { requiresAuth: true, role: 'admin' },
    // beforeEnter: requireRole('admin'),
    component: () => import('@/views/admins/Dashboard.vue'),
    children: [
      // Redirect admin root to overview
      {
        path: '',
        redirect: to => `${to.path}/overview`
      },
      {
        path: 'overview',
        name: 'AdminOverview',
        component: () => import('@/views/admins/Overview.vue'),
      },
      {
        path: 'students',
        name: 'AdminStudentManagement',
        component: () => import('@/views/admins/StudentManagement.vue'),
      },
      {
        path: 'teachers',
        name: 'AdminTeacherManagement',
        component: () => import('@/views/admins/TeacherManagement.vue'),
      },
      {
        path: 'hod',
        name: 'AdminHODManagement',
        component: () => import('@/views/admins/HODManagement.vue'),
      },
      {
        path: 'programs',
        name: 'AdminProgramManagement',
        component: () => import('@/views/admins/ProgramManagement.vue'),
      },
      {
        path: 'timetable',
        name: 'AdminTimeTable',
        component: () => import('@/views/admins/TimeTable.vue'),
      },
      {
        path: 'leave-requests',
        name: 'AdminLeaveRequestManagement',
        component: () => import('@/views/admins/LeaveRequestManagement.vue'),
      },
      // Catch-all route for invalid admin paths
      {
        path: ':pathMatch(.*)*',
        redirect: to => `/${to.params.lang}/admin/overview`
      }
    ]
  }
];