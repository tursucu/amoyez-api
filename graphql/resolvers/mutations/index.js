const user = require("./user");
const leagueoflegends = require("./leagueoflegends");

const Mutation = {
  ...user,
  ...leagueoflegends
};

module.exports = Mutation;