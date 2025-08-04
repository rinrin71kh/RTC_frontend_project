
import HelloWorld from '@/components/HelloWorld.vue';
import Login from '@/views/Authentication/Login.vue';
import { createRouter, createWebHistory } from 'vue-router';

const routes = [
    
    {
        path: '/hello',
        name: 'Home',
        component: HelloWorld,
    },
    {
        path: '/',
        redirect: '/login', // Redirect root path to Login
    },

    {
        path: '/login',
        name: 'Login',
        component: Login,
    },
    
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
});

export default router;