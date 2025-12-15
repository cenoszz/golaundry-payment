# GoLaundry Payment Backend

Simple Node.js + Express backend untuk handle Midtrans payment gateway.

## Features

- ✅ Create Midtrans Snap Token
- ✅ Verify Payment Status
- ✅ Webhook Handler untuk Midtrans
- ✅ CORS enabled
- ✅ Error handling

## Setup Lokal

```bash
npm install
node server.js
```

Server akan jalan di `http://localhost:3000`

## API Endpoints

### 1. Health Check
```
GET /health
```

### 2. Create Snap Token
```
POST /api/payment/snap-token

Body:
{
  "transactionId": "GOL-123456",
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "08123456789",
  "amount": 50000,
  "itemName": "Laundry Service"
}

Response:
{
  "success": true,
  "transactionId": "GOL-123456",
  "snapToken": "...",
  "redirectUrl": "..."
}
```

### 3. Verify Payment
```
POST /api/payment/verify

Body:
{
  "transactionId": "GOL-123456"
}

Response:
{
  "success": true,
  "transactionId": "GOL-123456",
  "status": "settlement",
  "paid": true
}
```

## Environment Variables

```env
MIDTRANS_SERVER_KEY=your_server_key
MIDTRANS_API_URL=https://app.sandbox.midtrans.com
PORT=3000
```

## Deploy ke Railway

1. Push repo ke GitHub
2. Di Railway: New Project → Select GitHub repo
3. Railway otomatis deploy!
4. Copy generated URL

## Testing dengan cURL

```bash
curl -X POST http://localhost:3000/api/payment/snap-token \
  -H "Content-Type: application/json" \
  -d '{
    "transactionId": "TEST-001",
    "customerName": "Test User",
    "customerEmail": "test@example.com",
    "customerPhone": "08123456789",
    "amount": 50000
  }'
```
