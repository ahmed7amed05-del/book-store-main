-- Optimized Database Schema for Bookstore Project

CREATE DATABASE IF NOT EXISTS bookstore_db;
USE bookstore_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    icon VARCHAR(50) DEFAULT 'fas fa-book'
);

-- 3. Books Table (Highly Detailed)
CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    publisher VARCHAR(255),
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    old_price DECIMAL(10, 2),
    discount VARCHAR(10),
    image VARCHAR(255) DEFAULT 'default_book.jpg',
    category_id INT,
    pages INT DEFAULT 0,
    language VARCHAR(50) DEFAULT 'العربية',
    publish_year INT,
    isbn VARCHAR(50),
    rating DECIMAL(2, 1) DEFAULT 0.0,
    reviews_count INT DEFAULT 0,
    sales_count INT DEFAULT 0,
    stock INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'cancelled') DEFAULT 'pending',
    payment_method VARCHAR(50) DEFAULT 'Cash on Delivery',
    shipping_address TEXT,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    book_id INT,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- 6. Book Ratings Table
CREATE TABLE IF NOT EXISTS book_ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    user_id INT NOT NULL,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_book (user_id, book_id),
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 7. Insert Initial Admin
-- Password is: admin
INSERT INTO users (fullname, email, password, role) 
VALUES ('المدير العام', 'admin@admin.com', '$2y$10$m67h.YhTclL5oZpIayfCDe8SsuvH6N6/hshhX98Xy.pE0Gv9I3pS.', 'admin')
ON DUPLICATE KEY UPDATE email=email;

-- 8. Insert Dummy Categories
INSERT IGNORE INTO categories (name, icon) VALUES 
('روايات', 'fas fa-book-open'),
('كتب دينية', 'fas fa-kaaba'),
('تنمية بشرية', 'fas fa-brain'),
('تاريخ', 'fas fa-landmark'),
('علوم', 'fas fa-microscope'),
('أدب وشعر', 'fas fa-pen-nib'),
('أكاديمي', 'fas fa-graduation-cap'),
('علم نفس', 'fas fa-user-md'),
('أدب طفل', 'fas fa-child');

-- 9. Seed some books (Initial set)
INSERT IGNORE INTO books (title, author, publisher, price, old_price, discount, category_id, image, pages, language, publish_year, isbn, rating, reviews_count)
VALUES 
('ليطمئن قلبي', 'أدهم الشرقاوي', 'دار كلمات', 120.00, 160.00, '25%', 1, 'BOKS/صفحه الكتب/6bb4e0de-8a47-446e-9f00-e3356bf85a8c-192X290.png', 340, 'العربية', 2020, '994-2244668800', 4.5, 270),
('في قلبي أنثى عبرية', 'خولة حمدي', 'دار كيان', 65.00, 95.00, '32%', 1, 'BOKS/images (1).jpg', 350, 'العربية', 2012, '994-7788990011', 4.8, 430),
('العادات السبع', 'ستيفن كوفي', 'مكتبة جرير', 85.00, 120.00, '29%', 3, 'BOKS/_640x_bac78f3d53907a5d308433bf2b5bcf3ea397a4a057ff1d5554b45f1c76d01438.jpg', 380, 'العربية', 2004, '994-8877665544', 4.9, 1200);
