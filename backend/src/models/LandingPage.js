import mongoose from 'mongoose';

const sectionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['about', 'schedule', 'speakers', 'sponsors', 'venue', 'faqs', 'contact', 'highlights'],
    required: true,
  },
  title: {
    type: String,
    trim: true,
    maxlength: 120,
    default: '',
  },
  content: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  imageUrl: {
    type: String,
    trim: true,
    default: '',
  },
  order: {
    type: Number,
    min: 0,
    default: 0,
  },
}, { _id: true });

const landingPageSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    unique: true,
  },
  heading: {
    type: String,
    trim: true,
    maxlength: 160,
    default: '',
  },
  description: {
    type: String,
    trim: true,
    maxlength: 3000,
    default: '',
  },
  bannerUrl: {
    type: String,
    trim: true,
    default: '',
  },
  sections: {
    type: [sectionSchema],
    default: [],
  },
  theme: {
    primaryColor: {
      type: String,
      default: '#2563eb',
    },
    secondaryColor: {
      type: String,
      default: '#111827',
    },
    font: {
      type: String,
      default: 'Inter',
    },
  },
}, {
  timestamps: true,
});

const LandingPage = mongoose.model('LandingPage', landingPageSchema);

export default LandingPage;
