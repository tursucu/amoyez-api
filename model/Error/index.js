const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Int = require('mongoose-int32');

const errorSchema = new Schema({
  status: {
    type: Int
  },
  time: {
    type: Date,
    default: Date.now
  },
  modul: {
    type: String
  },
  url: {
    type: String
  }
});

module.exports = mongoose.model("lolError", errorSchema);
