# Bloom Health - Women's Health Tracker

A professional, scalable, and fully responsive full-stack web application for tracking women's health, including menstrual cycles, PCOD/PCOS symptoms, and fertility windows.

## 🌸 Features

### Core Features
- **Period Tracking**: Log period days, flow intensity, and associated symptoms
- **Cycle Phase Tracking**: Automatic calculation of menstrual, follicular, ovulation, and luteal phases
- **PCOD/PCOS Management**: Comprehensive symptom tracking with severity ratings
- **Calendar View**: Visual monthly calendar with color-coded cycle phases
- **Predictions**: Next period and ovulation predictions
- **Insights & Analytics**: Personal health statistics and trends

### Technical Features
- **Responsive Design**: Mobile-first approach, works on all devices
- **Light/Dark Theme**: User preference saved and persisted
- **Secure Authentication**: JWT-based authentication with password encryption
- **Role-Based Access**: User and Admin roles with different permissions
- **Data Security**: Protection against XSS, SQL Injection, CSRF attacks
- **SEO Optimized**: Meta tags, semantic HTML, fast loading

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **React Router v6** - Client-side routing
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **Framer Motion** - Animations
- **React Toastify** - Notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing

### Security
- **Helmet** - HTTP headers security
- **express-rate-limit** - Rate limiting
- **xss-clean** - XSS protection
- **express-mongo-sanitize** - NoSQL injection prevention
- **hpp** - HTTP parameter pollution prevention

## 📁 Project Structure

```
bloom-health/
├── client/                    # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── styles/            # CSS styles
│   │   ├── utils/             # Utility functions
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── server/                    # Express backend
│   ├── config/                # Configuration files
│   ├── middleware/            # Custom middleware
│   │   └── auth.js
│   ├── models/                # Mongoose models
│   │   ├── User.js
│   │   ├── CycleEntry.js
│   │   └── PCODEntry.js
│   ├── routes/                # API routes
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── cycles.js
│   │   ├── periods.js
│   │   ├── pcod.js
│   │   ├── contact.js
│   │   └── admin.js
│   └── index.js
├── .env.example
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18.0.0
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/bloom-health.git
cd bloom-health
```

2. **Install dependencies**
```bash
# Install server dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

3. **Environment Setup**
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
# - MongoDB connection string
# - JWT secret
# - Email settings (optional)
```

4. **Start MongoDB**
```bash
# If using local MongoDB
mongod
```

5. **Run the application**
```bash
# Development mode (runs both server and client)
npm run dev

# Or run separately:
npm run server  # Backend on port 5000
npm run client  # Frontend on port 3000
```

6. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## 📊 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |
| POST | /api/auth/logout | Logout user |
| PUT | /api/auth/updatepassword | Update password |
| POST | /api/auth/forgotpassword | Request password reset |

### Cycle Tracking
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/cycles | Get all cycle entries |
| GET | /api/cycles/today | Get today's cycle info |
| GET | /api/cycles/stats | Get cycle statistics |
| POST | /api/cycles | Create cycle entry |
| PUT | /api/cycles/:id | Update entry |
| DELETE | /api/cycles/:id | Delete entry |

### PCOD/PCOS
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/pcod | Get all PCOD entries |
| GET | /api/pcod/stats | Get symptom statistics |
| POST | /api/pcod | Create PCOD entry |
| PUT | /api/pcod/:id | Update entry |
| DELETE | /api/pcod/:id | Delete entry |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/users | Get all users |
| GET | /api/admin/stats | Get dashboard stats |
| PUT | /api/admin/users/:id | Update user |
| DELETE | /api/admin/users/:id | Delete user |

## 🔒 Security Features

1. **Authentication & Authorization**
   - JWT-based authentication
   - Password hashing with bcrypt (12 rounds)
   - Role-based access control

2. **Request Security**
   - Rate limiting (100 requests/15min)
   - Stricter limits on auth endpoints
   - CORS configuration

3. **Data Protection**
   - Input sanitization
   - XSS protection
   - NoSQL injection prevention
   - HTTP parameter pollution prevention

4. **Headers Security**
   - Content Security Policy
   - XSS Protection
   - Frame Protection
   - MIME type sniffing prevention

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints:
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px

## 🎨 Theme Support

- Light theme (default)
- Dark theme
- System preference detection
- Persisted in localStorage

## 📈 Estimated Timeline

| Phase | Duration | Tasks |
|-------|----------|-------|
| Phase 1 | 2 weeks | Setup, Database Design, Auth System |
| Phase 2 | 3 weeks | Core Features (Period, Cycle, PCOD tracking) |
| Phase 3 | 2 weeks | Admin Dashboard, Analytics |
| Phase 4 | 1 week | Testing, Bug Fixes |
| Phase 5 | 1 week | Deployment, Documentation |
| **Total** | **9 weeks** | |

## 💰 Cost Breakdown

### Development Costs
| Component | Hours | Rate | Total |
|-----------|-------|------|-------|
| Frontend Development | 120 | $50/hr | $6,000 |
| Backend Development | 100 | $50/hr | $5,000 |
| Database Design | 20 | $50/hr | $1,000 |
| Testing & QA | 40 | $40/hr | $1,600 |
| Documentation | 15 | $40/hr | $600 |
| **Subtotal** | **295** | | **$14,200** |

### Monthly Operating Costs
| Service | Cost |
|---------|------|
| Hosting (VPS/Cloud) | $20-50/month |
| MongoDB Atlas | $0-57/month |
| Domain | $12/year |
| SSL Certificate | Free (Let's Encrypt) |
| **Total** | **$20-107/month** |

## 🚀 Deployment

### Production Build
```bash
# Build frontend
npm run build

# Start production server
NODE_ENV=production npm start
```

### Docker Deployment
```bash
# Build image
docker build -t bloom-health .

# Run container
docker run -p 5000:5000 bloom-health
```

### Environment Variables (Production)
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-secure-secret
FRONTEND_URL=https://yourdomain.com
```

## 📋 Post-Deployment Support

### Included (3 months)
- Bug fixes
- Security updates
- Performance monitoring
- Database backups

### Extended Support
- **Basic**: $200/month
  - Bug fixes
  - Security patches
  
- **Standard**: $400/month
  - Bug fixes
  - Security patches
  - Feature updates
  - Priority support

- **Premium**: $800/month
  - Everything in Standard
  - 24/7 support
  - Custom features
  - Performance optimization

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage
```

## 📄 License

MIT License - See LICENSE file for details

## 👥 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Contact

- **Email**: support@bloom-health.com
- **Website**: https://bloom-health.com
- **Documentation**: https://docs.bloom-health.com

---

Made with 💗 for women's health
