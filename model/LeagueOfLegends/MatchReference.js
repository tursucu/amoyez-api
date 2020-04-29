const mongoose = require("mongoose");
const Schema = mongoose.Schema;
require('mongoose-long')(mongoose);
const Long = mongoose.Schema.Types.Long;
const Int = require('mongoose-int32');
const MatchReferenceSchema = new Schema(
  {
    region: String,
    accountId: String,
    gameId: Long,
    platformId: String,
    champion: Int,
    queue: Int,
    season: Int,
    timestamp: Long,
    role: String,
    lane: String
  },
  { collection: "MatchReference" }
);

module.exports = mongoose.model("MatchReference", MatchReferenceSchema);
