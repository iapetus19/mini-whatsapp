const db = require('../config/db');

const createGroup = async (req, res) => {
    const { group_name, created_by } = req.body;
    try {
        const [result] = await db.execute(
            'INSERT INTO chat_groups (group_name, created_by) VALUES (?, ?)',
            [group_name, created_by]
        );
        res.status(201).json({ message: 'Group created.', group_id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const addMember = async (req, res) => {
    const { user_id, role } = req.body;
    try {
        await db.execute(
            'INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)',
            [req.params.id, user_id, role || 'member']
        );
        res.status(201).json({ message: 'Member added.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getGroupFeed = async (req, res) => {
    try {
        const [rows] = await db.execute('CALL GetGroupFeed(?)', [req.params.id]);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const sendGroupMessage = async (req, res) => {
    const { sender_id, message_text } = req.body;
    try {
        await db.execute(
            'INSERT INTO group_messages (group_id, sender_id, message_text) VALUES (?, ?, ?)',
            [req.params.id, sender_id, message_text]
        );
        res.status(201).json({ message: 'Group message sent.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getGroupMembers = async (req, res) => {
    try {
        const [rows] = await db.execute(
            'SELECT * FROM group_member_details WHERE group_name = (SELECT group_name FROM chat_groups WHERE group_id = ?)',
            [req.params.id]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getGroups = async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM chat_groups');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { createGroup, addMember, getGroupFeed, sendGroupMessage, getGroupMembers, getGroups };