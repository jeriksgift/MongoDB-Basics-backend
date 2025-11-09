const express = require('express');
const app = express();
const bodyparser = require('body-parser');
const exhbs = require('express-handlebars');
const dbo = require('./db');
const ObjectID = dbo.ObjectID;

app.engine('hbs', exhbs.engine({layoutsDir:'views/', defaultLayout:'main', extname:'hbs'}));
app.set('view engine', 'hbs');
app.set('views', 'views');
app.use(bodyparser.urlencoded({extended:true}));

app.get('/', async (req, res) => {
    let message = '';

    let database = await dbo.getDatabase();
    const collection = database.collection('books');
    const cursor = collection.find({});
    let books = await cursor.toArray();

    switch(req.query.status){
        case '1':
            message = "Book Inserted Successfully";
            break;
        case '2':
            message = "Book Updated Successfully"
            break;
        case '3':
            message = "Book Deleted Successfully"
            break;
        default:
            break;
    }

    const edit_id = req.query.edit_id;

    if(edit_id){
        edit_book = await collection.findOne({_id:new ObjectID(edit_id)});
        res.render('main', {message, books, edit_id, edit_book})
    }
    else{
        res.render('main', {message, books})
    }
})

app.post('/store_book', async(req, res) =>{
    let database = await dbo.getDatabase();
    const collection = database.collection('books');
    let book = {title: req.body.title, author: req.body.author};
    await collection.insertOne(book);
    return res.redirect('/?status=1');
})

app.post('/update_book/:id', async(req, res) =>{
    let database = await dbo.getDatabase();
    const collection = database.collection('books');
    const id = req.params.id;
    let book = {title: req.body.title, author: req.body.author};
    await collection.updateOne({_id:new ObjectID(id)},{$set:book});
    return res.redirect('/?status=2');
})

app.get('/delete_book/:id', async(req, res)=>{
    let database = await dbo.getDatabase();
    const collection = database.collection('books');
    const id = req.params.id;
    await collection.deleteOne({_id: new ObjectID(id)});
    return res.redirect('/?status=3');
})

app.listen(8000, ()=>{
    console.log('Listing in port:8000');
})