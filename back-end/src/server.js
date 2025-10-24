import express from 'express';  
import { MongoClient, ReturnDocument, ServerApiVersion } from 'mongodb';
import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const credentials = JSON.parse(
    fs.readFileSync('./credentials.json')
)

//var admin = require("firebase-admin");

//var serviceAccount = require("path/to/serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(credentials)
});


const articleInfo = [
    {name: 'the-future-of-remote-work', upvotes: 0, comments: []},
    {name: 'digital-declutter', upvotes: 0, comments: []},
    {name: 'tiny-habits-big-changes', upvotes: 0, comments: []}
]
 

const app = express();
app.use(express.json()); // Middleware to parse JSON bodies

// Add CORS middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
}); 

let db;
async function connectToDB(){   
    try {
        const uri = !process.env.MONGODB_USERNAME
            ? 'mongodb://127.0.0.1:27017'
            : `mongodb+srv://${process.env.MONGODB_USERNAME}:${process.env.MONGODB_PASSWORD}@cluster0.xhoyny8.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

        const client = new MongoClient(uri, {
            serverApi: {
                version: ServerApiVersion.v1,
                strict: true,
                deprecationErrors: true,
            }
        });
        await client.connect();
        db = client.db('full-stack-react-db');
        console.log('Connected to MongoDB');
    } catch (error) {
        console.log('MongoDB connection failed, using in-memory data:', error.message);
        db = null;
    }
}

app.use(express.static(path.join(__dirname, '../dist'))); 

app.get(/^(?!\/api).+/, (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
})

app.get('/api/articles/:name', async(req, res) =>{
    const {name} = req.params;

    if (db) {
        try {
            const article = await db.collection('articles').findOne({ name });
            if (article) {
                res.json(article);
                return;
            }
        } catch (error) {
            console.log('Database error:', error);
        }
    }
    
    // Fallback to in-memory data
    const article = articleInfo.find(a => a.name === name);
    if (article) {
        res.json(article);
    } else {
        res.status(404).json({ error: 'Article not found' });
    }
})

// Get endpoint
//app.get('/hello', function(req, res){
//   res.send('Hello from a GET request endpoint!');
//})

//app.get('/hello/:name', function (req, res){
//    res.send('Hello, ' + req.params.name);
//})

// Post endpoint
//app.post('/hello', function(req, res){
//    res.send('Hello, ' + req.body.name + ' from a POST request endpoint!');
//})

app.use(async function (req, res, next) {
    const { authtoken } = req.headers;

    if (authtoken) {
        const user = await admin.auth().verifyIdToken(authtoken)
        req.user = user
        next()
    } else {
        res.sendStatus(400)
    }

})

app.post('/api/articles/:name/upvote', async (req, res) =>{
    const {name} = req.params;
    const {uid} = req.user

    const article = await db.collection('articles').findOne({name})

    const upvoteIds = article.upvoteIds || []
    const canUpvote = uid && !upvoteIds.includes(uid)

    if (canUpvote){
        const updatedArticle = await db.collection('articles').findOneAndUpdate({name}, {
            $inc: {upvotes: 1},
            $push: {upvoteIds: uid},
        }, {
            returnDocument: 'after'
        });

        res.json(updatedArticle);

    } else {
        res.sendStatus(403)
    }

})


//     // Fallback to in-memory data
//     const article = articleInfo.find(a => a.name === name);
//     if (article) {
//         article.upvotes += 1;
//         res.json(article);
//     } else {
//         res.status(404).json({ error: 'Article not found' });
//     }
// })

app.post('/api/articles/:name/comments', async (req, res) =>{
    const {name} = req.params;
    const {postedBy, text} = req.body;
    const newComment = {postedBy, text};
    
    console.log('Received comment request for:', name);
    console.log('Comment data:', newComment);

    const updatedArticle = await db.collection('articles').findOneAndUpdate({name}, {
        $push: {comments: newComment}
    }, {
        returnDocument: 'after',
     });
     res.json(updatedArticle)
})
    
const PORT = process.env.PORT || 8000;

async function start(){
    await connectToDB();
    // Port listener
    app.listen(PORT, function(){
        console.log('Server is running and listening on port ' + PORT + ' !');
});
  
}

start();
