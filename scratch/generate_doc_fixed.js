const fs = require('fs');
const path = require('path');

const srcPath = '../html/project_documentation_backup.html';
const destPath = '../html/project_documentation.html';

// 1. Load original HTML from backup
let html = fs.readFileSync(srcPath, 'utf8');

// 2. Replace Cover Page details
const oldCoverTitle = `<div class="cover-title">
          Comprehensive Project Documentation<br />Dar Al-Noor E-Bookstore
        </div>`;
const newCoverTitle = `<div class="cover-title" style="color: #0a192f; font-size: 2.8rem; margin-top: 1rem;">
          Comprehensive Project Documentation<br />Dar Al-Noor E-Bookstore
        </div>`;

html = html.replace(oldCoverTitle, newCoverTitle);

const oldCoverDetails = `<div class="cover-details">
          <p>
            <span class="bold">Project Name:</span> Dar Al-Noor - Online
            Bookstore
          </p>
          <p>
            <span class="bold">Description:</span> An advanced, fully integrated
            e-commerce platform designed for showcasing and selling physical and
            digital books, equipped with a comprehensive Content Management
            System (CMS) and interactive Admin Dashboard.
          </p>
          <p>
            <span class="bold">Core Technologies:</span> HTML5, CSS3, Vanilla
            JavaScript, PHP 8 (PDO), MySQL, Bootstrap 5
          </p>
          <p><span class="bold">Academic Year / Date:</span> May 2026</p>
        </div>`;

const newCoverDetails = `<div class="cover-details" style="border: 2px solid #0a192f; background-color: #f7fafc; padding: 2rem;">
          <p style="margin-bottom: 0.8rem;"><span class="bold" style="color: #0a192f;">Project Name:</span> Dar Al-Noor - Online Bookstore</p>
          <p style="margin-bottom: 0.8rem;"><span class="bold" style="color: #0a192f;">Institution:</span> Higher Technological Institute (HTI)</p>
          <p style="margin-bottom: 0.8rem;"><span class="bold" style="color: #0a192f;">Department:</span> Computer Science & Information Systems</p>
          <p style="margin-bottom: 0.8rem;"><span class="bold" style="color: #0a192f;">Project Supervisors:</span></p>
          <ul style="list-style-type: none; padding-left: 1.5rem; margin-top: 0.2rem; margin-bottom: 0.8rem;">
            <li style="margin-bottom: 0.3rem; font-weight: bold;">• Dr. Hatem Khaled Elkhashab</li>
            <li style="margin-bottom: 0.3rem; font-weight: bold;">• Eng. Hadeer AbdElhameid Mohamed</li>
          </ul>
          <p style="margin-bottom: 0.8rem;"><span class="bold" style="color: #0a192f;">Academic Year:</span> May 2026</p>
        </div>`;

html = html.replace(oldCoverDetails, newCoverDetails);

// Replace logo image source
html = html.replace('src="../academic_header.png"', 'src="../شعار_بسيط_كحلي_و_بيج_عن_مكتبة_-removebg-preview.png" style="max-height: 120px; width: auto; margin: 0 auto; display: block;"');

