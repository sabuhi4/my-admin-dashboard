# Portfolio CMS - Admin Dashboard

A modern, full-featured admin dashboard for managing portfolio content. Built with React 19, TypeScript, and shadcn/ui components.

## 🎯 Purpose

This is a **full-stack portfolio CMS** demonstrating a comprehensive content management system. The dashboard allows content creators to manage their projects, skills, and blog posts through an intuitive interface with real database persistence.

**Note:** Integrated with Supabase for real-time data persistence and PostgreSQL database.

## ✨ Features

### Content Management

- **Projects**: Manage portfolio projects with descriptions, tech stacks, GitHub/live links, and status tracking
- **Skills**: Categorize technical skills with proficiency levels and experience tracking
- **Blog Posts**: Write and publish articles with tags, status management, and metrics

### UI/UX

- 🎨 Modern, responsive design with dark mode support
- 📱 Mobile-first approach
- ♿ Accessible components (shadcn/ui)
- 🔍 Search functionality
- 📊 Data tables with sorting, filtering, and column management
- 🎭 Smooth animations and transitions

### Technical Highlights

- ⚡ Built with React 19 and Vite for optimal performance
- 🔷 Type-safe with TypeScript
- 🎯 TanStack Router for file-based routing
- 🔄 TanStack Query for data management
- 📝 React Hook Form with Zod validation
- 🎨 Tailwind CSS for styling
- 🧩 shadcn/ui component library

## 🚀 Tech Stack

- **Framework**: React 19
- **Build Tool**: Vite
- **Language**: TypeScript
- **Routing**: TanStack Router
- **State Management**: TanStack Query, Zustand
- **Forms**: React Hook Form + Zod
- **UI Components**: shadcn/ui (Radix UI)
- **Styling**: Tailwind CSS
- **Icons**: Tabler Icons, Lucide Icons
- **Database**: Supabase (PostgreSQL)

## 📦 Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd my-admin-dashboard

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Add your Supabase credentials to .env

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🔧 Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

**Note**: This project demonstrates modern full-stack development with React, TypeScript, and Supabase. All data persists in a PostgreSQL database.
