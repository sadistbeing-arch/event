import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  passwordHash: {
  type: String,
  required: true,
  select: false,
},
  description: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: '',
  },
  logoUrl: {
    type: String,
    trim: true,
    default: '',
  },
  role: {
    type: String,
    enum: ['organization', 'admin'],
    default: 'organization',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});


const Organization = mongoose.model('Organization', organizationSchema);

export default Organization;
