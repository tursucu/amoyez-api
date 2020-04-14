const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Schema = mongoose.Schema;

const userSchema = new Schema({
  name: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  role: {
    type: String,
    required: true,
    uppercase: true,
    default: "USER"
  },
  authenticated: {
    type: Boolean,
    required: true,
    default: false
  }
});

userSchema.pre("save", function(next) {
  if (!this.isModified("password")) {
    return next();
  }

  bcrypt.hash(this.password, 10).then(hash => {
    this.password = hash;
    next();
  });
});

module.exports = mongoose.model("user", userSchema);
