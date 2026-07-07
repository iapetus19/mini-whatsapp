const express = require('express');
const router = express.Router();
const { sendMessage, getConversation, updateMessageStatus, deleteMessage, getChatHistory } = require('../controllers/messageController');

router.post('/',                        sendMessage);
router.get('/history',                  getChatHistory);
router.get('/:user1/:user2',            getConversation);
router.patch('/:id/status',             updateMessageStatus);
router.delete('/:id',                   deleteMessage);

module.exports = router;