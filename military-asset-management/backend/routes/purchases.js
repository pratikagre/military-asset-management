const express = require('express');
const router = express.Router();
const Asset = require('../models/asset');
const Transaction = require('../models/transaction');
const { authorize } = require('../middleware/auth');

router.post('/', authorize(['Admin', 'Logistics Officer']), async (req, res) => {
    try {
        const { name, type, quantity, toBase } = req.body;
        
        if (req.user.role === 'Logistics Officer' && toBase !== req.user.base) {
            return res.status(403).json({ error: 'Logistics Officer can only purchase for their assigned base' });
        }

        let asset = await Asset.findOne({ name, base: toBase, status: 'Active' });
        if (asset) {
            asset.quantity += Number(quantity);
            asset.updatedAt = Date.now();
            await asset.save();
        } else {
            asset = new Asset({
                name,
                type,
                quantity: Number(quantity),
                base: toBase
            });
            await asset.save();
        }

        const transaction = new Transaction({
            transactionType: 'Purchase',
            assetId: asset._id,
            quantity: Number(quantity),
            toBase,
            recordedBy: req.user.id
        });
        await transaction.save();

        res.status(201).json({ asset, transaction });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', authorize(['Admin', 'Base Commander', 'Logistics Officer']), async (req, res) => {
    try {
        let query = { transactionType: 'Purchase' };
        if (req.user.role !== 'Admin') {
            query.toBase = req.user.base;
        }

        const purchases = await Transaction.find(query).populate('assetId').sort('-date');
        res.json(purchases);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
