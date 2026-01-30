-- Insert sample data (tables will be created by Sequelize)
-- Insert admin user
INSERT INTO "Users" (name, email, password, address, role, "createdAt", "updatedAt") VALUES
('System Administrator User', 'admin@example.com', '$2a$10$example.hashed.password', '123 Admin Street, Admin City, AC 12345', 'admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert store owner
INSERT INTO "Users" (name, email, password, address, role, "createdAt", "updatedAt") VALUES
('John Doe Store Owner Name', 'owner@example.com', '$2a$10$example.hashed.password', '456 Owner Avenue, Owner Town, OT 67890', 'store_owner', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert normal user
INSERT INTO "Users" (name, email, password, address, role, "createdAt", "updatedAt") VALUES
('Jane Smith Normal User Name', 'user@example.com', '$2a$10$example.hashed.password', '789 User Boulevard, User City, UC 54321', 'user', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert stores
INSERT INTO "Stores" (name, email, address, "ownerId", "createdAt", "updatedAt") VALUES
('Tech Store', 'techstore@example.com', '101 Tech Street, Tech City, TC 11111', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Book Store', 'bookstore@example.com', '202 Book Avenue, Book Town, BT 22222', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert ratings
INSERT INTO "Ratings" (rating, "userId", "storeId", "createdAt", "updatedAt") VALUES
(5, 3, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 3, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
