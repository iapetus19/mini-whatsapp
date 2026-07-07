const express = require('express');
const router = express.Router();
const { createGroup, addMember, getGroupFeed, sendGroupMessage, getGroupMembers, getGroups } = require('../controllers/groupController');

router.get('/',                     getGroups);
router.post('/',                    createGroup);
router.post('/:id/members',         addMember);
router.get('/:id/members',          getGroupMembers);
router.post('/:id/messages',        sendGroupMessage);
router.get('/:id/feed',             getGroupFeed);

module.exports = router;