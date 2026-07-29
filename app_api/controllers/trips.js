const Trip = require('../models/travlr');

// GET all trips — supports filtering and pagination
// Query params: page, limit (max 50), resort, search, startAfter
const tripsList = async (req, res) => {
  try {
    // Pagination — cap limit at 50 to prevent abuse
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip  = (page - 1) * limit;

    // Build filter object
    const filter = {};

    // Exact match on resort — uses compound index (resort:1, start:1)
    if (req.query.resort) {
      filter.resort = req.query.resort;
    }

    // Exact match on name — uses name index
    if (req.query.search) {
      filter.name = req.query.search;
    }

    // Filter by start date range
    if (req.query.startAfter) {
      filter.start = { $gte: new Date(req.query.startAfter) };
    }

    // Sort matches compound index order: resort:1, start:1
    const [trips, total] = await Promise.all([
      Trip.find(filter)
          .sort({ resort: 1, start: 1 })  // matches compound index exactly
          .skip(skip)
          .limit(limit)
          .exec(),
      Trip.countDocuments(filter).exec()
    ]);

    if (!trips || trips.length === 0) {
      return res.status(404).json({ message: 'No trips found' });
    }

    return res.status(200).json({
      trips,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
      }
    });

  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET single trip by code — uses unique index on code field
const tripsFindByCode = async (req, res) => {
  try {
    const trip = await Trip
      .findOne({ code: req.params.tripCode })
      .exec();
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    return res.status(200).json(trip);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// POST add new trip — requires editor role
const tripsAddTrip = async (req, res) => {
  try {
    const trip = await Trip.create({
      code:        req.body.code,
      name:        req.body.name,
      length:      req.body.length,
      start:       req.body.start,
      resort:      req.body.resort,
      perPerson:   req.body.perPerson,
      image:       req.body.image,
      description: req.body.description
    });
    return res.status(201).json(trip);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// PUT update trip — requires editor role
const tripsUpdateTrip = async (req, res) => {
  try {
    const trip = await Trip.findOneAndUpdate(
      { code: req.params.tripCode },
      {
        code:        req.body.code,
        name:        req.body.name,
        length:      req.body.length,
        start:       req.body.start,
        resort:      req.body.resort,
        perPerson:   req.body.perPerson,
        image:       req.body.image,
        description: req.body.description
      },
      { new: true }
    ).exec();
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    return res.status(200).json(trip);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// DELETE trip — requires admin role
const tripsDeleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findOneAndDelete(
      { code: req.params.tripCode }
    ).exec();
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    return res.status(200).json({ message: 'Trip deleted successfully', trip });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  tripsList,
  tripsFindByCode,
  tripsAddTrip,
  tripsUpdateTrip,
  tripsDeleteTrip
};