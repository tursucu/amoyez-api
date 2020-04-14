const mongoose = require("mongoose");
const Schema = mongoose.Schema;
require("mongoose-long")(mongoose);
const Int = require("mongoose-int32");

const LeagueEntrySchema = new Schema(
  {
    region: String,
    leagueId: String,
    queueType: String,
    tier: String,
    rank: String,
    summonerId: String,
    summonerName: String,
    leaguePoints: Int,
    losses: Int,
    wins: Int,
    veteran: Boolean,
    inactive: Boolean,
    freshBlood: Boolean,
    hotStreak: Boolean
  },
  { collection: "LeagueEntry" }
);

module.exports = mongoose.model("LeagueEntry", LeagueEntrySchema);
