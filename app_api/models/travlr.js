const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  code:        { type: String, required: true, unique: true },
  name:        { type: String, required: true, default: '' },
  length:      { type: String, required: true, default: '' },
  start:       { type: Date,   required: true, default: Date.now },
  resort:      { type: String, required: true, default: '' },
  perPerson:   { type: String, required: true, default: '0' },
  image:       { type: String, required: true, default: '' },
  description: { type: String, required: true, default: '' },
});

// Compound index for efficient filtering and sorting
// Supports queries on resort + start date combinations
tripSchema.index({ resort: 1, start: 1 });

// Index for name search
tripSchema.index({ name: 1 });

// Index for price range queries (perPerson stored as String, cast at query time)
tripSchema.index({ perPerson: 1 });

const Trip = mongoose.model('trips', tripSchema);
module.exports = Trip;