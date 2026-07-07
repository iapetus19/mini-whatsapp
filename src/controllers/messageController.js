const db = require('../config/db');

const sendMessage = async (req, res) => {
    const { sender_id, receiver_id, message_text } = req.body;
    try {
        await db.execute('CALL SendMessage(?, ?, ?)', [sender_id, receiver_id, message_text]);
        res.status(201).json({ message: 'Message sent.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getConversation = async (req, res) => {
    const { user1, user2 } = req.params;
    try {
        const [rows] = await db.execute('CALL GetConversation(?, ?)', [user1, user2]);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateMessageStatus = async (req, res) => {
    const { status } = req.body;
    try {
        await db.execute(
            'UPDATE messages SET status = ? WHERE message_id = ?',
            [status, req.params.id]
        );
        res.json({ message: 'Status updated.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const deleteMessage = async (req, res) => {
    try {
        await db.execute('DELETE FROM messages WHERE message_id = ?', [req.params.id]);
        res.json({ message: 'Message deleted and archived.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getChatHistory = async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM chat_history');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { sendMessage, getConversation, updateMessageStatus, deleteMessage, getChatHistory };