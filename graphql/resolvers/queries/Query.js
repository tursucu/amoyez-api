const Query = {
    //USER Query
    currentUser: async (parent, args, { authControl, User }) => {
      if (!authControl) {
        return null;
      }
  
      return await User.findOne({ email: authControl.email });
    },
    user: async (parent, args, { }) => {
      return {messages:"Hİİİİ"};
    }
  };
  
  module.exports = Query;
  