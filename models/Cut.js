const mongoose = require('mongoose');

const cutSchema = new mongoose.Schema(
  {
    barberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    price: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['efectivo', 'transferencia', 'tarjeta'], required: true },
    observations: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cut', cutSchema);