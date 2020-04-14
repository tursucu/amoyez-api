const bcrypt = require("bcryptjs");
const token = require("../../../middleware/token");
const { ApolloError} = require("apollo-server-express")

module.exports = {
  createUser: async (
    parent,
    { data: { email,name,password} },
    { User }
  ) => {
    const control = await User.findOne({ email });

    if (control) {
      const error = new Error("Üzgünüz; belirttiğin email kayıtlı.");
      error.error = "auth_failure";
      throw error;
    }

    await new User({
      email,
      name,
      password
    }).save();

    return { token: token.generate({email,name}, "7 days") };
  },
  signIn: async (parent, { data: { email, password } }, { User }) => {
    const controlEmail = await User.findOne({ email });
    if (!controlEmail) {
      const error = new ApolloError("Eposta adresi kayıtlı değil!", "400", {code:"ERROR_AUTH"});
      throw error;
    }

    const validPassword = await bcrypt.compare(password, controlEmail.password);
    if (!validPassword) {
      const error = new Error(
        "Üzgünüz; bu email ve şifre kombinasyonu geçerli değil."
      );
      error.error = "password_failure";
      throw error;
    }

    if (!controlEmail.authenticated) {
      const error = new Error("Üzgünüz; buraya girmeye yetkiniz yok.");
      error.error = "auth_failure";
      throw error;
    }

    

    return await { token: token.generate(controlEmail, "7 days") };
  }
};
