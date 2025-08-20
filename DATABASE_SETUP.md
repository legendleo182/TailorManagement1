# Database Setup Guide

## Overview

This shop management application uses Supabase as the backend database. The database consists of three main tables with the following relationships:

```
shops (1) → (many) customers (1) → (many) bills
```

## Database Schema

### Tables

#### 1. shops
- `id` (UUID, Primary Key)
- `name` (VARCHAR, Unique) - Shop name (e.g., "Sita Fabrics")
- `description` (TEXT) - Optional shop description
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### 2. customers
- `id` (UUID, Primary Key)
- `shop_id` (UUID, Foreign Key → shops.id)
- `name` (VARCHAR) - Customer name
- `address` (TEXT) - Customer address
- `phone_number` (VARCHAR) - Customer phone number
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### 3. bills
- `id` (UUID, Primary Key)
- `customer_id` (UUID, Foreign Key → customers.id)
- `bill_image_url` (TEXT) - URL to uploaded bill image
- `stitching_details` (TEXT) - Optional stitching notes
- `balance_amount` (DECIMAL) - Balance payment amount
- `payment_status` (VARCHAR) - 'paid' or 'unpaid'
- `bill_date` (DATE) - Date of the bill
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Setup Instructions

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Note down your project URL and anon key

### 2. Update Environment Variables
Update the `.env.local` file with your Supabase credentials:
```
VITE_SUPABASE_URL=your_actual_supabase_url
VITE_SUPABASE_ANON_KEY=your_actual_anon_key
```

### 3. Run Database Schema
1. Open your Supabase project dashboard
2. Go to SQL Editor
3. Copy and paste the contents of `database-schema.sql`
4. Run the SQL commands

### 4. Set Up Storage
1. In the SQL Editor, run the contents of `storage-setup.sql`
2. This creates the 'bill-images' storage bucket for file uploads

### 5. Verify Setup
After running the SQL commands, you should see:
- 3 tables: shops, customers, bills
- Sample shops data inserted
- Storage bucket 'bill-images' created
- Proper indexes and triggers set up

## Features Supported

- **Shop Management**: Add, edit, delete shops
- **Customer Management**: Add, edit, delete customers per shop
- **Bill Management**: Add bills with image uploads, stitching details, and payment tracking
- **Payment Tracking**: Mark bills as paid/unpaid
- **File Storage**: Upload and store bill images securely
- **Filtering**: View paid vs unpaid bills
- **Summary Views**: Total pending balances per shop

## Security

The current setup uses permissive Row Level Security (RLS) policies for demo purposes. In production, you should:
1. Implement proper authentication
2. Create more restrictive RLS policies
3. Set up proper user roles and permissions
4. Secure the storage bucket with appropriate policies

