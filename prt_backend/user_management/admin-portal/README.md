# User Management Admin Portal

A standalone web application for managing users and partners in the User Management subsystem.

## Quick Start

### 1. Configure Environment
```bash
cp .env.local.example .env.local
# Edit .env.local with your User Management subsystem outputs
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
# Opens on http://localhost:3001
```

### 4. Build for Production
```bash
npm run build
npm start
```

## Features

- **🔐 AWS Cognito Authentication**: Built-in login/logout with MFA support
- **👥 User Management**: Create, edit, delete users with role assignments
- **🏢 Partner Management**: Create and manage partner companies (admin only)
- **🎯 Role-based Access**: Different UI based on user permissions
- **📱 Responsive Design**: Works on desktop, tablet, and mobile

## Configuration

The portal automatically uses your User Management subsystem configuration:

```bash
# Required environment variables
NEXT_PUBLIC_AWS_REGION=us-east-1
NEXT_PUBLIC_USER_POOL_ID=us-east-1_syhuL7QVq
NEXT_PUBLIC_USER_POOL_CLIENT_ID=3l05v1too8dp79fmmicuefg4au
NEXT_PUBLIC_USER_MANAGEMENT_API_URL=https://your-api.execute-api.region.amazonaws.com/dev
```

## Deployment Options

### Option 1: Static Export (S3 + CloudFront)
```bash
npm run export
# Upload 'out' directory to S3 bucket
# Configure CloudFront distribution
```

### Option 2: Vercel
```bash
npx vercel
# Automatic deployment with environment variables
```

### Option 3: AWS Amplify Hosting
```bash
amplify init
amplify add hosting
amplify publish
```

## User Types

- **System Admins**: Full access to all partners and users
- **Partner Owners**: Manage all users within their company
- **Partner Managers**: Create and manage team members
- **Team Members**: View-only access to user list

## Security

- All API calls use JWT authentication
- Role-based permissions enforced on both frontend and backend
- HTTPS required for all communications
- Session management via AWS Cognito