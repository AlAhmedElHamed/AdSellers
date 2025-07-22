# AdSellers - AI-Powered Campaign Automation

## 🚀 Project Overview

AdSellers is an AI-powered platform that automates digital advertising campaign creation and optimization. The platform integrates with multiple social media advertising platforms to provide zero-human-intervention campaign generation, from business analysis to ad deployment.

### Core Features

- **AI-Powered Website Analysis**: Automatically analyze business websites to extract key information
- **Intelligent Campaign Creation**: Generate optimized ad campaigns based on AI analysis
- **Multi-Platform Integration**: Support for Meta (Facebook/Instagram), TikTok, and Snapchat
- **One-Click Implementation**: Apply AI recommendations with a single click
- **Cross-Platform Optimization**: Unified strategy across multiple advertising platforms

## 🛠️ Technology Stack

### Frontend
- Vue.js 3 with Composition API
- TypeScript
- Tailwind CSS
- Vite

### Backend
- Node.js
- Express
- Prisma ORM
- PostgreSQL
- Redis
- Socket.IO

### AI Integration
- OpenAI API (ChatGPT)
- Anthropic API (Claude)
- Custom recommendation engines

## 📋 Project Structure

```
├── frontend/            # Vue.js frontend application
│   ├── src/             # Source code
│   │   ├── assets/      # Static assets
│   │   ├── components/  # Reusable Vue components
│   │   ├── composables/ # Vue composables
│   │   ├── layouts/     # Page layouts
│   │   ├── plugins/     # Vue plugins
│   │   ├── router/      # Vue Router configuration
│   │   ├── services/    # API services
│   │   ├── stores/      # Pinia stores
│   │   ├── views/       # Page components
│   │   └── main.ts      # Application entry point
│   └── vite.config.ts   # Vite configuration
├── src/                 # Backend Node.js application
│   ├── config/          # Configuration files
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── services/        # Business logic services
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── server.ts        # Server entry point
├── prisma/              # Prisma ORM configuration
└── Docs/                # Project documentation
```

## 🔄 Core Data Flow Architecture

### Scenario 1: Website + Ad Account Integration

```
User Connects:
├── Website/Landing Page URL
├── Ad Account (Meta/Google/TikTok/Snapchat)
└── Business Information (optional)

AI Analysis:
├── Website content scraping & analysis
├── Existing campaign performance review
├── Industry classification & benchmarking
├── Target audience identification
└── Brand voice & messaging analysis

AI Recommendations:
├── Complete campaign structure
├── Optimized targeting & audiences
├── Creative & copy suggestions
├── Budget allocation strategy
└── Performance predictions

User Decision:
├── "Apply All" (one-click implementation)
├── "Edit Plan" (customize before applying)
└── "Generate Alternative" (different strategy)
```

## 🚀 Development Roadmap

### MVP (Weeks 1-3)
- Core AI functionality with basic website analysis
- Simple campaign recommendations
- Meta Ads integration

### ALPHA (Weeks 4-6)
- Enhanced AI analysis
- Multi-platform support (TikTok, Snapchat)
- Advanced recommendation engine

### BETA (Weeks 7-9)
- Performance optimization
- A/B testing capabilities
- Enhanced user interface

## 🔧 Getting Started

### Prerequisites

- Node.js (v16+)
- npm or yarn
- PostgreSQL
- Redis

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/AlAhmedElHamed/AdSellers.git
   cd AdSellers
   ```

2. Install backend dependencies
   ```bash
   npm install
   ```

3. Install frontend dependencies
   ```bash
   cd frontend
   npm install
   ```

4. Set up environment variables
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. Run database migrations
   ```bash
   npx prisma migrate dev
   ```

6. Start the development server
   ```bash
   # In the root directory
   npm run dev
   ```

7. Start the frontend development server
   ```bash
   # In the frontend directory
   npm run dev
   ```

## 📄 License

This project is proprietary and confidential.

## 👥 Contributors

- [Al Ahmed El Hamed](https://github.com/AlAhmedElHamed)