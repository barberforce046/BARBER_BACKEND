const express = require('express');
const auth = require('../middleware/auth');
const Cut = require('../models/Cut');
const Client = require('../models/Client');

const router = express.Router();

// Crear cliente
router.post('/client', auth('barber'), async (req, res) => {
  try {
    const { firstName, lastName } = req.body;
    if (!firstName || !lastName) {
      return res.status(400).json({ message: 'Faltan nombres' });
    }
    const client = await Client.create({ firstName, lastName });
    res.status(201).json(client);
  } catch (err) {
    res.status(500).json({ message: 'Error al crear cliente', error: err.message });
  }
});

// Buscar cliente por nombre
router.get('/client', auth('barber'), async (req, res) => {
  try {
    const { name } = req.query;
    const regex = name ? new RegExp(name, 'i') : null;
    const clients = await Client.find(
      regex ? { $or: [{ firstName: regex }, { lastName: regex }] } : {}
    ).limit(50);
    res.json(clients);
  } catch (err) {
    res.status(500).json({ message: 'Error al buscar clientes', error: err.message });
  }
});

// Registrar corte
router.post('/cuts', auth('barber'), async (req, res) => {
  try {
    const { clientId, price, paymentMethod, observations } = req.body;
    if (!clientId || !price || !paymentMethod) {
      return res.status(400).json({ message: 'Faltan datos del corte' });
    }
    const cut = await Cut.create({
      barberId: req.user.id,
      clientId,
      price,
      paymentMethod,
      observations: observations || ''
    });
    res.status(201).json(cut);
  } catch (err) {
    res.status(500).json({ message: 'Error al registrar corte', error: err.message });
  }
});

// Listar cortes del día para el barbero
router.get('/cuts/today', auth('barber'), async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const cuts = await Cut.find({
      barberId: req.user.id,
      createdAt: { $gte: start, $lte: end }
    }).populate('clientId', 'firstName lastName').sort({ createdAt: -1 });

    res.json(cuts);
  } catch (err) {
    res.status(500).json({ message: 'Error al listar cortes', error: err.message });
  }
});

// Filtrar cortes por fecha
router.get('/cuts', auth('barber'), async (req, res) => {
  try {
    const { date } = req.query; // formato ISO yyyy-mm-dd
    if (!date) return res.status(400).json({ message: 'Falta parámetro date' });
    const d = new Date(date);
    const start = new Date(d);
    start.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setHours(23, 59, 59, 999);

    const cuts = await Cut.find({
      barberId: req.user.id,
      createdAt: { $gte: start, $lte: end }
    }).populate('clientId', 'firstName lastName').sort({ createdAt: -1 });

    res.json(cuts);
  } catch (err) {
    res.status(500).json({ message: 'Error al filtrar cortes', error: err.message });
  }
});

module.exports = router;