const mongoose = require('mongoose')
const { priorities, statuses } = require('../config/ticketEnums')

const commentSchema = new mongoose.Schema(
  {
    author: {
      type: String,
      required: [true, 'Comment author is required.'],
      trim: true,
      maxlength: [120, 'Comment author must be no more than 120 characters.'],
    },
    text: {
      type: String,
      required: [true, 'Comment text is required.'],
      trim: true,
      maxlength: [5000, 'Comment must be no more than 5000 characters.'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true },
)

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Ticket title is required.'],
      trim: true,
      minlength: [5, 'Ticket title must be at least 5 characters.'],
      maxlength: [100, 'Ticket title must be no more than 100 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Ticket description is required.'],
      trim: true,
      minlength: [10, 'Ticket description must be at least 10 characters.'],
      maxlength: [10000, 'Ticket description must be no more than 10000 characters.'],
    },
    raisedBy: {
      type: String,
      required: [true, 'Raised by is required.'],
      trim: true,
      maxlength: [120, 'Raised by must be no more than 120 characters.'],
    },
    priority: {
      type: String,
      enum: {
        values: priorities,
        message: 'Priority must be Low, Medium, or High.',
      },
      default: 'Medium',
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: statuses,
        message: 'Status must be Open, In Progress, Resolved, or Closed.',
      },
      default: 'Open',
      required: true,
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    slaDeadline: {
      type: Date,
      default: null,
    },
    requestedPriority: {
      type: String,
      enum: {
        values: priorities,
        message: 'Requested priority must be Low, Medium, or High.',
      },
      default: null,
    },
    priorityVerified: {
      type: Boolean,
      default: false,
    },
    priorityVerifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    priorityVerifiedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
)

module.exports = mongoose.model('Ticket', ticketSchema)
