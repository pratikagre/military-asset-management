const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, required: true, enum: ['Vehicle', 'Weapon', 'Ammunition', 'Equipment'] },
    quantity: { type: Number, required: true, default: 0 },
    base: { type: String, required: true },
    assignedTo: { type: String, default: null },
    status: { type: String, enum: ['Active', 'In Maintenance', 'Expended', 'Decommissioned'], default: 'Active' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Asset', assetSchema);
