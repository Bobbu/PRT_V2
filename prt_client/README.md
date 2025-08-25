# PRT V2 Client

Modern NextJS client application for the PRT (Printing Partner) system. Provides a responsive interface for printing partners to manage their print jobs.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Features

✅ Modern UI with Tailwind CSS and Radix UI  
✅ Responsive design (desktop, tablet, mobile)  
✅ Advanced filtering and search  
✅ Bulk job operations  
✅ CSV export functionality  
✅ Real-time updates and error handling  
✅ Partner-specific data isolation  

## Architecture

The client connects to the PRT API backend which handles:
- JWT authentication via Cognito
- Partner company authorization  
- GMC API integration
- Job management operations

See the main project README for full system architecture.
