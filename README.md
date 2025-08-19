<div align="center">
  <h1>AdSellers Platform</h1>
  <p>Advanced Digital Advertising Management System with Multi-User Support</p>
  
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![Node.js](https://img.shields.io/badge/Node.js-43853D?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
  [![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=flat-square&logo=Prisma&logoColor=white)](https://www.prisma.io/)
  [![MUI](https://img.shields.io/badge/Material--UI-0081CB?style=flat-square&logo=mui&logoColor=white)](https://mui.com/)
  [![i18n](https://img.shields.io/badge/i18n-EF2D5E?style=flat-square&logo=i18next&logoColor=white)](https://www.i18next.com/)
  [![Vite](https://img.shields.io/badge/Vite-B73BFE?style=flat-square&logo=vite&logoColor=FFD62E)](https://vitejs.dev/)
</div>

## 🌟 Overview

AdSellers is a comprehensive digital advertising platform designed to streamline ad campaign management across multiple channels. The platform supports various user roles including Super Admin, Admin, Media Buyer, Agency, and Tech Support, each with tailored dashboards and functionalities.

## 🚀 Current Status (Updated January 2025)

### Recent Manual Development Progress
- ✅ **Enhanced Campaign Wizard**: 6-step wizard with AI selection, platform selection, objectives, budget, review, and confirmation
- ✅ **Advanced Projects Management**: Complete CRUD operations with search, filtering, pagination, and status tracking
- ✅ **AI Targeting Integration**: Backend endpoint `/api/v1/ai/generate-targeting` with frontend service integration
- ✅ **Form Management**: React Hook Form + Zod validation across all forms
- ✅ **Error Handling**: Enhanced error boundaries and user feedback systems
- ✅ **Auto-save Features**: Draft persistence in campaign wizard

### Core Implementation Status
- ✅ **Backend API**: 95% complete with 40+ endpoints
- ✅ **Frontend Components**: 90% complete with role-based dashboards (increased from manual development)
- ✅ **Authentication**: Complete with 2FA and role management
- ✅ **Campaign Management**: Advanced wizard-based CRUD operations
- ✅ **AI Integration**: Smart recommendations, targeting generation, and backend processing
- ✅ **Multi-platform Support**: Meta foundation with TikTok/Snapchat preparation
- ✅ **Project Management**: Complete lifecycle management with client tracking
- 🔄 **Payment System**: Backend ready, frontend UI components needed
- 🔄 **Advanced Analytics**: Enhanced reporting features in progress

### 🌍 Key Features

- **Multi-User Role System** with granular permissions
- **Bilingual Support** (English & Arabic) with RTL layout support
- **Real-time Analytics** with interactive dashboards
- **Campaign Management** for multiple advertising channels
- **AI-Powered Insights** for campaign optimization
- **Comprehensive Reporting** with export capabilities
- **Responsive Design** for all device sizes
- **Secure Authentication** with JWT and OAuth2 support

## 🚀 Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **State Management**: React Query, Zustand
- **UI Library**: Material-UI (MUI) with custom theming
- **Internationalization**: i18next with RTL support
- **Build Tool**: Vite
- **Charts**: MUI X Charts
- **Forms**: React Hook Form with Yup validation
- **Routing**: React Router v6
- **Testing**: Vitest, React Testing Library

### Backend
- **Runtime**: Node.js with Express
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT, Passport.js (Google, Facebook, Twitter, LinkedIn)
- **API**: RESTful API design
- **Real-time**: Socket.IO for live updates
- **Background Jobs**: Bull for task queue management
- **File Uploads**: Multer with cloud storage support
- **Caching**: Redis for session and rate limiting

## 🛠️ Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis (for caching and sessions)
- pnpm (recommended) or npm

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/alahmedelhamed/adsellers.git
cd adsellers
```

### 2. Install Dependencies

```bash
# Install root dependencies
pnpm install

# Install frontend dependencies
cd frontend
pnpm install
cd ..
```

### 3. Environment Setup

1. Copy the example environment files:
   ```bash
   cp .env.example .env
   cp frontend/.env.example frontend/.env.local
   ```

2. Update the environment variables in both files with your configuration.

### 4. Database Setup

1. Create a PostgreSQL database
2. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```
3. Seed initial data (optional):
   ```bash
   npx prisma db seed
   ```

### 5. Start Development Servers

In separate terminal windows:

```bash
# Start backend server
pnpm dev

# Start frontend development server
cd frontend
pnpm dev
```

Or use the combined command:
```bash
pnpm dev:full
```

## 🌍 Internationalization (i18n)

The platform supports both English (LTR) and Arabic (RTL) languages. The translation files are located in `frontend/src/i18n/locales/`.

### Available Scripts

- `extract-translations.js`: Extracts translation keys from source code
- `translate-missing-arabic.js`: Updates Arabic translations

## 🧪 Testing

Run the test suite with:

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Generate test coverage report
pnpm test:coverage
```

## 🛡️ Security

- Rate limiting on authentication endpoints
- Helmet for HTTP security headers
- CSRF protection
- Input validation and sanitization
- Secure session management
- Password hashing with bcrypt

## 📦 Deployment

### Production Build

```bash
# Build frontend
cd frontend
pnpm build

# Build backend
cd ..
pnpm build

# Start production server
pnpm start
```

### Docker

```bash
docker-compose up --build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Contact

For support or questions, please contact [me@alahmedelhamed.com](mailto:me@alahmedelhamed.com).

---

<div align="center">
  Made with ❤️ by the AdSellers Team
</div>