const express = require('express');
const router = express.Router();
const Asset = require('../models/asset');
const Transaction = require('../models/transaction');
const { authorize } = require('../middleware/auth');

router.post('/', authorize(['Admin', 'Base Commander']), async (req, res) => {
    try {
        const { assetId, quantity, toBase } = req.body;
        
        const asset = await Asset.findById(assetId);
        if (!asset) return res.status(404).json({ error: 'Asset not found' });
        
        if (req.user.role === 'Base Commander' && asset.base !== req.user.base) {
            return res.status(403).json({ error: 'Cannot transfer assets from another base' });
        }

        if (asset.quantity < quantity) {
            return res.status(400).json({ error: 'Insufficient quantity for transfer' });
        }

        asset.quantity -= quantity;
        if (asset.quantity === 0) {
            asset.status = 'Decommissioned';
        }
        await asset.save();

        let newAsset = await Asset.findOne({ name: asset.name, base: toBase, status: 'Active' });
        if (newAsset) {
            newAsset.quantity += Number(quantity);
            await newAsset.save();
        } else {
            newAsset = new Asset({
                name: asset.name,
                type: asset.type,
                quantity: Number(quantity),
                base: toBase
            });
            await newAsset.save();
        }

        const transaction = new Transaction({
            transactionType: 'Transfer',
            assetId: asset._id,
            quantity: Number(quantity),
            fromBase: asset.base,
            toBase,
            recordedBy: req.user.id
        });
        await transaction.save();

        res.status(201).json({ transaction, updatedAsset: asset, newAsset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', authorize(['Admin', 'Base Commander', 'Logistics Officer']), async (req, res) => {
    try {
        let query = { transactionType: 'Transfer' };
        if (req.user.role !== 'Admin') {
            query.$or = [{ fromBase: req.user.base }, { toBase: req.user.base }];
        }

        const transfers = await Transaction.find(query).populate('assetId').sort('-date');
        res.json(transfers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
