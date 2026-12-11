import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 120,
  },
  slug: {
    type: String,
    trim: true,
    lowercase: true,
    unique: true,
    sparse: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 5000,
  },
  category: {
    type: String,
    required: true,
    trim: true,
    maxlength: 60,
  },
  date: {
    type: Date,
    required: true,
  },
  startTime: {
    type: String,
    required: true,
    trim: true,
  },
  endTime: {
    type: String,
    required: true,
    trim: true,
  },
  venue: {
    type: String,
    trim: true,
    default: '',
    maxlength: 300,
  },
  mode: {
    type: String,
    enum: ['online', 'offline'],
    required: true,
  },
  organizerName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  contactEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  contactPhone: {
    type: String,
    required: true,
    trim: true,
  },
  bannerUrl: {
    type: String,
    trim: true,
    default: '',
  },
  logoUrl: {
    type: String,
    trim: true,
    default: '',
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled', 'completed'],
    default: 'draft',
    index: true,
  },
}, {
  timestamps: true,
});

eventSchema.index({ organization: 1, createdAt: -1 });
// eventSchema.index({ slug: 1 }, { unique: true, sparse: true });

const Event = mongoose.model('Event', eventSchema);

export default Event;
