# Tesseract 2.0 — Supabase + Gmail SMTP / Resend Setup Guide

1. **Create a Supabase Project**: Go to https://supabase.com and create a project.
2. **Run Database & Storage Setup**:
   - Open **SQL Editor** in Supabase and run the full contents of `supabase/schema.sql`.
   - Add your organizer email(s) to the allowlist table:
     ```sql
     insert into public.admin_emails (email) values ('tesseract.2k26@gmail.com');
     ```
3. **Configure Frontend Environment (`.env`)**:
   - Copy `.env.example` to `.env` in `d:\tesaract\.env`.
   - Fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
   - Set `VITE_UPI_ID` or place your QR image at `public/assets/payment-qr.png`.
   - Set `VITE_ADMIN_EMAILS` to match your organizer email(s).
4. **Configure Auth Email Verification (Gmail Custom SMTP)**:
   - Open **Supabase Dashboard → Authentication → Notifications → Email** (or **Project Settings → Authentication → SMTP Settings**).
   - Enable **Custom SMTP** with:
     - **Host**: `smtp.gmail.com`
     - **Port**: `465`
     - **Username**: `your-sender@gmail.com`
     - **Password**: your Google 16-character App Password
     - **Sender email**: `your-sender@gmail.com`
     - **Sender name**: `Tesseract 2.0`
5. **Deploy the Email Edge Function (`send-registration-email`)**:
   - Paste `supabase/functions/send-registration-email/index.ts` in **Edge Functions → Via Editor** (or deploy via CLI).
   - Set these Edge Function Secrets:
     - `EMAIL_USER` = `your-sender@gmail.com`
     - `EMAIL_PASS` = your Google 16-character App Password
     - `EMAIL_FROM` = `Tesseract 2.0 <your-sender@gmail.com>`
     - `ADMIN_EMAILS` = `tesseract.2k26@gmail.com`
   - *(Optional fallback: `RESEND_API_KEY` is used only if `EMAIL_USER` / `EMAIL_PASS` are not set.)*
6. **Routes**:
   - Participant Account & Tickets: `/#/account`
   - Organizer Admin Verification Queue: `/#/admin`
