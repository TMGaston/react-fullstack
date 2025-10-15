import express from 'express';  
import { MongoClient, ReturnDocument, ServerApiVersion } from 'mongodb';
import admin from 'firebase-admin';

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
        const uri = 'mongodb://127.0.0.1:27017';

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

app.post('/api/articles/:name/upvote', async (req, res) =>{
    const {name} = req.params;

    if (db) {
        try {
            const updatedArticle = await db.collection('articles').findOneAndUpdate({name}, {
                $inc: {upvotes: 1}
            }, {
                returnDocument: 'after'
            });

            if (updatedArticle) {
                res.json(updatedArticle);
                return;
            }
        } catch (error) {
            console.log('Database error:', error);
        }
    }
    
    // Fallback to in-memory data
    const article = articleInfo.find(a => a.name === name);
    if (article) {
        article.upvotes += 1;
        res.json(article);
    } else {
        res.status(404).json({ error: 'Article not found' });
    }
})

app.post('/api/articles/:name/comments', async (req, res) =>{
    const {name} = req.params;
    const {postedBy, text} = req.body;
    const newComment = {postedBy, text};
    
    console.log('Received comment request for:', name);
    console.log('Comment data:', newComment);

    if (db) {
        try {
            const updatedArticle = await db.collection('articles').findOneAndUpdate({name}, {
                $push: {comments: newComment}
            }, {
                returnDocument: 'after'
            });

            if (updatedArticle) {
                res.json(updatedArticle);
                return;
            }
        } catch (error) {
            console.log('Database error:', error);
        }
    }
    
    // Fallback to in-memory data
    const article = articleInfo.find(a => a.name === name);
    if (article) {
        article.comments.push(newComment);
        console.log('Comment added to in-memory data. Total comments:', article.comments.length);
        res.json(article);
    } else {
        console.log('Article not found:', name);
        res.status(404).json({ error: 'Article not found' });
    }
})

async function start(){
    await connectToDB();
    // Port listener
    app.listen(8000, function(){
        console.log('Server is running and listening on port 8000 !');
});
  
}

start();
