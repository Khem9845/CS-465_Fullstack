const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  code:        { 
    type: String, 
    required: [true, 'Trip code is required'],
    unique: true,
    trim: true
  },
  name:        { 
    type: String, 
    required: [true, 'Trip name is required'],
    minlength: [3, 'Trip name must be at least 3 characters'],
    default: '' 
  },
  length:      { 
    type: String, 
    required: [true, 'Trip length is required'],
    default: '' 
  },
  start:       { 
    type: Date,
    required: [true, 'Start date is required'],
    default: Date.now 
  },
  end:         { 
    type: Date,
    default: null
  },
  resort:      { 
    type: String, 
    required: [true, 'Resort is required'],
    default: '' 
  },
  perPerson:   { 
    type: String, 
    required: [true, 'Price per person is required'],
    default: '0' 
  },
  image:       { 
    type: String, 
    required: [true, 'Image is required'],
    default: '' 
  },
  description: { 
    type: String, 
    required: [true, 'Description is required'],
    default: '' 
  },
});

// Compound index for efficient filtering and sorting
tripSchema.index({ resort: 1, start: 1 });

// Index for name search
tripSchema.index({ name: 1 });

// Index for price queries
tripSchema.index({ perPerson: 1 });

// Pre-save hook — validate end date is after start date
tripSchema.pre('save', function(next) {
  if (this.end && this.start && this.end <= this.start) {
    return next(new Error('End date must be after start date'));
  }
  next();
});

const Trip = mongoose.model('trips', tripSchema);
module.exports = Trip;