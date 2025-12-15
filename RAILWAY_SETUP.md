# Setup Railway untuk Deploy Payment Backend

## Step 1: Initialize Git & Push ke GitHub

```powershell
cd F:\GoLaundry\backend-payment

# Initialize git repository
git init

# Add all files
git add .

# Commit
git commit -m "GoLaundry Payment Backend"

# Add remote (ganti YOUR_USERNAME dengan github username Anda)
git remote add origin https://github.com/YOUR_USERNAME/golaundry-payment.git

# Push ke GitHub (pilih main atau master branch)
git branch -M main
git push -u origin main
```

## Step 2: Di Railway Dashboard

1. **Buka Railway** → https://railway.app
2. **New Project** → Select "GitHub Repo"
3. **Authorize GitHub** (jika belum)
4. **Select Repository** → golaundry-payment
5. **Deploy** (Railway otomatis build & deploy)

## Step 3: Set Environment Variables

Di Railway Dashboard:
1. Click pada project
2. Go to **Variables** tab
3. Add variables:
   - `MIDTRANS_SERVER_KEY` = (copy dari `.env` file lokal Anda)
   - `MIDTRANS_API_URL` = `https://app.sandbox.midtrans.com`
   - `PORT` = `3000` (optional, Railway set automatically)

4. **Deploy** (otomatis re-deploy dengan variable baru)

## Step 5: Get Deployment URL

Setelah deployment selesai:
1. Click project di Railway
2. Di tab **Deployments**, pilih latest deployment
3. Copy **Public URL** → akan terlihat seperti:
   ```
   https://golaundry-payment-production-xxxx.railway.app
   ```

## Step 5: Update Flutter App

File: `lib/services/payment_service.dart`

Ganti:
```dart
static const String API_URL = 'https://your-railway-url.railway.app';
```

Dengan URL Railway Anda yang sebenarnya.

## Step 6: Test Backend

Dari postman atau curl:

```bash
curl https://your-railway-url.railway.app/health
```

Harusnya return:
```json
{"status":"ok","message":"Payment server is running"}
```

## Troubleshooting

**Error: "Module not found"**
→ Check package.json, pastikan base-64 terinstall

**Error: "Port already in use"**
→ Railway handle PORT environment variable otomatis, OK

**Error: "MIDTRANS_SERVER_KEY not defined"**
→ Check variables di Railway dashboard sudah di-set

---

## Setelah Deploy Selesai:

1. Update API URL di Flutter app
2. Hot reload app
3. Test transaksi!

**NOTE**: Railway akan otomatis restart app jika ada error. Check logs di Railway dashboard untuk debugging.
