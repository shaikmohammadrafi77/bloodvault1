# LifeConnect - Blood Donation Platform

## Overview

LifeConnect is a full-stack web application that connects blood donors with patients and hospitals in real-time. The platform facilitates emergency blood requests, donor registration, and intelligent matching based on blood compatibility, location proximity, and donor availability. Built with modern web technologies, it provides a seamless experience for both donors and medical institutions to coordinate life-saving donations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built with React and TypeScript, utilizing a component-based architecture with modern UI patterns:

- **Framework**: React 18 with TypeScript for type safety and development experience
- **Routing**: Wouter for lightweight client-side routing with protected routes based on user authentication status
- **State Management**: TanStack Query (React Query) for server state management and caching, providing optimistic updates and background synchronization
- **UI Components**: Radix UI primitives with shadcn/ui design system for consistent, accessible components
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
The server follows a REST API architecture with Express.js and modern Node.js patterns:

- **Framework**: Express.js with TypeScript for type-safe server development
- **Authentication**: Replit OAuth integration with session-based authentication using connect-pg-simple for session storage
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations and schema management
- **API Design**: RESTful endpoints with proper HTTP status codes and error handling
- **Middleware**: Custom logging middleware for API request monitoring and error handling

### Data Storage Solutions
The application uses PostgreSQL as the primary database with a well-structured schema:

- **Database**: PostgreSQL with Neon serverless for scalable cloud hosting
- **ORM**: Drizzle ORM providing type-safe database queries and automatic TypeScript inference
- **Schema Design**: Normalized relational schema with proper foreign key relationships between users, donors, hospitals, requests, and matches
- **Session Storage**: PostgreSQL-backed session storage for authentication persistence
- **Migrations**: Drizzle Kit for database schema migrations and version control

### Authentication and Authorization
The platform implements a robust authentication system integrated with Replit's ecosystem:

- **OAuth Provider**: Replit OAuth for seamless authentication within the Replit environment
- **Session Management**: Server-side sessions stored in PostgreSQL with configurable TTL
- **User Roles**: Role-based access control distinguishing between donors, hospitals, and regular users
- **Route Protection**: Client and server-side route protection based on authentication status and user roles
- **Security**: HTTPS-only cookies, CSRF protection, and secure session configuration

### External Dependencies
The application integrates with several external services and libraries:

- **Database Hosting**: Neon PostgreSQL for serverless database hosting with connection pooling
- **Authentication Provider**: Replit OAuth service for user authentication and profile management
- **UI Framework**: Radix UI for accessible, unstyled UI primitives
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Date Handling**: date-fns for consistent date formatting and manipulation
- **Styling**: Tailwind CSS with PostCSS for utility-first styling approach

### Key Design Patterns
The application follows several important architectural patterns:

- **Separation of Concerns**: Clear separation between client, server, and shared code with dedicated directories
- **Type Safety**: End-to-end TypeScript with shared schema definitions between frontend and backend
- **Error Boundaries**: Comprehensive error handling with user-friendly error messages and proper HTTP status codes
- **Responsive Design**: Mobile-first responsive design with adaptive layouts for different screen sizes
- **Real-time Updates**: Polling-based real-time updates for active requests and donor availability
- **Optimistic Updates**: Client-side optimistic updates for better user experience during data mutations