const jwt = require("jsonwebtoken");
const token = {
  generate: (
    { name, email },
    expiresIn
  ) => {
    return jwt.sign(
      { name, email },
      process.env.SECRET_KEY,
      { expiresIn }
    );
  }
};

module.exports = token;