// 3. Replace Team Table & Warning Note
const tableStartStr = '<table class="team-table">';
const noteEndStr = '</p>';
const startIndex = html.indexOf(tableStartStr);
if (startIndex !== -1) {
    const noteStartIndex = html.indexOf('<p>', startIndex);
    const endIndex = html.indexOf(noteEndStr, noteStartIndex) + 4; // length of </p> is 4
    
    const originalSection = html.substring(startIndex, endIndex);
    
    const newTableHtml = `<table class="team-table" style="margin-top: 1.5rem; border: 1px solid #0a192f;">
        <thead>
          <tr style="background-color: #0a192f; color: #fff;">
            <th style="border: 1px solid #0a192f; color: #fff; background-color: #0a192f; padding: 10px;">#</th>
            <th style="border: 1px solid #0a192f; color: #fff; background-color: #0a192f; padding: 10px;">Student Name</th>
            <th style="border: 1px solid #0a192f; color: #fff; background-color: #0a192f; padding: 10px;">Primary Role / Contribution</th>
          </tr>
        </thead>
        <tbody>
          <tr><td style="text-align: center; font-weight: bold;">1</td><td>Ahmed Hamed Youssef</td><td>Team Leader & Full-Stack Developer</td></tr>
          <tr><td style="text-align: center; font-weight: bold;">2</td><td>Ahmed Mohamed Saad Abdel Hafez</td><td>Backend Developer (PHP & API)</td></tr>
          <tr><td style="text-align: center; font-weight: bold;">3</td><td>Osama Abdullah Ahmed Abdullah</td><td>Database Administrator (MySQL)</td></tr>
          <tr><td style="text-align: center; font-weight: bold;">4</td><td>Taha Mohamed Eid Mohamed</td><td>Frontend Engineer (UI/UX)</td></tr>
          <tr><td style="text-align: center; font-weight: bold;">5</td><td>Ahmed Walid Mohamed Mohamed Khedr</td><td>Backend Developer (Orders API)</td></tr>
          <tr><td style="text-align: center; font-weight: bold;">6</td><td>Ahmed Ashraf Sayed Abdel Fattah</td><td>Frontend Developer (Dashboard UI)</td></tr>
          <tr><td style="text-align: center; font-weight: bold;">7</td><td>Mohamed Ahmed Abdel Hady Ibrahim Kerd</td><td>QA Tester & Security Auditor</td></tr>
          <tr><td style="text-align: center; font-weight: bold;">8</td><td>Rajab Fathy Hussein</td><td>System Analyst & Database Designer</td></tr>
          <tr><td style="text-align: center; font-weight: bold;">9</td><td>Ziad Mohamed Hanafy</td><td>Frontend Developer (Cart Logic)</td></tr>
          <tr><td style="text-align: center; font-weight: bold;">10</td><td>Bashar Mohamed El-Sayed Hamdy</td><td>Documentation Specialist</td></tr>
          <tr><td style="text-align: center; font-weight: bold;">11</td><td>Samaa Abdullah Adly Mahmoud</td><td>Frontend Developer (Auth UI)</td></tr>
        </tbody>
      </table>`;

    html = html.replace(originalSection, newTableHtml);
    console.log("Team table replaced successfully.");
} else {
    console.log("Could not find team table in HTML!");
}

// 4. Inject Screenshots section into UI/UX chapter
const uiuxInsertPoint = `</ul>

      <div class="page-break"></div>

      <h2 id="apis">10. Application Programming Interfaces (APIs) Details</h2>`;

