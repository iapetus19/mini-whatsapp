const mysql = require('mysql2/promise');
const { faker } = require('@faker-js/faker');
require('dotenv').config();

async function seed() {
    const db = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    console.log('Connected. Seeding...');

    // Users
    const userIds = [];
    for (let i = 0; i < 10; i++) {
        const id = faker.string.uuid().slice(0, 8);
        userIds.push(id);
        await db.execute(
            'INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?)',
            [id, faker.internet.username(), faker.internet.email(), faker.internet.password()]
        );
    }
    console.log('Users seeded.');

    // Groups
    const groupIds = [];
    for (let i = 0; i < 3; i++) {
        const [result] = await db.execute(
            'INSERT INTO chat_groups (group_name, created_by) VALUES (?, ?)',
            [faker.word.words(2), userIds[i]]
        );
        groupIds.push(result.insertId);

        // creator as admin
        await db.execute(
            'INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)',
            [result.insertId, userIds[i], 'admin']
        );

        // add 3 more members
        for (let j = 1; j <= 3; j++) {
            await db.execute(
                'INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)',
                [result.insertId, userIds[i + j], 'member']
            );
        }
    }
    console.log('Groups and members seeded.');

    // Personal messages
    for (let i = 0; i < 15; i++) {
        const sender   = userIds[Math.floor(Math.random() * userIds.length)];
        let receiver   = userIds[Math.floor(Math.random() * userIds.length)];
        while (receiver === sender) {
            receiver = userIds[Math.floor(Math.random() * userIds.length)];
        }
        await db.execute(
            'CALL SendMessage(?, ?, ?)',
            [sender, receiver, faker.lorem.sentence()]
        );
    }
    console.log('Messages seeded.');

    // Group messages
    for (const gid of groupIds) {
        for (let i = 0; i < 5; i++) {
            const sender = userIds[Math.floor(Math.random() * userIds.length)];
            await db.execute(
                'INSERT INTO group_messages (group_id, sender_id, message_text) VALUES (?, ?, ?)',
                [gid, sender, faker.lorem.sentence()]
            );
        }
    }
    console.log('Group messages seeded.');

    await db.end();
    console.log('Done!');
}

seed().catch(console.error);