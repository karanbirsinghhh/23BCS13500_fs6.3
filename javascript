// app.js
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const Account = require('./models/Account');

const app = express();
app.use(bodyParser.json());

// Connect MongoDB (update URI as needed)
mongoose.connect('mongodb://localhost:27017/bank', {
  useNewUrlParser: true, useUnifiedTopology: true
});

app.post('/transfer', async (req, res) => {
  const { from, to, amount } = req.body;
  if (!from || !to || !amount || amount <= 0) {
    return res.status(400).json({ message: 'Invalid input.' });
  }

  try {
    // Find both accounts
    const sender = await Account.findOne({ username: from });
    const receiver = await Account.findOne({ username: to });

    if (!sender || !receiver) {
      return res.status(404).json({ message: 'Sender or receiver account does not exist.' });
    }
    if (sender.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance.' });
    }

    // Sequential updates: deduct from sender, credit receiver
    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save();
    await receiver.save();

    res.json({ message: 'Transfer successful.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Sample endpoint to create users (for testing)
app.post('/create', async (req, res) => {
  const { username, balance } = req.body;
  try {
    const account = new Account({ username, balance });
    await account.save();
    res.json({ message: 'Account created.', account });
  } catch (err) {
    res.status(400).json({ message: 'Could not create account.', error: err.message });
  }
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
