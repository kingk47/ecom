# Luxe & Co. - Luxury E-commerce Boutique

A premium, full-stack e-commerce application built with React, TypeScript, Tailwind CSS, and Firebase.

## Features

- **Luxury UI/UX**: Polished design with gold accents and high-quality typography.
- **Product Management**: Admin dashboard for managing inventory, categories, and staff.
- **Real-time Notifications**: Automatic email updates for order confirmations and status changes via EmailJS.
- **Analytics**: Revenue and order tracking with interactive charts.
- **Secure Checkout**: Integrated order processing with inventory management.
- **Staff Roles**: Role-based access control (Admin, Employee, User).

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion (motion/react).
- **Backend**: Firebase (Firestore, Authentication).
- **Charts**: Recharts.
- **Email**: EmailJS.
- **Icons**: Lucide React.

## Getting Started

### Prerequisites

- Node.js (v18+)
- Firebase Project
- EmailJS Account

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd luxe-and-co
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file based on `.env.example` and fill in your credentials.

4. Start the development server:
   ```bash
   npm run dev
   ```

## Deployment

This app is designed to be deployed to Cloud Run or any static hosting provider (for the frontend) with Firebase as the backend.
