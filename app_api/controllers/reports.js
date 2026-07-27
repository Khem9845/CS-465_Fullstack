const Trip = require('../models/travlr');

// Aggregation Pipeline 1: Top 5 resorts by trip count and average price
const getTopResorts = async () => {
  return Trip.aggregate([
    {
      $group: {
        _id: '$resort',
        tripCount: { $sum: 1 },
        avgPrice:  { $avg: { $toDouble: '$perPerson' } }
      }
    },
    { $sort: { tripCount: -1 } },
    { $limit: 5 },
    {
      $project: {
        _id: 0,
        resort:    '$_id',
        tripCount: 1,
        avgPrice:  { $round: ['$avgPrice', 2] }
      }
    }
  ]);
};

// Aggregation Pipeline 2: Trip count by month
const getTripsByMonth = async () => {
  return Trip.aggregate([
    {
      $group: {
        _id: {
          year:  { $year:  '$start' },
          month: { $month: '$start' }
        },
        tripCount: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    {
      $project: {
        _id:       0,
        year:      '$_id.year',
        month:     '$_id.month',
        tripCount: 1
      }
    }
  ]);
};

// Aggregation Pipeline 3: Price statistics across all trips
const getPriceStats = async () => {
  return Trip.aggregate([
    {
      $group: {
        _id:      null,
        avgPrice: { $avg: { $toDouble: '$perPerson' } },
        minPrice: { $min: { $toDouble: '$perPerson' } },
        maxPrice: { $max: { $toDouble: '$perPerson' } },
        total:    { $sum: 1 }
      }
    },
    {
      $project: {
        _id:      0,
        avgPrice: { $round: ['$avgPrice', 2] },
        minPrice: 1,
        maxPrice: 1,
        total:    1
      }
    }
  ]);
};

// GET /api/reports/summary — admin only
const getReportsSummary = async (req, res) => {
  try {
    const [topResorts, tripsByMonth, priceStats] = await Promise.all([
      getTopResorts(),
      getTripsByMonth(),
      getPriceStats()
    ]);

    return res.status(200).json({
      generatedAt: new Date().toISOString(),
      topResorts,
      tripsByMonth,
      priceStats: priceStats[0] || {}
    });

  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = { getReportsSummary };