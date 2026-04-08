require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const { Pool } = require("pg");

const app = express();
app.use(express.json());
app.use(cors());

const port = process.env.PORT || 5000;

// DATABASE CONNECTION 
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // required for cloud DB
  },
});

pool.connect()
  .then(() => console.log("Connected to PostgreSQL"))
  .catch(err => console.error("DB Connection Error:", err));

// ---------------- AUTH ----------------

// LOGIN
app.post("/auth", async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await pool.query(
      "SELECT * FROM auth WHERE username = $1 AND password = $2",
      [username, password]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

app.get("/authAll", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM auth");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching users");
  }
});



// CREATE ACCOUNT
app.post("/addaccount", async (req, res) => {
  try {
    const { username, password, role } = req.body;

    await pool.query(
      "INSERT INTO auth (username, password, role) VALUES ($1, $2, $3)",
      [username, password, role]
    );

    res.send("Account created successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating account");
  }
});

app.post("/changepsw", async (req, res) => {
  try {
    const { username, password } = req.body;

    await pool.query(
      "UPDATE auth SET password = $1 WHERE username = $2",
      [password, username]
    );

    res.send("Password updated successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating password");
  }
});

// ---------------- PROFILE ----------------

app.get("/profile/:username", async (req, res) => {
  try {
    const { username } = req.params;

    const result = await pool.query(
      "SELECT * FROM profile WHERE username = $1",
      [username]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching profile");
  }
});

app.post("/addprofile", async (req, res) => {
  try {
    const { username, name, description, website, location, image, role } = req.body;

    await pool.query(
      "INSERT INTO profile (username, name, description, website, location, image, role) VALUES ($1,$2,$3,$4,$5,$6,$7)",
      [username, name, description, website, location, image, role]
    );

    res.send("Profile created");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating profile");
  }
});

app.get("/profileAll", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM profile");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching profiles");
  }
});

// ---------------- FILE UPLOAD ----------------

const storageProduct = multer.diskStorage({
  destination: path.join(__dirname, "public/uploads/product"),
  filename: (req, file, cb) => cb(null, file.originalname),
});

const storageProfile = multer.diskStorage({
  destination: path.join(__dirname, "public/uploads/profile"),
  filename: (req, file, cb) => cb(null, file.originalname),
});

//--------uploads---------------------

app.post('/upload/profile', (req, res)=>{

    let upload = multer({ storage: storageProfile}).single('image');

    upload(req, res, (err)=>{
        if(!req.file){
            return res.send('Please select an image to upload')
        }else if (err instanceof multer.MulterError){
            return res.send(err);
        } else if (err) {
            return res.send(err);
        }
    })
})

app.post('/upload/product', (req, res)=>{

    let upload = multer({ storage: storageProduct}).single('image');

    upload(req, res, (err)=>{
        if(!req.file){
            return res.send('Please select an image to upload')
        }else if (err instanceof multer.MulterError){
            return res.send(err);
        } else if (err) {
            return res.send(err);
        }
    })
})

app.get("/file/profile/:fileName", (req, res) => {
  const filePath = path.join(__dirname, "public/uploads/profile", req.params.fileName);
  res.sendFile(filePath);
});

app.get("/file/product/:fileName", (req, res) => {
  const filePath = path.join(__dirname, "public/uploads/product", req.params.fileName);
  res.sendFile(filePath);
});

// ---------------- PRODUCT ----------------

app.get("/product/serialNumber", async (req, res) => {
  try {
    const result = await pool.query("SELECT serialNumber FROM product");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching serial numbers");
  }
});

app.post("/addproduct", async (req, res) => {
  try {
    const { serialNumber, name, brand } = req.body;

    await pool.query(
      "INSERT INTO product (serialNumber, name, brand) VALUES ($1,$2,$3)",
      [serialNumber, name, brand]
    );

    res.send("Product added successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error adding product");
  }
});


// ---------------- SERVER ----------------

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});