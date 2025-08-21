# Larnik E-Learning Platform - Backend

A production-ready MERN stack backend for the Larnik E-Learning Platform with comprehensive features for online education management.

## 🚀 Features

### Authentication & Authorization
- **JWT-based authentication** with refresh token support
- **Role-Based Access Control (RBAC)** for all user types
- **OTP login** for students via SMS or Email
- **Password-based login** for other roles
- **Secure password hashing** with bcrypt

### User Management
- **Super Admin**: Platform-wide management and oversight
- **Sub Admin**: Limited administrative capabilities
- **University**: Course and teacher management
- **Teacher**: Course creation and student management
- **Student**: Course enrollment and learning
- **Referral Partner**: Commission-based referral system

### Course Management
- **Hierarchical structure**: Category → Sub-Category → Modules → Content
- **Content types**: Videos, PDFs, MCQs
- **Sequential learning**: Locked module progression
- **Auto-assessment**: MCQ-based evaluation with 33% pass threshold

### Payment Integration
- **Razorpay integration** for secure payments
- **Order creation and capture**
- **Refund processing**
- **Webhook handling**
- **Referral commission calculation**

### Certificate System
- **Auto-generation** after course completion
- **PDF certificates** with PDFKit
- **QR code integration** for verification
- **Email delivery** to students
- **Unique certificate IDs**

### Analytics & Reporting
- **Comprehensive metrics** for all user types
- **Enrollment trends** and revenue analytics
- **Course performance** tracking
- **Export capabilities** (CSV/Excel)
- **Real-time dashboard** data

### File Management
- **Secure file uploads** with Multer
- **Video support** (MP4, AVI, MOV)
- **Document support** (PDF, DOC, DOCX, PPT)
- **Image support** (JPEG, PNG, GIF)
- **File size limits** and type validation

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT + bcrypt
- **File Uploads**: Multer
- **Payments**: Razorpay SDK
- **PDF Generation**: PDFKit
- **QR Codes**: qrcode
- **Email**: Nodemailer
- **Security**: Helmet, CORS, Rate Limiting

## 📁 Project Structure

```
backend/
│── src/
│   ├── config/           # Configuration files
│   │   ├── database.js   # MongoDB connection
│   │   ├── jwt.js        # JWT utilities
│   │   ├── razorpay.js   # Razorpay config
│   │   └── email.js      # Email configuration
│   ├── models/           # Mongoose schemas
│   │   ├── SuperAdmin.js
│   │   ├── SubAdmin.js
│   │   ├── University.js
│   │   ├── Teacher.js
│   │   ├── Student.js
│   │   ├── ReferralPartner.js
│   │   ├── Course.js
│   │   ├── Module.js
│   │   ├── Video.js
│   │   ├── Notes.js
│   │   ├── MCQ.js
│   │   ├── Certificate.js
│   │   ├── Payment.js
│   │   ├── Wallet.js
│   │   ├── Notification.js
│   │   └── Analytics.js
│   ├── controllers/      # Business logic (if needed)
│   ├── routes/           # API route definitions
│   │   ├── auth.js       # Authentication routes
│   │   ├── superAdmin.js # Super admin management
│   │   ├── university.js # University operations
│   │   ├── teacher.js    # Teacher operations
│   │   ├── student.js    # Student operations
│   │   ├── referral.js   # Referral system
│   │   ├── payment.js    # Payment processing
│   │   ├── course.js     # Course management
│   │   └── analytics.js  # Analytics and reporting
│   ├── middleware/       # Custom middleware
│   │   ├── auth.js       # JWT authentication
│   │   ├── rbac.js       # Role-based access control
│   │   └── upload.js     # File upload handling
│   ├── services/         # Business services
│   │   ├── otpService.js # OTP generation and verification
│   │   ├── paymentService.js # Payment processing
│   │   └── certificateService.js # Certificate generation
│   └── utils/            # Utility functions
│       └── helpers.js    # Common helper functions
├── uploads/              # File upload directory
├── app.js                # Main application file
├── package.json          # Dependencies and scripts
└── env.example          # Environment variables template
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- Razorpay account
- SMTP email service

### 1. Clone the repository
```bash
git clone <repository-url>
cd larnik-elearning-backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment configuration
```bash
cp env.example .env
```

Edit `.env` file with your configuration:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/larnik_elearning

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_here

# Razorpay Configuration
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### 4. Create uploads directory
```bash
mkdir uploads
```

