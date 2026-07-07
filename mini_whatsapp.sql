DROP DATABASE IF EXISTS mini_whatsapp;
CREATE DATABASE mini_whatsapp;
USE mini_whatsapp;


CREATE TABLE users (
    id         VARCHAR(50)  PRIMARY KEY,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    email      VARCHAR(50)  NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE chat_groups (
    group_id   INT AUTO_INCREMENT PRIMARY KEY,
    group_name VARCHAR(50) NOT NULL,
    created_by VARCHAR(50) NOT NULL,
    created_at TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE group_members (
    group_id  INT         NOT NULL,
    user_id   VARCHAR(50) NOT NULL,
    role      VARCHAR(20) DEFAULT 'member',
    joined_at TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (group_id, user_id),
    FOREIGN KEY (group_id) REFERENCES chat_groups(group_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)  REFERENCES users(id)             ON DELETE CASCADE,
    CHECK (role IN ('admin', 'member'))
);

CREATE TABLE messages (
    message_id   INT AUTO_INCREMENT PRIMARY KEY,
    sender_id    VARCHAR(50)  NOT NULL,
    receiver_id  VARCHAR(50)  NOT NULL,
    message_text VARCHAR(255) NOT NULL,
    sent_time    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    status       VARCHAR(20)  DEFAULT 'sent',
    FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (sender_id <> receiver_id),
    CHECK (status IN ('sent', 'delivered', 'read'))
);

CREATE TABLE group_messages (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    group_id     INT          NOT NULL,
    sender_id    VARCHAR(50)  NOT NULL,
    message_text VARCHAR(255) NOT NULL,
    sent_time    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    status       VARCHAR(20)  DEFAULT 'sent',
    FOREIGN KEY (group_id)  REFERENCES chat_groups(group_id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id)             ON DELETE CASCADE,
    CHECK (status IN ('sent', 'delivered', 'read'))
);

CREATE TABLE message_archive (
    archive_id   INT AUTO_INCREMENT PRIMARY KEY,
    message_id   INT,
    sender_id    VARCHAR(50),
    receiver_id  VARCHAR(50),
    message_text VARCHAR(255),
    sent_time    TIMESTAMP,
    deleted_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE INDEX idx_messages_sender   ON messages (sender_id);
CREATE INDEX idx_messages_receiver ON messages (receiver_id);
CREATE INDEX idx_grp_messages      ON group_messages (group_id, sender_id);


DELIMITER $$

CREATE TRIGGER trg_prevent_empty_message
BEFORE INSERT ON messages FOR EACH ROW
BEGIN
    IF TRIM(NEW.message_text) = '' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Message text cannot be empty.';
    END IF;
END$$

CREATE TRIGGER trg_archive_deleted_message
AFTER DELETE ON messages FOR EACH ROW
BEGIN
    INSERT INTO message_archive (message_id, sender_id, receiver_id, message_text, sent_time)
    VALUES (OLD.message_id, OLD.sender_id, OLD.receiver_id, OLD.message_text, OLD.sent_time);
END$$

CREATE TRIGGER trg_max_groups_per_user
BEFORE INSERT ON group_members FOR EACH ROW
BEGIN
    DECLARE cnt INT;
    SELECT COUNT(*) INTO cnt FROM group_members WHERE user_id = NEW.user_id;
    IF cnt >= 5 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'User cannot be a member of more than 5 groups.';
    END IF;
END$$

CREATE PROCEDURE SendMessage(
    IN sid VARCHAR(50), IN rid VARCHAR(50), IN msg VARCHAR(255)
)
BEGIN
    IF sid = rid THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cannot send message to yourself.';
    END IF;
    INSERT INTO messages (sender_id, receiver_id, message_text) VALUES (sid, rid, msg);
END$$

CREATE PROCEDURE GetConversation(IN user1 VARCHAR(50), IN user2 VARCHAR(50))
BEGIN
    SELECT s.username AS sender, r.username AS receiver,
           m.message_text, m.sent_time, m.status
    FROM messages m
    JOIN users s ON m.sender_id   = s.id
    JOIN users r ON m.receiver_id = r.id
    WHERE (m.sender_id = user1 AND m.receiver_id = user2)
       OR (m.sender_id = user2 AND m.receiver_id = user1)
    ORDER BY m.sent_time;
END$$

CREATE PROCEDURE GetGroupFeed(IN gid INT)
BEGIN
    SELECT u.username AS sender, gm.message_text, gm.sent_time, gm.status
    FROM group_messages gm
    JOIN users u ON gm.sender_id = u.id
    WHERE gm.group_id = gid
    ORDER BY gm.sent_time;
END$$

CREATE PROCEDURE UserActivityReport(IN uid VARCHAR(50))
BEGIN
    DECLARE cnt INT;
    SELECT COUNT(*) INTO cnt FROM messages WHERE sender_id = uid;
    IF cnt = 0 THEN
        SELECT 'Inactive' AS activity_level;
    ELSEIF cnt <= 3 THEN
        SELECT 'Low' AS activity_level;
    ELSE
        SELECT 'Active' AS activity_level;
    END IF;
END$$

DELIMITER ;


CREATE VIEW chat_history AS
SELECT s.username AS sender, r.username AS receiver,
       m.message_text, m.sent_time, m.status
FROM messages m
JOIN users s ON m.sender_id   = s.id
JOIN users r ON m.receiver_id = r.id;

CREATE VIEW group_chat_summary AS
SELECT cg.group_name, u.username AS sender,
       gm.message_text, gm.sent_time, gm.status
FROM group_messages gm
JOIN users u        ON gm.sender_id = u.id
JOIN chat_groups cg ON gm.group_id  = cg.group_id;

CREATE VIEW group_member_details AS
SELECT cg.group_name, u.username, gm.role, gm.joined_at
FROM group_members gm
JOIN users u        ON gm.user_id  = u.id
JOIN chat_groups cg ON gm.group_id = cg.group_id;


