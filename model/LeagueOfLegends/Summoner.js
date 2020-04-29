const mongoose = require("mongoose");
const Schema = mongoose.Schema;
require('mongoose-long')(mongoose);
const Long = mongoose.Schema.Types.Long;
const Int = require('mongoose-int32');

const SummonerSchema = new Schema(
  {
    region: String,
    id: { type: String, required: true },
    accountId: { type: String, required: true },
    puuid: { type: String, required: true },
    name: { type: String, required: true },
    searchname: { type: String, required: true },
    profileIconId: Int,
    revisionDate: { type: Long, required: true },
    summonerLevel: { type: Long, required: true },
    lastUpdate: { type: Long, default: Date.now }
  },
  { collection: "Summoner" }
);

module.exports = mongoose.model("Summoner", SummonerSchema);
