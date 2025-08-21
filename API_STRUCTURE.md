# Larnik E-Learning Platform - API Structure

## 🏗️ **Clean, Organized API Structure**

All APIs are organized by functionality with clear separation of concerns.

---

## 📍 **API Base URL**
```
http://localhost:5000/api
```

---

## 🏠 **Public Routes** (`/api`)
*No authentication required*

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/home` | GET | Homepage data (featured courses, categories, stats) |
| `/about` | GET | About page data (platform statistics) |
| `/categories` | GET | Get all categories with subcategories |
| `/courses` | GET | Browse courses with pagination & filters |
| `/courses/search` | GET | Search courses by query, category, level, price |
| `/courses/:courseId` | GET | Get single course details |
| `/blogs` | GET | Get published blog posts |
| `/blogs/:blogId` | GET | Get single blog post |

---

## 🔐 **Authentication Routes** (`/api/auth`)
*No authentication required*

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/login` | POST | Login for non-student roles (email + password) |
| `/student/otp` | POST | Send OTP to student (email/phone) |
| `/student/verify-otp` | POST | Verify OTP and login student |
| `/student/signup` | POST | Student registration |
| `/refresh` | POST | Refresh JWT token |

---

## 👨‍🎓 **Student Routes** (`/api/student`)
*Requires student authentication*

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/profile` | GET | Get student profile |
| `/profile` | PUT | Update student profile |
| `/dashboard` | GET | Get student dashboard data |
| `/courses/:courseId/review` | POST | Submit course review |

### **Course Learning**
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/courses/:courseId/content` | GET | Get course content (videos, notes, MCQs) |
| `/videos/:videoId` | GET | Get video details |
| `/notes/:notesId` | GET | Get notes file |
| `/modules/:moduleId/mcqs` | GET | Get module MCQs |
| `/modules/:moduleId/submit-mcq` | POST | Submit MCQ answers |

### **Payments & Enrollment**
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/payment/create-order` | POST | Create Razorpay order |
| `/payment/verify` | POST | Verify payment |
| `/enrollments` | GET | Get student enrollments |
| `/courses/:courseId/certificate` | POST | Request completion certificate |

---

## 👑 **Super Admin Routes** (`/api/super-admin`)
*Requires super_admin authentication*

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/pending-courses` | GET | Get courses pending approval |
| `/courses/:courseId/status` | PUT | Approve/reject course |
| `/stats` | GET | Get platform statistics |
| `/activities` | GET | Get recent activities |

### **Finance Management**
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/payments` | GET | Get all payments |
| `/payment-stats` | GET | Get payment statistics |
| `/settlements` | GET | Get teacher settlements |
| `/settlements` | POST | Process teacher settlement |

### **Blog Management**
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/blogs` | POST | Create new blog post |
| `/blogs/:blogId` | PUT | Update blog post |
| `/blogs/:blogId/publish` | POST | Publish blog post |

---

## 👨‍💼 **Sub Admin Routes** (`/api/sub-admin`)
*Requires sub_admin authentication*

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/teachers` | GET | Get all teachers |
| `/students` | GET | Get all students |
| `/pending-courses` | GET | Get courses pending approval |
| `/courses/:courseId/status` | PUT | Approve/reject course |

---

## 👨‍🏫 **Teacher Routes** (`/api/teacher`)
*Requires teacher authentication*

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/courses` | GET | Get teacher's courses |
| `/courses` | POST | Create new course |
| `/courses/:courseId` | PUT | Update course |
| `/courses/:courseId/enrollments` | GET | Get course enrollments |
| `/earnings` | GET | Get teacher earnings |

---

## 🤝 **Referral Partner Routes** (`/api/referral`)
*Requires referral_partner authentication*

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/profile` | GET | Get referral partner profile |
| `/stats` | GET | Get referral statistics |
| `/referral-link` | GET | Get referral link & code |
| `/wallet` | GET | Get wallet balance |

---

## 🏛️ **University Routes** (`/api/university`)
*Requires university authentication*

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/profile` | GET | Get university profile |
| `/courses` | GET | Get university courses |
| `/teachers` | GET | Get university teachers |
| `/students` | GET | Get university students |

---

## 🔒 **Authentication Flow**

1. **Login/Signup** → Get `token` and `refreshToken`
2. **Store tokens** in localStorage/sessionStorage
3. **Include token** in Authorization header: `Bearer <token>`
4. **Refresh token** when current token expires

```javascript
// Example axios interceptor
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## 📱 **Frontend Integration**

### **Key Pages & APIs**

| Page | Route | API Endpoint |
|------|-------|--------------|
| Homepage | `/` | `GET /api/home` |
| About | `/about` | `GET /api/about` |
| Courses | `/courses` | `GET /api/courses` |
| Login | `/login` | `POST /api/auth/login` |
| Signup | `/signup` | `POST /api/auth/student/signup` |
| Student Dashboard | `/dashboard` | `GET /api/student/dashboard` |
| Course Details | `/courses/:id` | `GET /api/courses/:id` |

---

## 🧪 **Testing**

Use the provided Postman collection: `Larnik Frontend APIs.postman_collection.json`

Set environment variables:
- `baseUrl`: `http://localhost:5000/api`
- `token`: Your JWT token after login

---

## 🚀 **Quick Start**

1. **Start backend**: `npm run dev`
2. **Test public APIs**: `GET /api/home`, `GET /api/courses`
3. **Test auth**: `POST /api/auth/student/signup`
4. **Test protected routes**: Include `Authorization: Bearer <token>` header

---

## ✨ **Benefits of This Structure**

- **Clean Separation**: Each role has its own route file
- **Easy Maintenance**: Controllers handle business logic, routes handle API structure
- **Clear Authentication**: Each route file shows required authentication level
- **Frontend Ready**: APIs designed for React integration
- **Scalable**: Easy to add new features and routes

