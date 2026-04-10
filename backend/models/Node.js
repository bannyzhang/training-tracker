const mongoose = require('mongoose');

const nodeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['published', 'hidden'],
    default: 'hidden',
  },
  position: {
    top: {
      type: String,
      required: true,
    },
    left: {
      type: String,
      required: true,
    },
  },
  labelPosition: {
    top: {
      type: String,
      required: true,
    },
    left: {
      type: String,
      required: true,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Node = mongoose.model('Node', nodeSchema);

module.exports = Node;