const express = require('express');
const cors = require('cors');
const { createHandler } = require('graphql-http/lib/use/express');
const { buildSchema } = require('graphql');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Load Data Source
const dataPath = path.join(__dirname, 'data.json');
let dataSource = [];
if (fs.existsSync(dataPath)) {
    dataSource = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
}

// REST API Endpoints

// 500 Internal Server Error
app.get('/api/500', (req, res) => {
    res.status(500).json({ error: "500 Internal Server Error: Something went wrong on the server." });
});

app.get('/api/502', (req, res) => {
    res.status(502).json({ error: "502 Bad Gateway: Invalid response from the upstream server." });
});

app.get('/api/404', (req, res) => {
    res.status(404).json({ error: "404 Not Found: The requested resource could not be found." });
});

app.get('/api/403', (req, res) => {
    res.status(403).json({ error: "403 Forbidden: You don't have permission to access this resource." });
});

app.delete('/api/204', (req, res) => {
    res.status(204).send();
});

// GraphQL Setup
const schema = buildSchema(`
    type Person {
        id: Int
        name: String
        age: Int
        sex: String
    }

    type Query {
        persons: [Person]
        person(id: Int!): Person
    }
`);

const root = {
    persons: () => {
        return dataSource;
    },
    person: ({ id }) => {
        return dataSource.find(p => p.id === id);
    }
};

app.use('/graphql', createHandler({
    schema: schema,
    rootValue: root,
}));

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`REST APIs:`);
    console.log(`  GET /api/500`);
    console.log(`  GET /api/502`);
    console.log(`  GET /api/404`);
    console.log(`  GET /api/403`);
    console.log(`  DELETE /api/204`);
    console.log(`GraphQL endpoint:`);
    console.log(`  POST /graphql (or access via browser for GraphiQL)`);
});
