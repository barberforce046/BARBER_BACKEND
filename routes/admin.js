const express = require('express');
const auth = require('../middleware/auth');
const Cut = require('../models/Cut');
const User = require('../models/User');

const router = express.Router();

// GET /api/admin/cuts -> ver todos los cortes con filtros opcionales
router.get('/cuts', auth('admin'), async (req, res) => {
  try {
    const { barber, date, paymentMethod } = req.query; // barber: id

    const query = {};
    if (barber) query.barberId = barber;
    if (paymentMethod) query.paymentMethod = paymentMethod;

    if (date) {
      const d = new Date(date);
      const start = new Date(d);
      start.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: start, $lte: end };
    }

    const cuts = await Cut.find(query)
      .populate('barberId', 'name role')
      .populate('clientId', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json(cuts);
  } catch (err) {
    res.status(500).json({ message: 'Error al listar cortes', error: err.message });
  }
});

// GET /api/admin/stats -> estadísticas del día
router.get('/stats', auth('admin'), async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const matchStage = { createdAt: { $gte: start, $lte: end } };

    // total ingresos del día y número de cortes
    const totals = await Cut.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalIngresos: { $sum: '$price' },
          numeroCortes: { $count: {} }
        }
      }
    ]);

    // total por barbero
    const porBarbero = await Cut.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$barberId',
          total: { $sum: '$price' },
          cortes: { $count: {} }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'barber'
        }
      },
      { $unwind: '$barber' },
      { $project: { _id: 0, barberId: '$barber._id', barberName: '$barber.name', total: 1, cortes: 1 } }
    ]);

    const summary = {
      totalIngresosDia: totals[0]?.totalIngresos || 0,
      numeroCortesDia: totals[0]?.numeroCortes || 0,
      totalPorBarbero: porBarbero
    };

    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: 'Error al obtener estadísticas', error: err.message });
  }
});

module.exports = router;