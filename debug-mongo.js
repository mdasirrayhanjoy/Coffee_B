require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');

const user = process.env.DB_USER;
const pass = process.env.DB_PASS;

console.log("---------------------------------------------------");
console.log("Debug Mongo Connection");
console.log("---------------------------------------------------");
console.log(`DB_USER is set: ${user ? 'YES (' + user.length + ' chars)' : 'NO'}`);
console.log(`DB_PASS is set: ${pass ? 'YES (' + pass.length + ' chars)' : 'NO'}`);

if (!user || !pass) {
    console.error("ERROR: DB_USER or DB_PASS is missing in .env file.");
    process.exit(1);
}

// Construct URI (simulating index.js)
const uri = `mongodb+srv://${user}:${pass}@cluster0.9c3fo4b.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Mask password for safe logging
const maskedUri = uri.replace(pass, '****');
console.log(`Connection URI: ${maskedUri}`);

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        console.log("Attempting to connect...");
        await client.connect();
        await client.db("admin").command({ ping: 1 });
        console.log("SUCCESS: Connected to MongoDB!");
    } catch (error) {
        console.error("FAILURE: Connection failed.");
        console.error("Error Name:", error.name);
        console.error("Error Message:", error.message);
        if (error.codeName) console.error("Error CodeName:", error.codeName);

        if (error.message.includes('Authentication failed')) {
            console.log("\nTIP: If your password properly set, it might contain special characters (like @, :, %, etc).");
            console.log("Try URL encoding the password in your .env file or the connection string.");
        }
    } finally {
        await client.close();
    }
}

run();
