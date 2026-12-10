# Tesseract 2.0 — Supabase + Resend Setup Guide

1. **Create a Supabase Project**: Go to https://supabase.com and create a project.
2. **Run Database & Storage Setup**:
   - Open **SQL Editor** in Supabase and run the full contents of `supabase/schema.sql`.
   - Add your organizer email(s) to the allowlist table:
     ```sql
     insert into public.admin_emails (email) values ('your-organizer-email@gmail.com');
     ```
3. **Configure Frontend Environment (`.env`)**:
   - Copy `.env.example` to `.env` in `d:\tesaract\.env`.
   - Fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   - Set `VITE_UPI_ID` (your UPI ID, e.g., `name@okaxis`) **or** place your QR image at `public/assets/payment-qr.png`.
   - Set `VITE_ADMIN_EMAILS` to match your organizer email(s).
4. **Deploy the Email Edge Function (Resend)**:
   - Sign up at https://resend.com and create an API key.
   - Using Supabase CLI:
     ```bash
     supabase functions deploy send-registration-email
     supabase secrets set RESEND_API_KEY=re_xxxx EMAIL_FROM="Tesseract 2.0 <onboarding@resend.dev>" ADMIN_EMAILS="your-organizer-email@gmail.com"
     ```
5. **Routes**:
   - Participant Account & Tickets: `/#/account`
   - Organizer Admin Verification Queue: `/#/admin`
