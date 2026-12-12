-- Insulin Inside Production Schema (Supabase / PostgreSQL)
-- Paste into Supabase SQL Editor if using SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY

create table if not exists store_products (
  id text primary key,
  name text not null,
  brand text not null,
  category text not null,
  target text not null,
  price integer not null,
  mrp integer not null,
  "unitLabel" text not null,
  tagline text not null,
  description text not null,
  highlights jsonb not null default '[]'::jsonb,
  "prescriptionRequired" boolean not null default false,
  "coldChain" boolean not null default false,
  badge text,
  "wearDays" integer,
  image text not null,
  "stockQty" integer not null default 0,
  listed boolean not null default true,
  manufacturer text not null,
  composition text not null,
  "seoKeywords" jsonb not null default '[]'::jsonb
);

create table if not exists store_customers (
  id text primary key,
  name text not null,
  mobile text not null unique,
  email text not null unique,
  "passwordHash" text not null,
  "savedAddress" text default '',
  "cityState" text default 'Hyderabad, Telangana',
  pincode text default '',
  "createdAt" timestamptz not null default now()
);

create table if not exists store_orders (
  "orderId" text primary key,
  "customerId" text,
  "customerName" text not null,
  mobile text not null,
  address text not null,
  "cityState" text not null,
  pincode text not null,
  email text,
  "rxNote" text,
  "rxAttachment" text,
  "couponCode" text,
  "discountAmount" integer not null default 0,
  "paymentMethod" text not null,
  "paymentStatus" text not null,
  "paymentReference" text,
  "fulfillmentStatus" text not null default 'NEW',
  "totalAmount" integer not null,
  items jsonb not null,
  "createdAt" timestamptz not null default now()
);

create table if not exists store_tickets (
  "ticketId" text primary key,
  "customerId" text,
  name text not null,
  phone text not null,
  email text,
  "orderId" text,
  subject text not null,
  message text not null,
  status text not null default 'OPEN',
  "adminReply" text default '',
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists store_coupons (
  code text primary key,
  "discountType" text not null default 'flat',
  value integer not null default 0,
  "minOrder" integer not null default 0,
  active boolean not null default true
);
