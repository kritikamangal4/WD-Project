const express = require("express");
const mongoose = require("mongoose");

const app = express();

// ✅ Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ✅ Static files
app.use(express.static(__dirname));

// ================= MONGODB CONNECTION =================
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
.then(() => {
    console.log("✅ MongoDB Connected (Local)");

    app.listen(5000, () => {
        console.log("🚀 Server running on http://127.0.0.1:5000");
    });
})
.catch(err => console.log("❌ DB Error:", err.message));


// ================= SCHEMAS =================

// Student Schema
const studentSchema = new mongoose.Schema({
    name: String,
    email: String,
    course: String
});

const Student = mongoose.model("Student", studentSchema);


// 🔔 Activity Schema (NOTIFICATIONS)
const activitySchema = new mongoose.Schema({
    type: String,
    user: String,
    page: String,
    time: { type: Date, default: Date.now }
});

const Activity = mongoose.model("Activity", activitySchema);


// ================= ROUTES =================

// 🏠 Home Page
app.get("/", async (req, res) => {

    await Activity.create({
        type: "page-open",
        user: "guest",
        page: "home"
    });

    res.sendFile(__dirname + "/Home.html");
});


// 📝 Registration Page
app.get("/register", (req, res) => {
    res.sendFile(__dirname + "/registration.html");
});


// 🔐 Login Page
app.get("/login", (req, res) => {
    res.sendFile(__dirname + "/Login.html");
});


// ================= AUTH =================

// ✅ REGISTER USER
app.post("/registerUser", async (req, res) => {
    try {
        let user = new Student(req.body);
        await user.save();

        await Activity.create({
            type: "register",
            user: req.body.email,
            page: "register"
        });

        res.send(`
            <h2>✅ Registered Successfully</h2>
            <a href="/">Go Home</a>
        `);
    } catch (err) {
        res.send("❌ Registration Error");
    }
});


// ✅ LOGIN USER
app.post("/loginUser", async (req, res) => {
    let { email } = req.body;

    let user = await Student.findOne({ email });

    if (user) {

        await Activity.create({
            type: "login",
            user: email,
            page: "login"
        });

        res.send(`
            <h2>✅ Login Successful</h2>
            <a href="/">Go Home</a>
        `);
    } else {
        res.send(`
            <h2>❌ User Not Found</h2>
            <a href="/login">Try Again</a>
        `);
    }
});


// 📄 VIEW STUDENTS
app.get("/students", async (req, res) => {

    let data = await Student.find();

    await Activity.create({
        type: "page-open",
        user: "guest",
        page: "students"
    });

    let output = "<h2>Student List</h2>";

    data.forEach(s => {
        output += `
        <p>
        ${s.name} | ${s.email} | ${s.course}
        </p>
        `;
    });

    output += `<br><a href="/">⬅ Back</a>`;

    res.send(output);
});


// 🔎 SEARCH STUDENTS
app.get("/search", async (req, res) => {
    try {
        let query = req.query.query;

        console.log("🔍 Search query:", query);

        let result = await Student.find({
            name: { $regex: query, $options: "i" }
        });

        await Activity.create({
            type: "search",
            user: query,
            page: "search"
        });

        let output = "<h2>Search Results</h2>";

        if (result.length === 0) {
            output += "<p>❌ No students found</p>";
        } else {
            result.forEach(s => {
                output += `
                <p>
                ${s.name} | ${s.email} | ${s.course}
                </p>
                `;
            });
        }

        output += `<br><a href="/">⬅ Back</a>`;

        res.send(output);

    } catch (err) {
        console.log(err);
        res.send("❌ Search Error");
    }
});


// 🔔 VIEW ACTIVITY (NOTIFICATIONS)
app.get("/activity", (req, res) => {
    console.log("🔥 /activity HIT HO GAYA");
    res.send("ACTIVITY ROUTE OK ✔");
});