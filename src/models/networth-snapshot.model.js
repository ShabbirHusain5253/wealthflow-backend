const mongoose = require('mongoose');

const netWorthSnapshotSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    netWorth: {
      type: Number,
      required: true
    },
    date: {
      type: Date,
      required: true,
      index: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model('NetWorthSnapshot', netWorthSnapshotSchema);
