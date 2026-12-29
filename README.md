# SOMTF Technology Private Limited — Landing Page

A simple, responsive landing page built with **pure HTML and CSS** (no frameworks, build tools, or JavaScript required).

## Files

- `index.html` — Semantic HTML5 landing page featuring company branding, navigation, service divisions (A, B, and C), engagement process, FAQ accordion, contact form, and footer.
- `styles.css` — Responsive CSS stylesheet with modern B2B styling, grid layouts, sticky header, pure CSS mobile menu, and dark/light section rhythm.
- `api/contact.js` — Zero-dependency Vercel Serverless Function that validates inquiries, stores them in Supabase (`public.contact_submissions`), and sends email notifications via Resend.

## Live Domain & Backend Setup

Connected to: **https://www.somtftechnology.com**

### Vercel Environment Variables
- `SUPABASE_URL` — Supabase project URL *(configured)*
- `SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key with INSERT-only RLS policy *(configured)*
- `CONTACT_NOTIFY_EMAIL` — `contact@somtftechnology.com` *(configured)*
- `RESEND_API_KEY` — Add your Resend API key in Vercel Project Settings → Environment Variables to enable automatic email notifications.
- `RESEND_FROM_EMAIL` — Optional verified sender address (e.g. `SOMTF Website <noreply@somtftechnology.com>`); defaults to `SOMTF Website <onboarding@resend.dev>`.