const walkthroughHtml = `</ul>

      <div class="page-break"></div>

      <h3>9.3 Web Interfaces and Source Code Implementations</h3>
      <p>
        The following section presents a detailed system walkthrough showing the user interfaces alongside their respective backend and frontend code snippets.
      </p>

      <!-- 1. Navbar -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.1 Navigation Bar Component</h4>
        <p>The main responsive navigation bar is shared across all catalog and customer pages, containing links to book categories, search utilities, and session management.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/navbar_r.png" alt="Navbar Interface" />
            <div class="caption">Figure 9.1: Navigation Bar User Interface (Front-End)</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/navbar.png" alt="Navbar Code" />
            <div class="caption">Figure 9.2: Navigation Bar Implementation Code (HTML/CSS Structure)</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 2. Hero Section -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.2 Hero Banner Section</h4>
        <p>The bookstore homepage starts with a premium hero section showing key marketing headers, background banners, and search input fields.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/hero_r.png" alt="Hero Interface" />
            <div class="caption">Figure 9.3: Bookstore Hero Banner User Interface</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/hero.png" alt="Hero Code" />
            <div class="caption">Figure 9.4: Hero Banner Code Block & Responsive Grid Layout</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 3. About Us and Marketing Component -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.3 About Us and Marketing Component</h4>
        <p>The informational sections display the bookstore background story and marketing features alongside the core Reactivity/Responsive logic.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/about_r.png" alt="About Us Interface" />
            <div class="caption">Figure 9.5: About Us page component</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/about.png" alt="About Us Code" />
            <div class="caption">Figure 9.6: About Us Code implementation</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/why_choose_us_r.png" alt="Why Choose Us Code" />
            <div class="caption">Figure 9.7: Why Choose Us Features component source code</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 4. Books and Categories -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.4 Catalog and Category Filtering</h4>
        <p>The catalog interface lists all available titles, categorized cleanly. The system handles live filtering parameters and dynamic book listings asynchronously.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/books.png" alt="Books Interface" />
            <div class="caption">Figure 9.8: Books Catalog layout and grid items</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/catigory_r.png" alt="Categories Interface" />
            <div class="caption">Figure 9.9: Dynamic Categories sidebar filtering layout</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/categories.png" alt="Categories Code" />
            <div class="caption">Figure 9.10: Categories PHP backend retrieval and query logic</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 5. Book Cards and Home Banners -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.5 Dynamic Cards & Homepage Sections</h4>
        <p>Code snippets defining home sections such as classical books, new books, home book banners, and single cards.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/book_1_r.png" alt="Book Card Code" />
            <div class="caption">Figure 9.11: Single Book Item Card component source code</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/classic_books_r.png" alt="Classic Books Code" />
            <div class="caption">Figure 9.12: Classic Books slider and section loading logic</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/new_books_r.png" alt="New Books Code" />
            <div class="caption">Figure 9.13: New Books grid loading implementation</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/baner_book_home_r.png" alt="Home Banner Code" />
            <div class="caption">Figure 9.14: Home Promotional Banner rendering source code</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 6. Book Details -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.6 Book Details & Review Section</h4>
        <p>The Book details page shows specific book details, user comments/ratings, and allows adding the book to cart with quantities.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/book_detail_1.png" alt="Book Detail 1" />
            <div class="caption">Figure 9.15: Book Detail Page - Overview & Price Info</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/book_detail_2.png" alt="Book Detail 2" />
            <div class="caption">Figure 9.16: Book Detail Page - Summary and metadata info</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/book_detail_3.png" alt="Book Detail 3" />
            <div class="caption">Figure 9.17: Book Detail Page - Reviews and User Comments section</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 7. Cart & Checkout Flow -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.7 Cart & Checkout Flow</h4>
        <p>The shopping cart reads and writes cart values to localStorage. Checkout consumes these variables to process orders securely through transaction APIs.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/checkout.png" alt="Checkout Interface" />
            <div class="caption">Figure 9.18: Checkout Form and shipping entry inputs</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/cart_r.png" alt="Cart Logic Code" />
            <div class="caption">Figure 9.19: Client-side LocalStorage Cart operations & sync script</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 8. Library and Orders -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.8 Customer Library & Personal Portal</h4>
        <p>Purchased digital books are added to "My Library" allowing immediate access. Order history pages track processing and delivery states.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/my_library.png" alt="My Library Interface" />
            <div class="caption">Figure 9.20: Customer Library panel showing digital PDF books</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/my_orders.png" alt="My Orders Interface" />
            <div class="caption">Figure 9.21: My Orders section displaying shipping status and total amount</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 9. User Authentication -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.9 Secure Authentication Pages</h4>
        <p>Customer accounts are protected by secure forms. Logic handles input verification, bcrypt password comparison, and server-side session setups.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/login_r.png" alt="Login Interface" />
            <div class="caption">Figure 9.22: Login Panel UI</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/login.png" alt="Login Code" />
            <div class="caption">Figure 9.23: Login Authentication API & Session script</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/sign_up_r.png" alt="Sign Up Interface" />
            <div class="caption">Figure 9.24: Registration Panel UI</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/sign_up.png" alt="Sign Up Code" />
            <div class="caption">Figure 9.25: Account Creation and verification logic (PHP)</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 10. Admin Dashboard Overview -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.10 Administrator Dashboard</h4>
        <p>The dashboard provides dynamic metrics of system status, recent orders, and administrative statistics.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/dashboard_r.png" alt="Admin Dashboard Interface" />
            <div class="caption">Figure 9.26: Dashboard Overview with stats cards</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/dashboard.png" alt="Dashboard API Code" />
            <div class="caption">Figure 9.27: Dashboard Statistics SQL aggregation script (PHP)</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/sidebar_dashboard.png" alt="Dashboard Sidebar" />
            <div class="caption">Figure 9.28: Sidebar menu layout of Dashboard</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/styles_dashboard.png" alt="Dashboard Styling Code" />
            <div class="caption">Figure 9.29: CSS stylesheet defining dashboard visual layout</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 11. Book Management CRUD -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.11 Book Inventory CRUD Operations</h4>
        <p>Administrators manage bookstore content by adding, reading, updating, and deleting book properties alongside uploading image and document assets.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/books_mangement_r.png" alt="Book Management Interface" />
            <div class="caption">Figure 9.30: Book CRUD administration panel</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/book_mangement.png" alt="Book CRUD Code" />
            <div class="caption">Figure 9.31: Backend book creation, upload handling, and delete endpoints</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/edit_book_mangement.png" alt="Edit Book Form" />
            <div class="caption">Figure 9.32: Update Modal form for existing bookstore books</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 12. Orders and Users Control -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.12 Orders & Users Administration</h4>
        <p>Panels allowing admins to view customer registries, modify privilege roles, and manage order lifecycles (Pending/Processing/Completed/Cancelled).</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/orders_mangement_r.png" alt="Orders Panel UI" />
            <div class="caption">Figure 9.33: Orders dashboard listing customer transactions</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/orders_mangement.png" alt="Orders Panel Code" />
            <div class="caption">Figure 9.34: PHP Order fulfillment updates and status modifications</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/users_mangemaent_r.png" alt="Users Panel UI" />
            <div class="caption">Figure 9.35: User list dashboard panel</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/users_mangement.png" alt="Users Panel Code" />
            <div class="caption">Figure 9.36: User account elevation and status management script</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <!-- 13. Footer Section -->
      <div class="walkthrough-section">
        <h4 style="color: #0a192f; border-bottom: 1px solid #ddd; padding-bottom: 5px;">9.3.13 Footer Component</h4>
        <p>The layout finishes with a responsive footer displaying social profiles, dynamic copyright year, and bookstore branding information.</p>
        <div class="screenshot-group">
          <div class="screenshot-item">
            <img src="../photos_codes/footer_r.png" alt="Footer UI" />
            <div class="caption">Figure 9.37: Footer User Interface</div>
          </div>
          <div class="screenshot-item">
            <img src="../photos_codes/footer.png" alt="Footer Code" />
            <div class="caption">Figure 9.38: Footer structure markup snippet</div>
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <h2 id="apis">10. Application Programming Interfaces (APIs) Details</h2>`;

