const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const authorizationToken= req.get("Authorization");

  if (!authorizationToken) {
    req.authControl = false;
    return next();
  }
  const token = authorizationToken.split(" ")[1];

  let decodedToken;
  try {
    decodedToken = jwt.verify(token, process.env.SECRET_KEY);
  } catch (err) {
    req.authControl = false;
    return next();
  }

  if (!decodedToken) {
    req.authControl = false;
    return next();
  }
  req.authControl = decodedToken;
  next();
};
