//Package Import
const http = require("http");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
require("dotenv").config();
const { ApolloServer } = require("apollo-server-express");
const { importSchema } = require("graphql-import");
const { makeExecutableSchema } = require("graphql-tools");

//Resolver
const resolvers = require("./graphql/resolvers/index");

//Middleware
const auth = require("./middleware/auth");

//Model
const User = require("./model/User")
const ErrorData = require("./model/Error")

const LeagueEntry = require("./model/LeagueOfLegends/LeagueEntry")
const MiniSeries = require("./model/LeagueOfLegends/MiniSeries")

const directiveResolvers = {
    isAuthenticated: async (next, source, args, { authControl, User }) => {
        if (!authControl) {
          return null;
        }
        const user = await User.findOne({
          email: authControl.email
        });
        if (user.authenticated) return next();
        throw new Error(`Must be logged in to view this field`);
      },
      hasRole: async (next, source, { role }, { authControl, User }) => {
        if (!authControl) {
          return null;
        }
        const user = await User.findOne({
          email: authControl.email
        });
        if (role === user.role) return next();
        throw new Error(`Must have role: ${role}, you have role: ${user.role}`);
      }
  };

const schema = makeExecutableSchema({
    typeDefs: importSchema("./graphql/schema.graphql"),
    resolvers,
    directiveResolvers
});

const server = new ApolloServer({
    schema,
    playground: true,
    context: ({ req }) => ({
        User,
        authControl: req.authControl,
        ErrorData,
        LeagueEntry,
        MiniSeries
    }),
    introspection: true,
    pretty: true,
    debug: false
});

mongoose.set("useCreateIndex", true);
mongoose.set("useFindAndModify", false);
mongoose
    .connect(process.env.DB_HOST, {
        useUnifiedTopology: true,
        useNewUrlParser: true
    })
    .then(() => console.log("🚀 Connected to MongoDB"))
    .catch(e => console.log(e));

const app = express();
app.use(cors());
app.use(
    bodyParser.urlencoded({
        extended: true
    })
);
app.use(bodyParser.json());

app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader(
        "Access-Control-Allow-Methods",
        "OPTIONS, GET, POST, PUT, PATCH, DELETE"
    );
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Content-Type", "application/json");
    if (req.method === "OPTIONS") {
        return res.sendStatus(200);
    }
    next();
});
app.use(auth);

app.get("*", function (req, res, next) {
    res.status(400)
    res.json({
        "error": "Bad Request",
        "status": 400,
        "message": "A required parameter was not provided."
    })
})

//server.applyMiddleware({ app, path: "/v1" });
server.applyMiddleware({ app });
const httpServer = http.createServer(app);
server.installSubscriptionHandlers(httpServer);

httpServer.listen(process.env.PORT || 4001, err => {
    if (err) {
        return err;
    }
    console.log(`🚀 Server ready at http://localhost:4001${server.graphqlPath}`);
});
httpServer.setTimeout(10 * 60 * 1000 * 30);