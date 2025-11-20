import {createWebHashHistory, createRouter} from 'vue-router'
import Home from "../pages/Home.vue";
import Login from "../pages/Login.vue";
import Admin from "../pages/Admin.vue";

const routes = [
    {path: "/", component: Login},
    {path: "/home", component: Home},
    {path: "/admin", component: Admin},
]

export const router = createRouter({
    history: createWebHashHistory(),
    routes,
})