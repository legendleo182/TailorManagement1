# Shop Management System

A comprehensive web application for managing shops, customers, bills, and payment tracking with a clean, mobile-friendly interface.

## 🚀 Live Demo

**Deployed Application:** https://ywurpkcr.manus.space

The application is currently running in **DEMO MODE** with sample data to showcase all features. You can explore all functionality without any setup required.

## ✨ Features

### 🏪 Shop Management
- Add, edit, and delete shops (e.g., Sita Fabrics, Home Saaz, Private, Sanjay Handlooms)
- View shop statistics (customer count, bill count)
- Each shop maintains its own customer list and related data

### 👥 Customer Management
- Add customers with detailed information (name, address, phone number)
- Organize customers by shop
- Filter customers by shop
- Edit and delete customer records
- Track customer bill history

### 🧾 Bill Management & Payment Tracking
- Create bills with uploaded bill images
- Add stitching details and notes for each bill
- Set balance payment amounts
- Track payment status (Paid/Unpaid)
- Toggle payment status with one click
- Filter bills by shop, customer, or payment status
- Upload and store bill images securely

### 📊 Reports & Analytics
- Dashboard with key metrics and statistics
- Payment overview (paid vs pending amounts)
- Shop-wise performance summaries
- Recent activity tracking
- Collection rate analysis

### 📱 Mobile-Friendly Design
- Responsive design that works on desktop and mobile
- Clean, modern UI using shadcn/ui components
- Intuitive navigation with sidebar and mobile menu
- Touch-friendly interface for mobile users

## 🛠️ Technology Stack

- **Frontend:** React 19 + Vite
- **UI Components:** shadcn/ui + Tailwind CSS
- **Icons:** Lucide React
- **Routing:** React Router DOM
- **Backend:** Supabase (PostgreSQL + Storage)
- **Forms:** React Hook Form + Zod validation
- **Deployment:** Manus Platform

## 🏗️ Project Structure

```
shop-management/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── Dashboard.jsx    # Main dashboard
│   │   ├── ShopsPage.jsx    # Shop management
│   │   ├── CustomersPage.jsx # Customer management
│   │   ├── BillsPage.jsx    # Bill management
│   │   └── ReportsPage.jsx  # Reports & analytics
│   ├── lib/
│   │   ├── supabase.js      # Supabase configuration
│   │   └── mockData.js      # Demo data
│   ├── App.jsx              # Main app component
│   └── main.jsx             # Entry point
├── database-schema.sql      # Database setup
├── storage-setup.sql        # Storage configuration
└── DATABASE_SETUP.md        # Setup instructions
```

## 🚀 Getting Started

### Option 1: Use the Live Demo
Simply visit https://ywurpkcr.manus.space to explore all features with sample data.

### Option 2: Set Up Your Own Instance

#### Prerequisites
- Node.js 18+ and pnpm
- Supabase account (free tier available)

#### 1. Clone and Install
```bash
git clone <repository-url>
cd shop-management
pnpm install
```

#### 2. Set Up Supabase
1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the contents of `database-schema.sql`
3. Run the contents of `storage-setup.sql` to set up file storage
4. Get your project URL and anon key from Settings > API

#### 3. Configure Environment
Create `.env.local` file:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

#### 4. Run Development Server
```bash
pnpm run dev
```

#### 5. Build for Production
```bash
pnpm run build
```

## 📋 Database Schema

The application uses three main tables:

### shops
- `id` (UUID, Primary Key)
- `name` (VARCHAR) - Shop name
- `description` (TEXT) - Optional description
- `created_at`, `updated_at` (TIMESTAMP)

### customers
- `id` (UUID, Primary Key)
- `shop_id` (UUID, Foreign Key → shops.id)
- `name` (VARCHAR) - Customer name
- `address` (TEXT) - Customer address
- `phone_number` (VARCHAR) - Phone number
- `created_at`, `updated_at` (TIMESTAMP)

### bills
- `id` (UUID, Primary Key)
- `customer_id` (UUID, Foreign Key → customers.id)
- `bill_image_url` (TEXT) - URL to uploaded bill image
- `stitching_details` (TEXT) - Stitching notes
- `balance_amount` (DECIMAL) - Payment amount
- `payment_status` (VARCHAR) - 'paid' or 'unpaid'
- `bill_date` (DATE) - Bill date
- `created_at`, `updated_at` (TIMESTAMP)

## 🎯 Usage Guide

### Managing Shops
1. Navigate to **Shops** page
2. Click **Add Shop** to create new shops
3. Fill in shop name and description
4. Use edit/delete buttons on shop cards to modify

### Managing Customers
1. Navigate to **Customers** page
2. Click **Add Customer** to add new customers
3. Select the shop, enter customer details
4. Use the shop filter to view customers by shop
5. Edit or delete customers using the action buttons

### Managing Bills
1. Navigate to **Bills** page
2. Click **Add Bill** to create new bills
3. Select customer, enter amount and details
4. Upload bill image (optional)
5. Set payment status and stitching details
6. Use filters to find specific bills
7. Click payment status badges to toggle paid/unpaid

### Viewing Reports
1. Navigate to **Reports & Analytics**
2. View overall statistics and payment summaries
3. Filter by shop to see shop-specific data
4. Monitor collection rates and pending amounts

## 🔧 Demo Mode vs Production Mode

### Demo Mode (Current)
- Uses sample data stored locally
- All features work without Supabase setup
- Data resets on page refresh
- Perfect for testing and demonstration

### Production Mode
- Requires Supabase configuration
- Data persists in cloud database
- File uploads work with Supabase Storage
- Multi-user support with proper authentication

## 🎨 UI/UX Features

- **Clean Design:** Modern, professional interface
- **Responsive Layout:** Works on all screen sizes
- **Intuitive Navigation:** Easy-to-use sidebar and mobile menu
- **Visual Feedback:** Loading states, hover effects, status indicators
- **Accessibility:** Keyboard navigation, screen reader friendly
- **Performance:** Fast loading, optimized bundle size

## 🔒 Security Features

- Row Level Security (RLS) policies in Supabase
- Secure file upload and storage
- Input validation and sanitization
- HTTPS deployment

## 📱 Mobile Optimization

- Touch-friendly interface
- Responsive grid layouts
- Mobile-optimized forms
- Collapsible sidebar for small screens
- Optimized for both portrait and landscape

## 🚀 Deployment

The application is deployed on Manus Platform with:
- Automatic HTTPS
- Global CDN
- Fast loading times
- Reliable uptime

## 📞 Support

For questions or issues:
1. Check the `DATABASE_SETUP.md` file for detailed setup instructions
2. Review the console logs for any configuration issues
3. Ensure Supabase credentials are correctly set in `.env.local`

## 🎉 What's Included

✅ Complete shop management system
✅ Customer database with filtering
✅ Bill tracking with file uploads
✅ Payment status management
✅ Comprehensive reporting dashboard
✅ Mobile-responsive design
✅ Production-ready deployment
✅ Sample data for demonstration
✅ Detailed documentation

## 🔄 Future Enhancements

Potential features for future versions:
- User authentication and multi-tenancy
- Advanced reporting with charts
- SMS/Email notifications
- Inventory management
- Invoice generation
- Payment gateway integration
- Backup and export functionality

---

**Built with ❤️ using React, Supabase, and modern web technologies**

