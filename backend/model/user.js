const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose").default;
const Schema = mongoose.Schema;

const userSchema = new Schema({
  email: {
    type: String,
  }
});
// username and  password  auto created by the passport
userSchema.plugin(passportLocalMongoose);


const User = mongoose.model("User", userSchema);
module.exports = User;