html = html.replace(uiuxInsertPoint, walkthroughHtml);

// 5. Add custom CSS styles for image-pair, screenshot-group, screenshot-item to head style tag
const headStyleClose = `    </style>
  </head>`;

const newStyles = `
      /* Walkthrough & Screenshot Styling */
      .walkthrough-section {
        margin-top: 2rem;
        margin-bottom: 2rem;
      }
      .screenshot-group {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2.5rem;
        margin: 2rem 0;
      }
      .screenshot-item {
        width: 100%;
        max-width: 650px;
        border: 1px solid #ccc;
        border-radius: 8px;
        padding: 12px;
        background-color: #fafafa;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        box-sizing: border-box;
        text-align: center;
        page-break-inside: avoid;
      }
      .screenshot-item img {
        width: 100%;
        max-height: 380px;
        object-fit: contain;
        border-radius: 4px;
        border: 1px solid #eee;
      }
      .screenshot-item .caption {
        font-size: 1rem;
        color: #555;
        margin-top: 10px;
        font-style: italic;
        font-weight: bold;
      }
      .three-tier-diag {
        display: flex;
        justify-content: space-around;
        align-items: center;
        margin: 2.5rem 0;
        gap: 1rem;
      }
      .tier-box {
        width: 30%;
        border: 2px solid #0a192f;
        border-radius: 8px;
        padding: 1.5rem;
        text-align: center;
        background-color: #f7fafc;
        box-shadow: 0 4px 10px rgba(0,0,0,0.05);
      }
      .tier-title {
        font-weight: bold;
        color: #0a192f;
        margin-bottom: 8px;
        font-size: 1.2rem;
        text-transform: uppercase;
      }
      .tier-content {
        font-size: 0.95rem;
        color: #444;
      }
      .arrow-right {
        font-size: 1.8rem;
        font-weight: bold;
        color: #0a192f;
      }
    </style>
  </head>`;

html = html.replace(headStyleClose, newStyles);

// 6. Append Summary Tables and Diagrams right before the end
const endOfDocPoint = `      <div class="toc" id="index">
        <h2 class="text-center">Table of Contents (Index)</h2>`;

