const express = require('express');
require('dotenv').config();

const userRoutes    = require('./routes/users');
const messageRoutes = require('./routes/messages');
const groupRoutes   = require('./routes/groups');

const app = express();
app.use(express.json());

app.use('/users',    userRoutes);
app.use('/messages', messageRoutes);
app.use('/groups',   groupRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));