const express = require('express')
const mongoose = require('mongoose')
const app = express()

const main = require("./src/config/db")

require('dotenv').config()

const bodyParser = require('body-parser')
const cors = require('cors')
const userRouter = require('./src/routes/userAuthRoutes')
const productRouter = require('./src/routes/ProductRoutes')
const postRouter = require('./src/routes/postRoutes')

app.use(express.json());
app.use(express.urlencoded({ extended: true}))

app.use(bodyParser.json())

// CORS configuration
app.use(cors({
  origin: 'http://localhost:3000', // Frontend URL
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

// Initialize database connection
main();

// Routes
app.use('/auth', userRouter);
app.use('/products',productRouter )
app.use('/posts', postRouter)

const port = process.env.PORT || 5000

app.get('/ping', (req,res)=>{
    res.send('pong')
})

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});











app.listen(port, ()=>{
    console.log(`server is running on  http://localhost:${port}`)
})