const summarySectionsHtml = `      <div class="page-break"></div>

      <!-- Summary Tables & Diagrams Appendix -->
      <h2 id="appendix" style="color: #0a192f; border-bottom: 2px solid #0a192f; padding-bottom: 8px; margin-top: 3rem;">Appendix: System Specifications & Summary Tables</h2>
      
      <h3>A.1 System Modules Summary</h3>
      <p>The table below summarizes the key modules of the Dar Al-Noor E-Bookstore platform, outlining their functional descriptions.</p>
      <table style="border: 1px solid #0a192f; margin-bottom: 2rem;">
        <thead>
          <tr style="background-color: #0a192f; color: #fff;">
            <th style="color: #fff; background-color: #0a192f; padding: 12px;">Module Name</th>
            <th style="color: #fff; background-color: #0a192f; padding: 12px;">Functional Description</th>
          </tr>
        </thead>
        <tbody>
          <tr><td style="font-weight: bold;">User Authentication</td><td>Handles customer login, account registration, secure bcrypt hashing, session setups, and role-based redirect pathways.</td></tr>
          <tr><td style="font-weight: bold;">Book Catalog</td><td>Enables users to browse inventory, select category sub-filters, execute AJAX search operations, and view dynamic book cards.</td></tr>
          <tr><td style="font-weight: bold;">Shopping Cart</td><td>Manages book selections client-side utilizing LocalStorage, computing dynamic price aggregates, cart persistence, and stock validations.</td></tr>
          <tr><td style="font-weight: bold;">Orders System</td><td>Monitors and stores transaction metadata, shipping detail entries, updates inventories via SQL Transactions, and processes order status lifecycle.</td></tr>
          <tr><td style="font-weight: bold;">Reviews & Ratings</td><td>Fosters customer feedback by recording numeric 1-to-5 star scores, text comments, and computing average ratings per book.</td></tr>
          <tr><td style="font-weight: bold;">Admin Dashboard</td><td>Empowers administrators with analytics overviews, CRUD capabilities on books, order tracking workflows, and user elevation tools.</td></tr>
        </tbody>
      </table>

      <div class="page-break"></div>

      <h3>A.2 Three-Tier Architecture Diagram</h3>
      <p>The system follows a decoupled Three-Tier Architecture, separating user interaction, business processes, and database records to guarantee speed and security.</p>
      <div class="three-tier-diag">
        <div class="tier-box">
          <div class="tier-title">1. Presentation</div>
          <div class="tier-content">
            HTML5, CSS3, Vanilla JS<br/>
            Bootstrap 5 (RTL)<br/>
            AOS & SweetAlert2<br/>
            Local Cart State
          </div>
        </div>
        <div class="arrow-right">→</div>
        <div class="tier-box">
          <div class="tier-title">2. Logic / Server</div>
          <div class="tier-content">
            PHP 8.x Web APIs<br/>
            Auth Services<br/>
            Session Verification<br/>
            Image Upload Handling
          </div>
        </div>
        <div class="arrow-right">→</div>
        <div class="tier-box">
          <div class="tier-title">3. Data Layer</div>
          <div class="tier-content">
            MySQL Database<br/>
            PDO Prepared SQL<br/>
            Relational Integrity<br/>
            Sales Ledger records
          </div>
        </div>
      </div>

      <div class="page-break"></div>

      <h3>A.3 Security Features & Core Implementations</h3>
      <p>Robust security implementations safeguard customer data and block external exploits across the application layers.</p>
      <table style="border: 1px solid #0a192f; margin-bottom: 2rem;">
        <thead>
          <tr style="background-color: #0a192f; color: #fff;">
            <th style="color: #fff; background-color: #0a192f; padding: 12px; width: 30%;">Security Feature</th>
            <th style="color: #fff; background-color: #0a192f; padding: 12px;">Purpose & Core Execution</th>
          </tr>
        </thead>
        <tbody>
          <tr><td style="font-weight: bold;">bcrypt Cryptography</td><td>Encrypts user passwords dynamically before database insertion using the PHP <code>password_hash()</code> protocol.</td></tr>
          <tr><td style="font-weight: bold;">SQL Injection Block</td><td>Executes database interactions strictly via PDO abstractions using Prepared Statements to neutralize SQL injections.</td></tr>
          <tr><td style="font-weight: bold;">Session Verification</td><td>Protects sensitive admin functionalities by validating server-side parameters (<code>$_SESSION['user_role'] === 'admin'</code>).</td></tr>
          <tr><td style="font-weight: bold;">XSS Protection</td><td>Sanitizes values rendered in the DOM using sanitization logic and proper JSON conversions.</td></tr>
          <tr><td style="font-weight: bold;">File Upload Verifications</td><td>Prevents script execution vulnerabilities by validating file mime types and extensions for both cover files and digital PDFs.</td></tr>
        </tbody>
      </table>

      <h3>A.4 Shopping & Order Fulfillment Workflow</h3>
      <p>Below is the structured order fulfillment pipeline, demonstrating how state propagates from client search to backend transaction finalizing.</p>
      <ol style="margin-bottom: 3rem;">
        <li style="margin-bottom: 0.6rem;"><span class="bold">Catalog Browsing:</span> Client reviews books in catalog and applies category or price parameters.</li>
        <li style="margin-bottom: 0.6rem;"><span class="bold">Cart Insertion:</span> Customer adds selections to shopping cart, saving list parameters to <code>localStorage</code>.</li>
        <li style="margin-bottom: 0.6rem;"><span class="bold">Checkout Submission:</span> Client inserts shipping details. JavaScript triggers <code>api/orders.php</code> via <code>fetch()</code> payload.</li>
        <li style="margin-bottom: 0.6rem;"><span class="bold">API Verification:</span> PHP script starts a PDO transaction, confirms inventory records, inserts values into database tables, and decrements stock.</li>
        <li style="margin-bottom: 0.6rem;"><span class="bold">Transaction Finalization:</span> If database updates succeed, transaction commits, local storage clears, and user library populates with digital purchases.</li>
      </ol>

      <div class="page-break"></div>

      <div class="toc" id="index">
        <h2 class="text-center">Table of Contents (Index)</h2>`;