### 5. Start the server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/student/otp/send` - Send OTP to student
- `POST /api/auth/student/otp/verify` - Verify student OTP
- `POST /api/auth/login` - Login for other roles
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Super Admin
- `POST /api/super-admin/sub-admins` - Create sub admin
- `GET /api/super-admin/sub-admins` - List sub admins
- `POST /api/super-admin/universities/approve/:id` - Approve university
- `POST /api/super-admin/teachers/approve/:id` - Approve teacher
- `POST /api/super-admin/courses/approve/:id` - Approve course
- `POST /api/super-admin/notifications` - Create bulk notification
- `GET /api/super-admin/analytics/export` - Export analytics

### Course Management
- `GET /api/course/published` - Get published courses
- `GET /api/course/:id` - Get course details
- `POST /api/course` - Create course (teacher/university)
- `PUT /api/course/:id` - Update course
- `POST /api/course/:id/modules` - Add module
- `POST /api/course/modules/:moduleId/videos` - Upload video
- `POST /api/course/modules/:moduleId/notes` - Upload notes
- `POST /api/course/modules/:moduleId/mcqs` - Add MCQ

### Student Operations
- `GET /api/student/enrolled-courses` - Get enrolled courses
- `GET /api/student/courses/:courseId/progress` - Get course progress
- `POST /api/student/courses/:courseId/mcq-submit` - Submit MCQ answers
- `POST /api/student/courses/:courseId/review` - Submit course review
- `GET /api/student/referral-code` - Get referral code

### Payment Processing
- `POST /api/payment/create-order` - Create payment order
- `POST /api/payment/capture` - Capture payment
- `POST /api/payment/webhook` - Razorpay webhook
- `POST /api/payment/refund` - Process refund
- `GET /api/payment/status/:orderId` - Check payment status

### Referral System
- `GET /api/referral/dashboard` - Referral partner dashboard
- `GET /api/referral/stats` - Referral statistics
- `GET /api/referral/wallet` - Wallet details
- `POST /api/referral/settlement-request` - Request settlement
- `GET /api/referral/referral-link` - Get referral link

### Analytics
- `GET /api/analytics/overview` - Platform overview (super admin)
- `GET /api/analytics/enrollments/trends` - Enrollment trends
- `GET /api/analytics/revenue` - Revenue analytics
- `GET /api/analytics/courses/performance` - Course performance
- `GET /api/analytics/teachers/earnings` - Teacher earnings
- `GET /api/analytics/referrals` - Referral analytics

## 🔒 Security Features

- **JWT token authentication** with refresh mechanism
- **Role-based access control** for all endpoints
- **Password hashing** with bcrypt
- **Rate limiting** to prevent abuse
- **CORS configuration** for cross-origin requests
- **Helmet middleware** for security headers
- **File upload validation** and size limits
- **Input sanitization** and validation

## 📊 Database Design

### Key Collections
- **Users**: SuperAdmin, SubAdmin, University, Teacher, Student, ReferralPartner
- **Content**: Course, Module, Video, Notes, MCQ
- **Transactions**: Payment, Wallet, Certificate
- **Analytics**: Analytics, Notification

### Indexes
- Email and phone uniqueness
- Course and user relationships
- Status and approval tracking
- Date-based queries for analytics

## 🚀 Deployment

### Production Considerations
- Use environment variables for all sensitive data
- Set up MongoDB Atlas or production MongoDB instance
- Configure proper CORS origins
- Set up SSL/TLS certificates
- Use PM2 or similar process manager
- Set up proper logging and monitoring
- Configure backup strategies

### Hostinger VPS Setup
1. **Server Setup**: Ubuntu 20.04 LTS
2. **Nginx Configuration**: Reverse proxy to Node.js app
3. **SSL Certificate**: Let's Encrypt
4. **Process Management**: PM2
5. **Database**: MongoDB (local or Atlas)

### Nginx Configuration Example
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    
    location /uploads {
        alias /path/to/your/uploads;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## 📱 Mobile Optimization

- **Lightweight APIs** with minimal payload
- **Efficient data structures** for mobile consumption
- **Pagination** for large datasets
- **Image optimization** and compression
- **Progressive loading** for course content

## 🔄 Webhook Integration

### Razorpay Webhooks
- Payment capture events
- Refund processing
- Order status updates
- Automatic enrollment processing

## 📈 Monitoring & Analytics

- **Real-time metrics** for all platform activities
- **Performance tracking** for courses and users
- **Revenue analytics** with detailed breakdowns
- **User engagement** metrics
- **Export capabilities** for external analysis

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔮 Future Enhancements

- **Real-time notifications** with WebSocket
- **Advanced analytics** with machine learning
- **Multi-language support**
- **Advanced assessment types**
- **Social learning features**
- **Mobile app APIs**
- **Advanced reporting** with charts and graphs

---

**Built with ❤️ for the Larnik E-Learning Platform**
