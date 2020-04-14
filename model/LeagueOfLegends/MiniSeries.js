const mongoose = require("mongoose");
const Schema = mongoose.Schema;
require('mongoose-long')(mongoose);
const Int = require('mongoose-int32');

const MiniSeriesSchema = new Schema(
  {
    region: String,
    summonerId: String,
    queueType: String,
    progress: String,
    target: Int,
    losses: Int,
    wins: Int
  },
  { collection: "MiniSeries" }
);

module.exports = mongoose.model("MiniSeries", MiniSeriesSchema);
