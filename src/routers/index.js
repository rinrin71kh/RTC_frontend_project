
// import Login from '@/views/Authentication/Login.vue';
import { createRouter, createWebHistory } from 'vue-router';
import { requireAuth, redirectIfAuthenticated } from './guards.js';

// Import role-specific routes
import { adminRoutes } from './admin.js';
import { hodRoutes } from './head_of_department.js';
import { teacherRoutes } from './teacher.js';
import { studentRoutes } from './student.js';
import Sidebar from '@/components/features/Sidebar.vue';
import HeaderControl from '@/components/features/HeaderControl.vue';
// import Testsidebar from '@/components/features/testsidebar.vue';

const routes = [
    // Redirect root to default language login
    {
        path: '/',
        redirect: '/en/login',
    },
    
    // Language home route
    // {
    //     path: '/:lang(en|fr|kh)',
    //     name: 'LangHome',
    //     component: ChangeLanguage
    // },
    
    // Login route with redirect guard for authenticated users
    {
        path: '/:lang(en|fr|kh)/login',
        name: 'Login',
        component: () => import('@/views/Authentication/Login.vue'),
        beforeEnter: redirectIfAuthenticated
    },
    


    
    // General dashboard route that redirects based on role
    // {
    //     path: '/:lang(en|fr|kh)/dashboard',
    //     name: 'Dashboard',
    //     component: ChangeLanguage,
    //     beforeEnter: requireAuth
    // },

    // Role-specific routes
    ...adminRoutes,
    ...hodRoutes,
    ...teacherRoutes,
    ...studentRoutes,
    
    // Language change route
    // {
    //     path: '/:lang(en|fr|kh)/changelanguage',
    //     name: 'ChangeLanguage',
    //     component: ChangeLanguage,
    // },
    
    // Fallback routes for backward compatibility
    // {
    //     path: '/login',
    //     redirect: '/en/login',
    // },
    // {
    //     path: '/changelanguage',
    //     redirect: '/en/changelanguage',
    // },
    // {
    //     path: '/admin',
    //     redirect: '/en/admin',
    // },
    // {
    //     path: '/hod',
    //     redirect: '/en/hod',
    // },
    // {
    //     path: '/teacher',
    //     redirect: '/en/teacher',
    // },
    // {
    //     path: '/student',
    //     redirect: '/en/student',
    // },
    {
        path:'/admin',
        name: 'admin-dashboard',
        component: () => import('@/views/admins/Dashboard.vue'),
    },
    // {
    //     path:'/sidebar',
    //     name: 'Sidebar',
    //     component: Sidebar,
    // },
    {
        path:'/headercontrol',
        name: 'HeaderControl',
        component: HeaderControl,
    },
    // {
    //     path:'/testsidebar',
    //     name: 'Testsidebar',
    //     component: Testsidebar,
    // },

    // Global catch-all route for any invalid paths
    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: () => import('@/views/404.vue')
    }

];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
});

// Navigation guard to sync route language with i18n locale
router.beforeEach(async (to, from, next) => {
    const locale = to.params.lang;
    
    if (locale) {
        try {
            const { i18n } = await import('@/main.js');
            if (i18n.global.locale.value !== locale) {
                i18n.global.locale.value = locale;
                console.log('Route changed locale to:', locale);
            }
        } catch (error) {
            console.error('Error setting locale:', error);
        }
    }
    
    next();
});

export default router;