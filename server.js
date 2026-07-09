const express = require("express");
const path = require("path");
const { createHandler } = require("graphql-http/lib/use/express");
const { buildSchema } = require("graphql");

const app = express();

const schema = buildSchema(`
    type User {
        id: ID!
        username: String!
        email: String!
    }

    type Query {
        me: User
        user(id: ID!): User
        users: [User]
    }
`);

const users = [
    {
        id: "1",
        username: "alice",
        email: "alice@example.com"
    },
    {
        id: "2",
        username: "bob",
        email: "bob@example.com"
    }
];

const root = {
    me: (_, context) => {

        if (!context.currentUser) {
            throw new Error("Not authenticated");
        }

        return context.currentUser;
    },
    users: () => users,
    user: ({ id }, context) => {

        if (!context.currentUser) {
            throw new Error("Login required");
        }

        return users.find(u => u.id === id);
    }
};

app.use("/graphql", createHandler({
    schema,
    rootValue: root,
    context: (req) => {
        const auth = req.headers.authorization || "";

        let currentUser = null;

        if (auth === "Bearer alice") {
            currentUser = users[0];
        } else if (auth === "Bearer bob") {
            currentUser = users[1];
        }

        return {
            currentUser
        };
    }
}));

app.use(express.static(path.join(__dirname, "public")));

app.listen(4000, () => {
    console.log("Servidor em http://localhost:4000");
});