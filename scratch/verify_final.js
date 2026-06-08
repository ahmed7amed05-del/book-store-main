const fs = require('fs');
const html = fs.readFileSync('../html/project_documentation.html', 'utf8');

// 1. Check cover page
console.log("=== COVER PAGE CHECK ===");
console.log("HTI:", html.includes('Higher Technological Institute (HTI)') ? '✅' : '❌');
console.log("Dr. Hatem:", html.includes('Dr. Hatem Khaled Elkhashab') ? '✅' : '❌');
console.log("Eng. Hadeer:", html.includes('Eng. Hadeer AbdElhameid Mohamed') ? '✅' : '❌');
console.log("May 2026:", html.includes('May 2026') ? '✅' : '❌');

// 2. Check team table
console.log("\n=== TEAM TABLE CHECK ===");
const students = [
    'Ahmed Hamed Youssef',
    'Ahmed Mohamed Saad Abdel Hafez',
    'Osama Abdullah Ahmed Abdullah',
    'Taha Mohamed Eid Mohamed',
    'Ahmed Walid Mohamed Mohamed Khedr',
    'Ahmed Ashraf Sayed Abdel Fattah',
    'Mohamed Ahmed Abdel Hady Ibrahim Kerd',
    'Rajab Fathy Hussein',
    'Ziad Mohamed Hanafy',
    'Bashar Mohamed El-Sayed Hamdy',
    'Samaa Abdullah Adly Mahmoud'
];
students.forEach((name, i) => {
    console.log(`Student ${i+1} (${name}):`, html.includes(name) ? '✅' : '❌');
});
console.log("Placeholder [Student Name 1]:", html.includes('[Student Name 1]') ? '❌ STILL EXISTS' : '✅ Removed');

// 3. Check screenshots section
console.log("\n=== SCREENSHOTS SECTION CHECK ===");
const images = [
    'navbar.png', 'navbar_r.png',
    'hero.png', 'hero_r.png',
    'about.png', 'about_r.png',
    'login.png', 'login_r.png',
    'sign_up.png', 'sign_up_r.png',
    'dashboard.png', 'dashboard_r.png',
    'footer.png', 'footer_r.png',
    'books.png', 'categories.png', 'catigory_r.png',
    'book_detail_1.png', 'book_detail_2.png', 'book_detail_3.png',
    'checkout.png', 'cart_r.png',
    'my_library.png', 'my_orders.png',
    'book_mangement.png', 'books_mangement_r.png', 'edit_book_mangement.png',
    'orders_mangement.png', 'orders_mangement_r.png',
    'users_mangement.png', 'users_mangemaent_r.png',
    'sidebar_dashboard.png', 'styles_dashboard.png',
    'book_1_r.png', 'classic_books_r.png', 'new_books_r.png',
    'baner_book_home_r.png', 'why_choose_us_r.png'
];
let imgFound = 0;
let imgMissing = [];
images.forEach(img => {
    if (html.includes(img)) {
        imgFound++;
    } else {
        imgMissing.push(img);
    }
});
console.log(`Images referenced: ${imgFound}/${images.length} ✅`);
if (imgMissing.length > 0) {
    console.log("Missing images:", imgMissing.join(', '));
}

// 4. Verify images exist on disk
console.log("\n=== DISK IMAGE CHECK ===");
let diskFound = 0;
let diskMissing = [];
images.forEach(img => {
    const filePath = `../photos_codes/${img}`;
    if (fs.existsSync(filePath)) {
        diskFound++;
    } else {
        diskMissing.push(img);
    }
});
console.log(`Images on disk: ${diskFound}/${images.length}`);
if (diskMissing.length > 0) {
    console.log("Missing on disk:", diskMissing.join(', '));
}

// 5. Check appendix
console.log("\n=== APPENDIX CHECK ===");
console.log("System Modules Summary:", html.includes('A.1 System Modules Summary') ? '✅' : '❌');
console.log("Three-Tier Architecture:", html.includes('A.2 Three-Tier Architecture Diagram') ? '✅' : '❌');
console.log("Security Features:", html.includes('A.3 Security Features') ? '✅' : '❌');
console.log("Shopping Workflow:", html.includes('A.4 Shopping & Order Fulfillment Workflow') ? '✅' : '❌');

// 6. Check TOC
console.log("\n=== TABLE OF CONTENTS CHECK ===");
console.log("9.3 Walkthrough:", html.includes('9.3 System Walkthrough') ? '✅' : '❌');
console.log("Appendix entry:", html.includes('Appendix: System Specifications') ? '✅' : '❌');

// 7. Count walkthrough sections
const walkthroughCount = (html.match(/walkthrough-section/g) || []).length;
console.log("\n=== WALKTHROUGH SECTIONS COUNT ===");
console.log(`Total walkthrough sections: ${walkthroughCount / 2}`);  // opening + closing div

// 8. Count figure captions
const figureCount = (html.match(/Figure \d+\.\d+/g) || []).length;
console.log(`Total figure captions: ${figureCount}`);
