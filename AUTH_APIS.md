# Authentication APIs Documentation

## Base URL
`/api/auth`

## Available Endpoints

### 1. Login APIs

#### Universal Login (for all user types except students)
- **Endpoint**: `POST /api/auth/login`
- **Description**: Login for Super Admin, Sub Admin, Teacher, University, and Referral Partner
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "role": "super_admin|sub_admin|teacher|university|referral_partner"
  }
  ```
- **Response**: JWT token, refresh token, and user info

#### Student OTP Login
- **Endpoint**: `POST /api/auth/student/otp`
- **Description**: Send OTP to student's phone/email
- **Body**:
  ```json
  {
    "phone": "1234567890",
    "email": "student@example.com",
    "method": "phone|email"
  }
  ```

#### Student OTP Verification
- **Endpoint**: `POST /api/auth/student/verify-otp`
- **Description**: Verify OTP and login student
- **Body**:
  ```json
  {
    "phone": "1234567890",
    "email": "student@example.com",
    "otp": "123456",
    "method": "phone|email"
  }
  ```

### 2. Signup APIs

#### Student Signup
- **Endpoint**: `POST /api/auth/student/signup`
- **Description**: Register new student
- **Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "password": "password123",
    "referralCode": "ABC12345"
  }
  ```

#### Super Admin Signup
- **Endpoint**: `POST /api/auth/super-admin/signup`
- **Description**: Register new super admin
- **Body**:
  ```json
  {
    "name": "Super Admin",
    "email": "admin@example.com",
    "phone": "1234567890",
    "password": "password123",
    "permissions": ["manage_teachers", "manage_students", "manage_universities"]
  }
  ```

#### Sub Admin Signup
- **Endpoint**: `POST /api/auth/sub-admin/signup`
- **Description**: Register new sub admin (requires super admin ID)
- **Body**:
  ```json
  {
    "name": "Sub Admin",
    "email": "subadmin@example.com",
    "phone": "1234567890",
    "password": "password123",
    "permissions": ["manage_teachers", "manage_students"],
    "createdBy": "super_admin_id_here"
  }
  ```

#### Teacher Signup
- **Endpoint**: `POST /api/auth/teacher/signup`
- **Description**: Register new teacher (requires university ID)
- **Body**:
  ```json
  {
    "name": "Dr. Smith",
    "email": "smith@university.edu",
    "phone": "1234567890",
    "password": "password123",
    "universityId": "university_id_here",
    "specialization": ["Computer Science", "AI"],
    "experience": 5,
    "bio": "Experienced professor in Computer Science"
  }
  ```

#### University Signup
- **Endpoint**: `POST /api/auth/university/signup`
- **Description**: Register new university
- **Body**:
  ```json
  {
    "name": "Example University",
    "email": "info@university.edu",
    "phone": "1234567890",
    "password": "password123",
    "address": {
      "street": "123 University Ave",
      "city": "Example City",
      "state": "Example State",
      "country": "Example Country",
      "pincode": "12345"
    },
    "website": "https://university.edu"
  }
  ```

#### Referral Partner Signup
- **Endpoint**: `POST /api/auth/referral-partner/signup`
- **Description**: Register new referral partner
- **Body**:
  ```json
  {
    "name": "Referral Partner",
    "email": "partner@example.com",
    "phone": "1234567890",
    "password": "password123",
    "address": {
      "street": "123 Partner St",
      "city": "Partner City",
      "state": "Partner State",
      "country": "Partner Country",
      "pincode": "12345"
    },
    "bankDetails": {
      "accountNumber": "1234567890",
      "ifscCode": "ABCD1234567",
      "bankName": "Example Bank",
      "accountHolderName": "Partner Name"
    },
    "upiId": "partner@upi"
  }
  ```

### 3. Token Management

#### Refresh Token
- **Endpoint**: `POST /api/auth/refresh`
- **Description**: Get new access token using refresh token
- **Body**:
  ```json
  {
    "refreshToken": "refresh_token_here"
  }
  ```

## Important Notes

1. **Password Requirements**: All passwords are hashed using bcrypt with salt rounds of 10
2. **Role-based Access**: Each user type has specific permissions and access levels
3. **Approval Process**: Teachers and Universities require approval from Super Admin before they can access the platform
4. **Referral Code**: Referral Partners get a unique referral code generated automatically
5. **Validation**: All endpoints validate email/phone uniqueness and required fields
6. **Security**: JWT tokens are used for authentication with configurable expiration times

## Error Responses

All endpoints return appropriate HTTP status codes:
- `200`: Success
- `201`: Created (for signup)
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (invalid credentials)
- `404`: Not Found
- `500`: Internal Server Error

## Usage Examples

### Frontend Integration
```javascript
// Example: Teacher signup
const teacherSignup = async (teacherData) => {
  try {
    const response = await fetch('/api/auth/teacher/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(teacherData)
    });
    
    const result = await response.json();
    if (response.ok) {
      console.log('Teacher registered successfully');
    } else {
      console.error('Registration failed:', result.error);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```
