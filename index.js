const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.zpjhjub.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

let coffeesCollection;
let usersCollection;

async function run() {
    try {
        await client.connect();
        const db = client.db('coffeeDB');
        coffeesCollection = db.collection('coffees');
        usersCollection = db.collection('users');

        console.log("Connected to MongoDB!");
    } catch (error) {
        console.error("MongoDB Connection Error:", error);
    }
}
run().catch(console.dir);

const userCollection = client.db("coffeeDB").collection("users");

app.post('/users', async (req, res) => {
    try {
        const user = req.body;
        const result = await userCollection.insertOne(user);
        res.status(201).send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
})

app.patch('/users/:id', async (req, body) => {
    try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).send({ error: "Invalid ID format" });

        const filter = { _id: new ObjectId(id) };
        const updateDoc = {
            $set: {
                lastLoggedAt: new Date()
            }
        }
        const result = await usersCollection.updateOne(filter, updateDoc);
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
})

app.get('/users', async (req, res) => {
    try {
        if (!usersCollection) return res.status(500).send({ error: "Database is not initialized" });
        const result = await usersCollection.find().toArray();
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
})

app.delete('/users/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).send({ error: "Invalid ID format" });

        const query = { _id: new ObjectId(id) };
        const result = await usersCollection.deleteOne(query);
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
})

app.patch('/users/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).send({ error: "Invalid ID format" });

        const filter = { _id: new ObjectId(id) };
        const updateDoc = {
            $set: {
                lastLoggedAt: new Date()
            }
        }
        const result = await usersCollection.updateOne(filter, updateDoc);
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
})

// --- Coffee Routes ---
app.get('/coffees', async (req, res) => {
    try {
        if (!coffeesCollection) return res.status(500).send({ error: "Database not initialized" });
        const result = await coffeesCollection.find().toArray();
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});



app.get('/coffees/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).send({ error: "Invalid ID format" });

        const query = { _id: new ObjectId(id) };
        const result = await coffeesCollection.findOne(query);
        if (!result) return res.status(404).send({ error: "Coffee not found" });
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

app.post('/coffees', async (req, res) => {
    try {
        const newCoffee = req.body;
        const result = await coffeesCollection.insertOne(newCoffee);
        res.status(201).send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

app.put('/coffees/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).send({ error: "Invalid ID format" });

        const filter = { _id: new ObjectId(id) };
        const options = { upsert: true };
        const updatedCoffee = req.body;

        // Remove _id from body to prevent MongoDB error
        const { _id, ...cleanCoffee } = updatedCoffee;

        const updatedDoc = {
            $set: cleanCoffee
        }
        const result = await coffeesCollection.updateOne(filter, updatedDoc, options);
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

app.delete('/coffees/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).send({ error: "Invalid ID format" });

        const query = { _id: new ObjectId(id) };
        const result = await coffeesCollection.deleteOne(query);
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// --- User Routes ---
app.get('/users', async (req, res) => {
    try {
        if (!usersCollection) return res.status(500).send({ error: "Database not initialized" });
        const result = await usersCollection.find().toArray();
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

app.post('/users', async (req, res) => {
    try {
        const user = req.body;
        const result = await usersCollection.insertOne(user);
        res.status(201).send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

app.patch('/users', async (req, res) => {
    try {
        const user = req.body;
        if (!user.email) return res.status(400).send({ error: "Email is required" });

        const filter = { email: user.email };
        const updateDoc = {
            $set: {
                lastLoggedAt: user.lastLoggedAt
            }
        }
        const result = await usersCollection.updateOne(filter, updateDoc);
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

app.delete('/users/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).send({ error: "Invalid ID format" });

        const query = { _id: new ObjectId(id) };
        const result = await usersCollection.deleteOne(query);
        res.send(result);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

app.get('/', (req, res) => {
    res.send('Coffee server is running.');
});

app.listen(port, () => {
    console.log(`Coffee server is running on port ${port}`);
});