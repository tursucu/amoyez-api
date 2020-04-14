const { Request } = require("../../../middleware/request");
const request = new Request();
const delay = require("delay");

module.exports = {
  leagueV1: async (
    parent,
    { data: { region, tier, division, queue } },
    { ErrorData, LeagueEntry, MiniSeries}
  ) => {
    
    for (i = 1, length = 1, delayMs = 1; length > 0;) {
      //Riot Verisi
      const url = `https://${region}.api.riotgames.com/lol/league-exp/v4/entries/${queue}/${tier}/${division}?page=${i}&api_key=${process.env.RIOT_API_KEY}`;

      const league = await request.get(url);
      

      switch (true) {
        case (league.status === 429):
          await delay(1000 * delayMs);
          delayMs *= 2
          break;
        case (league.status !== 200):
          await new ErrorData({
            status: league.status,
            modul: "leagueV1",
            url: `https://${region}.api.riotgames.com/lol/league-exp/v4/entries/${queue}/${tier}/${division}?page=${i}&api_key=`
          }).save();
          delayMs = 1;
          break;
        default:
          delayMs = 1;
          length = league.data.length;
          i++;
          for (let loopLeague of league.data) {
            await LeagueEntry.findOneAndUpdate(
              { region: region, summonerId: loopLeague.summonerId },
              {
                region: region,
                leagueId: loopLeague.leagueId,
                queueType: loopLeague.queueType,
                tier: loopLeague.tier,
                rank: loopLeague.rank,
                leaguePoints: loopLeague.leaguePoints,
                wins: loopLeague.wins,
                losses: loopLeague.losses,
                veteran: loopLeague.veteran,
                inactive: loopLeague.inactive,
                freshBlood: loopLeague.freshBlood,
                hotStreak: loopLeague.hotStreak,
                summonerId: loopLeague.summonerId,
                summonerName: loopLeague.summonerName
              },
              { upsert: true, new: true }
            );
  
            if (loopLeague.miniSeries) {
              await MiniSeries.findOneAndUpdate(
                {
                  region: region,
                  summonerId: loopLeague.summonerId
                },
                {
                  region: region,
                  summonerId: loopLeague.summonerId,
                  progress: loopLeague.miniSeries.progress,
                  target: loopLeague.miniSeries.target,
                  losses: loopLeague.miniSeries.losses,
                  wins: loopLeague.miniSeries.wins,
                  queueType: loopLeague.queueType
                },
                { upsert: true, new: true }
              );
            } else {
              await MiniSeries.findOneAndDelete({
                region: region,
                summonerId: loopLeague.summonerId
              });
            }
  
          }
      }

    }
    return await {status:1}
  }
};
