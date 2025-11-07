import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

/* Layout */
import Layout from '@/layout'

/**
 * Note: sub-menu only appear when route children.length >= 1
 * Detail see: https://panjiachen.github.io/vue-element-admin-site/guide/essentials/router-and-nav.html
 *
 * hidden: true                   if set true, item will not show in the sidebar(default is false)
 * alwaysShow: true               if set true, will always show the root menu
 *                                if not set alwaysShow, when item has more than one children route,
 *                                it will becomes nested mode, otherwise not show the root menu
 * redirect: noRedirect           if set noRedirect will no redirect in the breadcrumb
 * name:'router-name'             the name is used by <keep-alive> (must set!!!)
 * meta : {
    roles: ['admin','editor']    control the page roles (you can set multiple roles)
    title: 'title'               the name show in sidebar and breadcrumb (recommend set)
    icon: 'svg-name'/'el-icon-x' the icon show in the sidebar
    breadcrumb: false            if set false, the item will hidden in breadcrumb(default is true)
    activeMenu: '/example/list'  if set path, the sidebar will highlight the path you set
  }
 */

/**
 * constantRoutes
 * a base page that does not have permission requirements
 * all roles can be accessed
 */
export const constantRoutes = [
  {
    path: '/login',
    component: () => import('@/views/login/index'),
    hidden: true
  },

  {
    path: '/404',
    component: () => import('@/views/404'),
    hidden: true
  },

  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [{
      path: 'dashboard',
      name: 'Dashboard',
      component: () => import('@/views/dashboard/index'),
      meta: { title: '首页', icon: 'dashboard' }
    }]
  },

  {
    path: '/user',
    component: Layout,
    redirect: '/user/list',
    name: 'User',
    meta: { title: '用户管理', icon: 'user' },
    children: [
      {
        path: 'list',
        name: 'UserList',
        component: () => import('@/views/user/list'),
        meta: { title: '用户列表', icon: 'user' }
      }
    ]
  },

  {
    path: '/device',
    component: Layout,
    redirect: '/device/list',
    name: 'Device',
    meta: { title: '设备管理', icon: 'el-icon-s-platform' },
    children: [
      {
        path: 'list',
        name: 'DeviceList',
        component: () => import('@/views/device/list'),
        meta: { title: '设备列表', icon: 'el-icon-s-platform' }
      }
    ]
  },

  {
    path: '/sensor',
    component: Layout,
    redirect: '/sensor/list',
    name: 'Sensor',
    meta: { title: '传感器管理', icon: 'el-icon-s-data' },
    children: [
      {
        path: 'list',
        name: 'SensorList',
        component: () => import('@/views/sensor/list'),
        meta: { title: '传感器列表', icon: 'el-icon-s-data' }
      }
    ]
  },

  {
    path: '/motor-fan',
    component: Layout,
    redirect: '/motor-fan/list',
    name: 'MotorFan',
    meta: { title: '风机管理', icon: 'el-icon-s-operation' },
    children: [
      {
        path: 'list',
        name: 'MotorFanList',
        component: () => import('@/views/motor/list'),
        meta: { title: '风机列表', icon: 'el-icon-s-operation' }
      }
    ]
  },

  {
    path: '/frequency-motor',
    component: Layout,
    redirect: '/frequency-motor/list',
    name: 'FrequencyMotor',
    meta: { title: '变频电机管理', icon: 'el-icon-s-tools' },
    children: [
      {
        path: 'list',
        name: 'FrequencyMotorList',
        component: () => import('@/views/motor/frequency'),
        meta: { title: '变频电机列表', icon: 'el-icon-s-tools' }
      }
    ]
  },

  {
    path: '/warning',
    component: Layout,
    redirect: '/warning/list',
    name: 'Warning',
    meta: { title: '报警管理', icon: 'el-icon-bell' },
    children: [
      {
        path: 'list',
        name: 'WarningList',
        component: () => import('@/views/warning/list'),
        meta: { title: '报警记录', icon: 'el-icon-bell' }
      }
    ]
  },

  // 404 page must be placed at the end !!!
  { path: '*', redirect: '/404', hidden: true }
]

const createRouter = () => new Router({
  // mode: 'history', // require service support
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

const router = createRouter()

// Detail see: https://github.com/vuejs/vue-router/issues/1234#issuecomment-357941465
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher // reset router
}

export default router