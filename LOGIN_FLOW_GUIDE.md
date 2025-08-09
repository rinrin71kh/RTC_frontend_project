# Admin Login Flow Guide

## Complete Connection Flow

### 1. **Login Process**

- User visits `/` → automatically redirects to `/en/login`
- User can login with admin credentials:
  - **Email**: `admin@rtc.edu.kh`
  - **Password**: `password123`

### 2. **Login Success Redirect**

- After successful admin login, the system redirects to: `/{currentLang}/admin/dashboard`
- This loads the Admin Dashboard layout with sidebar navigation

### 3. **Admin Dashboard Structure**

```
/en/admin/dashboard
├── Header.vue (top navigation)
├── HeaderControl.vue (user controls & logout)
├── AdminSideBar.vue (left navigation)
└── AdminDashboard.vue (main content via router-view)
```

### 4. **Logout Process**

- Click on user profile in HeaderControl
- Select "Log out" from dropdown
- System calls `authStore.logout()`
- Redirects back to: `/{currentLang}/login`

## Key Files Connected

### Router Configuration (`/routers/admin.js`)

```javascript
{
  path: '/:lang(en|fr|kh)/admin',
  component: () => import('@/views/admins/Dashboard.vue'),
  children: [
    {
      path: 'dashboard',
      name: 'AdminDashboard',
      component: () => import('@/views/Dashboard/AdminDashboard.vue'),
    }
  ]
}
```

### Login Component (`/views/Authentication/Login.vue`)

- Handles authentication
- Redirects admin users to `/admin/dashboard` on success

### HeaderControl Component (`/components/features/HeaderControl.vue`)

- Shows user name from `authStore.user.name`
- Logout button calls `authStore.logout()` and redirects to login

### Auth Store (`/stores/Authentication/authStore.js`)

- Manages user authentication state
- Handles login/logout operations
- Stores user role and permissions

## Test the Flow

1. **Start Development Server**

   ```bash
   npm run dev
   ```

2. **Visit Application**

   - Go to: `http://localhost:5174`
   - Should redirect to: `http://localhost:5174/en/login`

3. **Login as Admin**

   - Email: `admin@rtc.edu.kh`
   - Password: `password123`
   - Should redirect to: `http://localhost:5174/en/admin/dashboard`

4. **Test Logout**
   - Click on user profile in top-right
   - Click "Log out"
   - Should redirect back to: `http://localhost:5174/en/login`

## Available Test Accounts

| Role               | Email              | Password    | Redirect URL          |
| ------------------ | ------------------ | ----------- | --------------------- |
| Admin              | admin@rtc.edu.kh   | password123 | /en/admin/dashboard   |
| Head of Department | hod@rtc.edu.kh     | password123 | /en/hod/dashboard     |
| Teacher            | teacher@rtc.edu.kh | password123 | /en/teacher/dashboard |
| Student            | student@rtc.edu.kh | password123 | /en/student/dashboard |

## Features Working

✅ **Login with admin credentials**  
✅ **Auto-redirect to admin dashboard**  
✅ **Display admin user name in header**  
✅ **Logout functionality**  
✅ **Redirect back to login after logout**  
✅ **Language-aware routing**  
✅ **Remember me functionality**  
✅ **Responsive layout with sidebar**

The complete login → dashboard → logout flow is now fully connected and working!
