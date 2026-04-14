const express = require('express');
const exphbs = require('express-handlebars');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const session = require('express-session');
const mongoose = require('mongoose');

const app = express();
const PORT = 5000;

// ================= MIDDLEWARE =================
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
    secret: "mySecretKey",
    resave: false,
    saveUninitialized: true
}));

// ================= HANDLEBARS =================
app.engine('handlebars', exphbs.engine({ defaultLayout: 'main' }));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// ================= JSON FILE =================
const DATA_FILE = path.join(__dirname, 'data.json');

// ================= MONGODB =================
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.log("❌ Mongo Error:", err));

// ================= ACTIVITY SCHEMA =================
const activitySchema = new mongoose.Schema({
    type: String,
    user: String,
    page: String,
    time: { type: Date, default: Date.now }
});

const Activity = mongoose.model("Activity", activitySchema);

// ================= ROUTES =================

// 🏠 HOME
app.get('/', async (req, res) => {

    await Activity.create({
        type: "page-open",
        user: req.session?.user?.email || "guest",
        page: "home"
    });

    res.render('form', { user: req.session.user });
});


// 📝 REGISTER
app.post('/submit', async (req, res) => {
    const { name, email, message } = req.body;

    let data = [];
    if (fs.existsSync(DATA_FILE)) {
        data = JSON.parse(fs.readFileSync(DATA_FILE));
    }

    data.push({ name, email, message });

    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

    req.session.user = { name, email };

    await Activity.create({
        type: "register",
        user: email,
        page: "submit"
    });

    res.redirect('/display');
});


// 🔐 LOGIN
app.post('/login', async (req, res) => {
    const { email } = req.body;

    let data = [];
    if (fs.existsSync(DATA_FILE)) {
        data = JSON.parse(fs.readFileSync(DATA_FILE));
    }

    let user = data.find(u => u.email === email);

    if (user) {
        req.session.user = user;

        await Activity.create({
            type: "login",
            user: email,
            page: "login"
        });

        res.redirect('/display');
    } else {
        res.send("<h2>❌ User not found</h2><a href='/'>Try again</a>");
    }
});


// 📄 DISPLAY
app.get('/display', async (req, res) => {

    let data = [];
    if (fs.existsSync(DATA_FILE)) {
        data = JSON.parse(fs.readFileSync(DATA_FILE));
    }

    await Activity.create({
        type: "page-open",
        user: req.session?.user?.email || "guest",
        page: "display"
    });

    res.render('display', {
        users: data,
        user: req.session.user
    });
});


// 🚪 LOGOUT
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});


// 🔔 VIEW ACTIVITY (NOTIFICATIONS) ⭐ FINAL FIX ADDED
app.get('/activity', (req, res) => {
    console.log("ACTIVITY ROUTE HIT HO GAYA");
    res.send("HELLO ACTIVITY WORKING");
});


// ================= SERVER START =================
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});