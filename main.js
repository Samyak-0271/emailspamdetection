const express = require('express');
const bodyParser = require('body-parser');
const { findUser, registerUser } = require('./register');

const app = express();
const PORT = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// HOME PAGE - Login Form
app.get('/home', (req, res) => {
  res.send(`
    <h2>Login</h2>
    <form action="/login" method="POST">
      <input type="text" name="name" placeholder="Enter name" required /><br><br>
      <input type="password" name="password" placeholder="Enter password" required /><br><br>
      <button type="submit">Login</button>
    </form>
    <p>Don't have an account? <a href="/register">Register</a></p>
  `);
});

// LOGIN Handler
app.post('/login', (req, res) => {
  const { name, password } = req.body;
  const user = findUser(name);

  if (!user) {
    return res.send('<h3>User not found. <a href="/home">Try again</a></h3>');
  }

  if (user.password !== password) {
    return res.send('<h3>Wrong password. <a href="/home">Try again</a></h3>');
  }

  // Login success
  res.redirect(`/welcome?name=${encodeURIComponent(name)}`);
});

// REGISTER PAGE
app.get('/register', (req, res) => {
  res.send(`
    <h2>Register</h2>
    <form action="/register" method="POST">
      <input type="text" name="name" placeholder="Choose a name" required /><br><br>
      <input type="password" name="password" placeholder="Choose a password" required /><br><br>
      <button type="submit">Register</button>
    </form>
    <p>Already have an account? <a href="/home">Login</a></p>
  `);
});

// REGISTER Handler
app.post('/register', (req, res) => {
  const { name, password } = req.body;

  const success = registerUser(name, password);

  if (success) {
    res.send(`<h3>Registration successful. <a href="/home">Login here</a></h3>`);
  } else {
    res.send(`<h3>User already exists. <a href="/register">Try another name</a></h3>`);
  }
});

// WELCOME PAGE
app.get('/welcome', (req, res) => {
  const { name } = req.query;
  res.send(`<h2>Welcome, ${name}!</h2><p><a href="/home">Logout</a></p>`);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/home`);
});
