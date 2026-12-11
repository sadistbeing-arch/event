import mongoose from 'mongoose';

const fieldSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    match: /^[a-zA-Z][a-zA-Z0-9_]*$/,
  },
  label: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120,
  },
  type: {
    type: String,
    enum: ['text', 'textarea', 'email', 'phone', 'number', 'dropdown', 'radio', 'checkbox', 'date'],
    required: true,
  },
  required: {
    type: Boolean,
    default: false,
  },
  options: {
    type: [String],
    default: [],
  },
  order: {
    type: Number,
    min: 0,
    default: 0,
  },
}, { _id: true });

const registrationFormSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    unique: true,
  },
  title: {
    type: String,
    trim: true,
    maxlength: 120,
    default: 'Registration Form',
  },
  fields: {
    type: [fieldSchema],
    default: [],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

const RegistrationForm = mongoose.model('RegistrationForm', registrationFormSchema);

export default RegistrationForm;
