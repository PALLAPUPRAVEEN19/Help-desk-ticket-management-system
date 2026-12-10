const mongoose = require('mongoose')
const { all: roles, EMPLOYEE } = require('../config/roles')

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      maxlength: [120, 'Name must be no more than 120 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email must be no more than 254 characters.'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: roles,
      default: EMPLOYEE,
      required: true,
    },
    tokenVersion: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  { timestamps: true },
)

userSchema.set('toJSON', {
  transform(_document, result) {
    delete result.passwordHash
    delete result.tokenVersion
    delete result.__v
    return result
  },
})

module.exports = mongoose.model('User', userSchema)
