const express = require('express');
const cors = require('cors');
const axios = require('axios');
const base64 = require('base-64');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY;
const MIDTRANS_API_URL = process.env.MIDTRANS_API_URL || 'https://app.sandbox.midtrans.com';

console.log('🔧 Server initializing...');
console.log('Midtrans API URL:', MIDTRANS_API_URL);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Payment server is running' });
});

app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'GoLaundry Payment Backend' });
});

// Create Snap Token
app.post('/api/payment/snap-token', async (req, res) => {
    try {
        const { transactionId, customerName, customerEmail, customerPhone, amount, itemName } = req.body;

        // Validate input
        if (!transactionId || !amount || !customerName) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields',
            });
        }

        console.log('📝 Creating Snap token for:', transactionId);
        console.log('  Amount: Rp', amount);
        console.log('  Customer:', customerName);

        const payload = {
            transaction_details: {
                order_id: transactionId,
                gross_amount: amount,
            },
            customer_details: {
                first_name: customerName,
                email: customerEmail,
                phone: customerPhone,
            },
            item_details: [
                {
                    id: transactionId,
                    price: amount,
                    quantity: 1,
                    name: itemName || 'Laundry Service',
                },
            ],
        };

        const auth = base64.encode(`${MIDTRANS_SERVER_KEY}:`);

        const response = await axios.post(
            `${MIDTRANS_API_URL}/snap/v1/transactions`,
            payload,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Basic ${auth}`,
                },
                timeout: 10000,
            }
        );

        console.log('✓ Snap token created successfully');

        res.json({
            success: true,
            transactionId,
            snapToken: response.data.token,
            redirectUrl: response.data.redirect_url,
        });
    } catch (error) {
        console.error('✗ Error:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: error.response?.data?.error_message || error.message,
        });
    }
});

// Verify Payment
app.post('/api/payment/verify', async (req, res) => {
    try {
        const { transactionId } = req.body;

        if (!transactionId) {
            return res.status(400).json({
                success: false,
                error: 'Missing transactionId',
            });
        }

        console.log('🔍 Verifying payment for:', transactionId);

        const auth = base64.encode(`${MIDTRANS_SERVER_KEY}:`);

        const response = await axios.get(
            `${MIDTRANS_API_URL}/v2/${transactionId}/status`,
            {
                headers: {
                    'Authorization': `Basic ${auth}`,
                },
                timeout: 10000,
            }
        );

        const status = response.data.transaction_status;
        const paymentType = response.data.payment_type;
        const isPaid = ['settlement', 'capture'].includes(status);

        console.log('✓ Payment verified:', {
            transactionId,
            status,
            paymentType,
            isPaid,
        });

        res.json({
            success: true,
            transactionId,
            status,
            paymentType,
            paid: isPaid,
        });
    } catch (error) {
        console.error('✗ Error:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: error.response?.data?.error_message || error.message,
        });
    }
});

// Midtrans Webhook Handler
app.post('/webhook/midtrans', async (req, res) => {
    try {
        const { order_id, transaction_status, gross_amount } = req.body;

        console.log('🔔 Webhook received:', {
            order_id,
            transaction_status,
            gross_amount,
        });

        // Here you can update Firestore or database
        // Example:
        // const db = admin.firestore();
        // await db.collection('transactions').doc(order_id).update({
        //   paid: ['settlement', 'capture'].includes(transaction_status),
        //   paymentStatus: transaction_status,
        //   updatedAt: new Date(),
        // });

        res.json({ status: 'ok', message: 'Webhook processed' });
    } catch (error) {
        console.error('✗ Webhook error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Error handling
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`\n✅ GoLaundry Payment Server running on port ${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/health\n`);
});
