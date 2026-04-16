const express = require('express');
const router = express.Router();
const Asset = require('../models/asset');
const Transaction = require('../models/transaction');
const { authorize } = require('../middleware/auth');

router.post('/', authorize(['Admin', 'Base Commander', 'Logistics Officer']), async (req, res) => {
    try {
        const { assetId, quantity, assignedTo, type } = req.body;
        
        if (!['Assignment', 'Expenditure'].includes(type)) {
             return res.status(400).json({ error: 'Invalid operation type' });
        }

        const asset = await Asset.findById(assetId);
        if (!asset) return res.status(404).json({ error: 'Asset not found' });
        
        if (req.user.role !== 'Admin' && asset.base !== req.user.base) {
            return res.status(403).json({ error: 'Cannot assign or expend assets from another base' });
        }

        if (asset.quantity < quantity) {
            return res.status(400).json({ error: 'Insufficient quantity available' });
        }

        asset.quantity -= quantity;
        if (asset.quantity === 0) {
            asset.status = type === 'Expenditure' ? 'Expended' : 'In Maintenance';
        }
        await asset.save();

        const transaction = new Transaction({
            transactionType: type,
            assetId: asset._id,
            quantity: Number(quantity),
            fromBase: asset.base,
            assignedTo: assignedTo,
            notes: type === 'Expenditure' ? 'Used or consumed' : 'Assigned to individual/unit',
            recordedBy: req.user.id
        });
        await transaction.save();

        res.status(201).json({ transaction, updatedAsset: asset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', authorize(['Admin', 'Base Commander', 'Logistics Officer']), async (req, res) => {
    try {
        let query = { transactionType: { $in: ['Assignment', 'Expenditure'] } };
        
        if (req.user.role !== 'Admin') {
            query.fromBase = req.user.base;
        }

        const records = await Transaction.find(query).populate('assetId').sort('-date');
        res.json(records);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
