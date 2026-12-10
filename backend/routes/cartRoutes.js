
const express = require('express');
const router = express.Router();
const Cart = require('../models/cart');
const Product = require('../models/product');
const { authMiddleware } = require('../middleware/authMiddleware');

router.use(authMiddleware);

// View cart
router.get('/', async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.id })
            .populate('items.product');

        res.json(cart || { items: [] });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add product to cart
router.post('/', async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: 'Quantity must be a positive integer'
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        let cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            cart = new Cart({ user: req.user.id, items: [] });
        }

        const item = cart.items.find(
            item => item.product.toString() === productId
        );

        if (item) {
            item.quantity += quantity;
        } else {
            cart.items.push({ product: productId, quantity });
        }

        await cart.save();

        res.status(201).json(
            await cart.populate('items.product')
        );
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update cart quantity
router.put('/:productId', async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: 'Quantity must be a positive integer'
            });
        }

        const cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const item = cart.items.find(
            item => item.product.toString() === req.params.productId
        );

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        item.quantity = quantity;
        await cart.save();

        res.json(await cart.populate('items.product'));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Remove product from cart
router.delete('/:productId', async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = cart.items.filter(
            item => item.product.toString() !== req.params.productId
        );

        await cart.save();

        res.json({
            message: 'Product removed from cart',
            cart
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