html = html.replace(endOfDocPoint, summarySectionsHtml);

// 7. Update Table of Contents (Index) to include Walkthrough and Appendix
const oldTOCList = `<div class="toc" id="index">
        <h2 class="text-center">Table of Contents (Index)</h2>
        <ul>
          <li><a href="#team">Project Team Members</a></li>
          <li><a href="#intro">1. Introduction</a></li>
          <li><a href="#problem">2. Problem Statement</a></li>
          <li><a href="#goals">3. Project Objectives</a></li>
          <li><a href="#tech">4. Technologies and Libraries Used</a></li>
          <li><a href="#arch">5. System Architecture & Data Flow</a></li>
          <li><a href="#db">6. Database Schema Design</a></li>
          <li><a href="#features">7. Features and Functionalities</a></li>
          <li><a href="#security">8. Security Measures Implemented</a></li>
          <li>
            <a href="#uiux">9. User Interface and User Experience (UI/UX)</a>
          </li>
          <li>
            <a href="#apis"
              >10. Application Programming Interfaces (APIs) Details</a
            >
          </li>
          <li><a href="#future">11. Future Enhancements & Roadmap</a></li>
        </ul>
      </div>`;

const newTOCList = `<div class="toc" id="index">
        <h2 class="text-center">Table of Contents (Index)</h2>
        <ul>
          <li><a href="#team">Project Team Members</a></li>
          <li><a href="#intro">1. Introduction</a></li>
          <li><a href="#problem">2. Problem Statement</a></li>
          <li><a href="#goals">3. Project Objectives</a></li>
          <li><a href="#tech">4. Technologies and Libraries Used</a></li>
          <li><a href="#arch">5. System Architecture & Data Flow</a></li>
          <li><a href="#db">6. Database Schema Design</a></li>
          <li><a href="#features">7. Features and Functionalities</a></li>
          <li><a href="#security">8. Security Measures Implemented</a></li>
          <li>
            <a href="#uiux">9. User Interface and User Experience (UI/UX)</a>
            <ul style="padding-left: 1.5rem; margin-bottom: 0; font-size: 1.05rem;">
              <li><a href="#uiux" style="border-bottom: none; display: inline;">9.1 Visual & Responsive Guidelines</a></li>
              <li><a href="#uiux" style="border-bottom: none; display: inline;">9.2 Micro-interactions & Styling</a></li>
              <li><a href="#index" style="border-bottom: none; display: inline;">9.3 System Walkthrough & Code Snippets</a></li>
            </ul>
          </li>
          <li>
            <a href="#apis"
              >10. Application Programming Interfaces (APIs) Details</a
            >
          </li>
          <li><a href="#future">11. Future Enhancements & Roadmap</a></li>
          <li><a href="#appendix">Appendix: System Specifications & Summary Tables</a></li>
        </ul>
      </div>`;

html = html.replace(oldTOCList, newTOCList);

// 8. Write modified HTML to file
fs.writeFileSync(destPath, html);
console.log("Modified HTML saved successfully:", destPath);
