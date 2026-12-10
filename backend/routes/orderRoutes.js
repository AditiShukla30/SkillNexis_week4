
const express = require('express');
const router = express.Router();
const Order = require('../models/order');
const Cart = require('../models/cart');
const Product = require('../models/product');
const {
    authMiddleware,
    adminMiddleware
} = require('../middleware/authMiddleware');

router.use(authMiddleware);

// Place order
router.post('/', async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.id })
            .populate('items.product');

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: 'Your cart is empty'
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of cart.items) {
            const product = item.product;

            if (!product || product.stock < item.quantity) {
                return res.status(400).json({
                    message: `Insufficient stock for ${product?.name || 'a product'}`
                });
            }

            totalAmount += product.price * item.quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });
        }

        for (const item of cart.items) {
            item.product.stock -= item.quantity;
            await item.product.save();
        }

        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            totalAmount
        });

        cart.items = [];
        await cart.save();

        res.status(201).json({
            message: 'Order placed successfully',
            order
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View my orders
router.get('/my-orders', async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin: View all orders
router.get('/', adminMiddleware, async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin: Update order status
router.put('/:id/status', adminMiddleware, async (req, res) => {
    try {
        const allowedStatuses = [
            'Pending',
            'Processing',
            'Shipped',
            'Delivered',
            'Cancelled'
        ];

        if (!allowedStatuses.includes(req.body.status)) {
            return res.status(400).json({
                message: 'Invalid order status'
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
