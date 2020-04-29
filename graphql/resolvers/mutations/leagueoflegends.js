const { Request } = require('../../../middleware/request');
const request = new Request();
const delay = require('delay');
const Moment = require('moment');
module.exports = {
	leagueV1: async (
		parent,
		{ data: { region, tier, division, queue } },
		{ ErrorData, LeagueEntry, MiniSeries }
	) => {
		let page = 1;
		let length = 1;
		let delayMs = 1;
		while (0 < length) {
			//Riot Verisi
			const url = `https://${region}.api.riotgames.com/lol/league-exp/v4/entries/${queue}/${tier}/${division}?page=${page}&api_key=${process.env.RIOT_API_KEY}`;

			const league = await request.get(url);
			if (league.status === 429) {
				await delay(1000 * delayMs);
				delayMs *= 2;
			} else if (league.status !== 200) {
				await new ErrorData({
					status: league.status,
					modul: 'leagueV1',
					url: `https://${region}.api.riotgames.com/lol/league-exp/v4/entries/${queue}/${tier}/${division}?page=${page}&api_key=`,
				}).save();
				delayMs = 1;
				page++;
			} else {
				delayMs = 1;
				length = league.data.length;
				page++;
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
							summonerName: loopLeague.summonerName,
						},
						{ upsert: true, new: true }
					);

					if (loopLeague.miniSeries) {
						await MiniSeries.findOneAndUpdate(
							{
								region: region,
								summonerId: loopLeague.summonerId,
							},
							{
								region: region,
								summonerId: loopLeague.summonerId,
								progress: loopLeague.miniSeries.progress,
								target: loopLeague.miniSeries.target,
								losses: loopLeague.miniSeries.losses,
								wins: loopLeague.miniSeries.wins,
								queueType: loopLeague.queueType,
							},
							{ upsert: true, new: true }
						);
					} else {
						await MiniSeries.findOneAndDelete({
							region: region,
							summonerId: loopLeague.summonerId,
						});
					}
				}
			}
		}
		return await { status: 1 };
	},
	summonerV1: async (
		parent,
		{ data: { region } },
		{ ErrorData, LeagueEntry, Summoner }
	) => {
		const leagueGetSummoner = await LeagueEntry.find({
			region,
		});

		let delayMs = 1;

		for await (const loopSummoner of leagueGetSummoner) {
			const url = `https://${region}.api.riotgames.com/lol/summoner/v4/summoners/${loopSummoner.summonerId}?api_key=${process.env.RIOT_API_KEY}`;

			const summonerUrl = await request.get(url);
			if (summonerUrl.status === 429) {
				await delay(1000 * delayMs);
				delayMs *= 2;
			} else if (summonerUrl.status !== 200) {
				await new ErrorData({
					status: summonerUrl.status,
					modul: 'summoner',
					url: `https://${region}.api.riotgames.com/lol/summoner/v4/summoners/${loopSummoner.summonerId}?api_key=`,
				}).save();
				delayMs = 1;
			} else {
				delayMs = 1;
				await Summoner.findOneAndUpdate(
					{ region: region, id: summonerUrl.data.id },
					{
						region: region,
						id: summonerUrl.data.id,
						accountId: summonerUrl.data.accountId,
						puuid: summonerUrl.data.puuid,
						name: summonerUrl.data.name,
						searchname: summonerUrl.data.name.replace(/ /g, ''),
						profileIconId: summonerUrl.data.profileIconId,
						revisionDate: summonerUrl.data.revisionDate,
						summonerLevel: summonerUrl.data.summonerLevel,
					},
					{ upsert: true, new: true }
				);
			}
		}
		return { status: 1 };
	},
	matchListV1: async (
		parent,
		{ data: { region } },
		{ Summoner, MatchReference, ErrorData }
	) => {
		const matchListSummoner = await Summoner.find({
			region,
		});

		for (let loopList of matchListSummoner) {
			let beginIndex = 0;
			let length = 1;
			let delayMs = 1;
			while (0 < length) {
				const endIndex = beginIndex + 100;
				const url = `https://${region}.api.riotgames.com/lol/match/v4/matchlists/by-account/${loopList.accountId}?beginIndex=${beginIndex}&endIndex=${endIndex}&api_key=${process.env.RIOT_API_KEY}`;

				const matchListUrl = await request.get(url);

				const listParse = matchListUrl.data;
				const sortList = listParse.matches.sort(
					(a, b) =>
						new Moment(a.timestamp).format() - new Moment(b.timestamp).format()
				);
				length = sortList.length;
				if (matchListUrl.status === 429) {
					await delay(1000 * delayMs);
					delayMs *= 2;
				} else if (matchListUrl.status !== 200) {
					await new ErrorData({
						status: matchListUrl.status,
						modul: 'matchlist',
						url: `https://${region}.api.riotgames.com/lol/match/v4/matchlists/by-account/${loopList.accountId}?season=${season}&beginIndex=${beginIndex}&endIndex=${endIndex}&api_key=`,
					}).save();
					delayMs = 1;
					beginIndex += 100;
				} else {
					delayMs = 1;
					beginIndex += 100;
					for (let loopMatchList of sortList) {
						const control = await MatchReference.findOne({
							region: region,
							accountId: loopList.accountId,
							gameId: loopMatchList.gameId,
						});

						const seasonStart = new Moment('2020-01-10T04:00:00.000Z').format();
						const matchTime = new Moment(loopMatchList.timestamp).format();
						if (control) {
							length = 0;
							break; /**Herhangi bir güncelleme gerekmez. */
						} else if (seasonStart > matchTime) {
							length = 0;
							break;
						} else {
							//Save
							await new MatchReference({
								region: region,
								accountId: loopList.accountId,
								gameId: loopMatchList.gameId,
								platformId: loopMatchList.platformId,
								champion: loopMatchList.champion,
								queue: loopMatchList.queue,
								season: loopMatchList.season,
								timestamp: loopMatchList.timestamp,
								role: loopMatchList.role,
								lane: loopMatchList.lane,
							}).save();
						}
					}
				}
			}
		}
		return { status: 1 };
	},
};
