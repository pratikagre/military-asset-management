const express = require('express');
const router = express.Router();
const Asset = require('../models/asset');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
    try {
        let query = {};
        if (req.user.role !== 'Admin') {
            query.base = req.user.base;
        }
        
        if (req.query.base && req.user.role === 'Admin') query.base = req.query.base;
        if (req.query.type) query.type = req.query.type;

        const assets = await Asset.find(query).sort('-updatedAt');
        res.json(assets);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id/status', authorize(['Admin', 'Base Commander']), async (req, res) => {
    try {
        const { status } = req.body;
        const asset = await Asset.findById(req.params.id);
        
        if (!asset) return res.status(404).json({ error: 'Asset not found' });
        
        if (req.user.role === 'Base Commander' && asset.base !== req.user.base) {
             return res.status(403).json({ error: 'Cannot update asset in another base' });
        }

        asset.status = status;
        asset.updatedAt = Date.now();
        await asset.save();
        
        res.json(asset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/stats', authenticate, async (req, res) => {
    try {
        let match = {};
        if (req.user.role !== 'Admin') {
            match.base = req.user.base;
        }

        const stats = await Asset.aggregate([
            { $match: match },
            { $group: { _id: '$type', totalQuantity: { $sum: '$quantity' } } }
        ]);

        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
