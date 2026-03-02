/**
 * EduGravity - Core Intelligence
 * Powered by Jamshaid Aslam
 */

// --- Constants & Database Init ---
const ADMIN_EMAIL = 'jamshaidaslam884@gmail.com';
const ADMIN_PASS_PLAIN = 'ja121472';
const COURSES = [
    { id: 'math', name: 'Mathematics', color: '#4f46e5', icon: 'box', video: 'https://www.youtube.com/embed/fW_0NnS8k_Y', notes: 'Mathematics is the foundation of all logic. Focus on chapter 1 limits.', quiz: 'What is the square root of 144?', ans: '12' },
    { id: 'physics', name: 'Physics', color: '#ec4899', icon: 'zap', video: 'https://www.youtube.com/embed/3S7vBtmXas0', notes: 'Understanding gravity and time-space continuum.', quiz: 'What is the speed of light approx in m/s?', ans: '3e8' },
    { id: 'coding', name: 'Coding', color: '#8b5cf6', icon: 'code-2', video: 'https://www.youtube.com/embed/zOjov-2OZ0E', notes: 'Algorithms and Data Structures are key.', quiz: 'Who created JavaScript?', ans: 'Brendan Eich' },
    { id: 'chemistry', name: 'Chemistry', color: '#f59e0b', icon: 'flask-conical', video: 'https://www.youtube.com/embed/fXm991mFntI', notes: 'Atomic structures and chemical bonds.', quiz: 'What is the atomic number of Gold?', ans: '79' },
    { id: 'biology', name: 'Biology', color: '#10b981', icon: 'dna', video: 'https://www.youtube.com/embed/8IlzKri08kk', notes: 'Cellular biology and ecosystem dynamics.', quiz: 'What is the powerhouse of the cell?', ans: 'mitochondria' },
    { id: 'english', name: 'English', color: '#06b6d4', icon: 'languages', video: 'https://www.youtube.com/embed/9o0ArxN9pE8', notes: 'Literature and advanced grammar analysis.', quiz: 'Who wrote "Hamlet"?', ans: 'Shakespeare' }
];

let users = JSON.parse(localStorage.getItem('edu_users')) || [];
let currentUser = JSON.parse(localStorage.getItem('edu_session')) || null;

// --- Security: Password Hashing (SHA-256) ---
async function hashPassword(password) {
    const msgUint8 = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// --- View Controller ---
function showView(viewId) {
    // Protected Routes Check
    if (viewId === 'admin-view' && (!currentUser || currentUser.role !== 'admin')) {
        alert('Unauthorized! Redirecting to Student Dashboard.');
        return showView('student-view');
    }
    if (viewId === 'student-view' && !currentUser) {
        return showView('login-view');
    }

    // Toggle views
    document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
    document.getElementById(viewId).style.display = 'block';

    // UI states
    window.scrollTo(0, 0);
    updateNav();

    // Context specific rendering
    if (viewId === 'admin-view') renderAdminPanel();
    if (viewId === 'student-view') renderStudentDashboard();
}

function scrollToSection(id) {
    if (document.getElementById('home-view').style.display === 'none') {
        showView('home-view');
        setTimeout(() => document.getElementById(id).scrollIntoView({ behavior: 'smooth' }), 100);
    } else {
        document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
    }
}

// --- Authentication Logic ---
async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-pass').value;

    if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        return alert('This email is reserved for Admin and does not need registration. Please Login directly.');
    }

    if (users.find(u => u.email === email)) {
        return alert('Email already registered!');
    }

    const hashedPassword = await hashPassword(password);
    const role = (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) ? 'admin' : 'student';

    const newUser = { name, email, password: hashedPassword, role, status: 'Active' };
    users.push(newUser);
    localStorage.setItem('edu_users', JSON.stringify(users));

    alert(`Registration successful! Role: ${role}`);
    showView('login-view');
    e.target.reset();
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-pass').value;

    // 1. Check Hardcoded Admin First
    if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASS_PLAIN) {
        currentUser = {
            name: "Jamshaid Aslam",
            email: ADMIN_EMAIL,
            role: "admin",
            status: "Active"
        };
        localStorage.setItem('edu_session', JSON.stringify(currentUser));
        updateNav();
        return showView('admin-view');
    }

    // 2. Otherwise Check Registered Users
    const hashedPassword = await hashPassword(password);
    const user = users.find(u => u.email === email && u.password === hashedPassword);

    if (!user) {
        return alert('Invalid credentials! (Admin? Use your special password)');
    }

    currentUser = { ...user };
    delete currentUser.password; // Security: Don't keep hash in session
    localStorage.setItem('edu_session', JSON.stringify(currentUser));

    updateNav();
    if (user.role === 'admin') showView('admin-view');
    else showView('student-view');
}

function logout() {
    currentUser = null;
    localStorage.removeItem('edu_session');
    updateNav();
    showView('home-view');
}

// --- UI Sync ---
function updateNav() {
    const authNav = document.getElementById('auth-nav');
    const userNav = document.getElementById('user-nav');
    const nameDisp = document.getElementById('user-name-display');
    const roleDisp = document.getElementById('user-role-display');

    if (currentUser) {
        authNav.style.display = 'none';
        userNav.style.display = 'flex';
        nameDisp.innerText = currentUser.name;
        roleDisp.innerText = currentUser.role.toUpperCase();
        roleDisp.className = `badge badge-${currentUser.role}`;
    } else {
        authNav.style.display = 'flex';
        userNav.style.display = 'none';
    }
}

// --- Dashboards Rendering ---
function renderAdminPanel() {
    const students = users.filter(u => u.role === 'student');
    document.getElementById('admin-student-count').innerText = students.length;

    const list = document.getElementById('admin-student-list');
    list.innerHTML = students.map(s => `
        <tr>
            <td style="font-weight: 600;">${s.name}</td>
            <td><span class="badge badge-student">Student</span></td>
            <td><span style="color: #10b981;">● Online</span></td>
        </tr>
    `).join('');
}

function renderStudentDashboard() {
    const grid = document.getElementById('student-subject-grid');
    grid.innerHTML = COURSES.map(c => `
        <div onclick="openCourse('${c.id}')" class="glass-card" style="padding: 2rem; cursor: pointer;">
            <i data-lucide="${c.icon}" style="margin-bottom: 1.5rem; color: ${c.color};"></i>
            <h3>${c.name}</h3>
            <p style="margin: 1rem 0;">Explore advanced ${c.name} content.</p>
            <div class="progress-track">
                <div class="progress-fill" style="width: ${Math.floor(Math.random() * 60)}%;"></div>
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

function openCourse(id) {
    const course = COURSES.find(c => c.id === id);
    if (!course) return;

    const root = document.getElementById('course-content-root');
    root.innerHTML = `
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 3rem;">
            <div>
                <h1 style="margin-bottom: 2rem;">${course.name} Masterclass</h1>
                <div class="glass-card" style="aspect-ratio: 16/9; overflow: hidden; background: #000; margin-bottom: 2.5rem;">
                    <iframe width="100%" height="100%" src="${course.video}" frameborder="0" allowfullscreen></iframe>
                </div>
                
                <div class="glass-card" style="padding: 2.5rem;">
                    <h3>Course Notes</h3>
                    <p style="margin-top: 1rem; line-height: 1.8;">${course.notes}</p>
                </div>
            </div>
            
            <div style="display: flex; flex-direction: column; gap: 2rem;">
                <div class="glass-card" style="padding: 2rem;">
                    <h3>Quick Quiz</h3>
                    <p style="margin: 1rem 0;">${course.quiz}</p>
                    <input type="text" id="quiz-ans" class="form-control" placeholder="Your answer...">
                    <button class="btn btn-primary" style="width: 100%; margin-top: 1rem;" onclick="checkQuiz('${course.ans}')">Submit</button>
                    <div id="quiz-result" style="margin-top: 1rem; font-weight: 700;"></div>
                </div>
                
                <div class="glass-card" style="padding: 2rem;">
                    <h4 style="margin-bottom: 1.5rem;">Lessons</h4>
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div style="padding: 1rem; border-radius: 8px; border: 2px solid var(--primary); display: flex; align-items: center; gap: 12px;">
                             <i data-lucide="play" style="width: 16px;"></i>
                             <span>1. Introduction to ${course.name}</span>
                        </div>
                        <div style="padding: 1rem; border-radius: 8px; background: var(--border); opacity: 0.6; display: flex; align-items: center; gap: 12px;">
                             <i data-lucide="lock" style="width: 16px;"></i>
                             <span>2. Advanced Theoretical Concepts</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    lucide.createIcons();
    showView('course-page');
}

function checkQuiz(correct) {
    const input = document.getElementById('quiz-ans').value;
    const res = document.getElementById('quiz-result');
    if (input.toLowerCase() === correct.toLowerCase()) {
        res.innerText = 'Correct! well done.';
        res.style.color = '#10b981';
    } else {
        res.innerText = 'Try again.';
        res.style.color = '#ef4444';
    }
}

// --- Excel Export (SheetJS) ---
function exportExcel() {
    const students = users.filter(u => u.role === 'student').map(u => ({
        Name: u.name,
        Email: u.email,
        Role: u.role,
        Status: u.status
    }));

    if (students.length === 0) return alert('No students to export!');

    const ws = XLSX.utils.json_to_sheet(students);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, "EduGravity_Students.xlsx");
}

// --- Initialization ---
function init() {
    lucide.createIcons();

    // Event Listeners
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('export-btn').onclick = exportExcel;

    // Theme logic
    const themeBtn = document.getElementById('theme-toggle');
    const updateThemeIcon = () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.getElementById('theme-icon').setAttribute('data-lucide', isDark ? 'moon' : 'sun');
        lucide.createIcons();
    };

    themeBtn.onclick = () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
        localStorage.setItem('edu_theme', isDark ? 'light' : 'dark');
        updateThemeIcon();
    };

    if (localStorage.getItem('edu_theme') === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        updateThemeIcon();
    }

    // Load initial home courses
    const previewGrid = document.getElementById('course-preview-grid');
    previewGrid.innerHTML = COURSES.map(c => `
        <div class="glass-card" style="padding: 2.5rem; text-align: center;">
             <div style="width: 60px; height: 60px; background: rgba(79, 70, 229, 0.1); border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem;">
                <i data-lucide="${c.icon}" style="color: ${c.color}"></i>
             </div>
             <h3>${c.name}</h3>
             <p style="margin: 1rem 0;">Professional foundation course with video lessons and quizzes.</p>
             <button class="btn btn-primary" onclick="showView('register-view')" style="width: 100%;">Enroll Now</button>
        </div>
    `).join('');
    lucide.createIcons();

    // Session Check
    if (currentUser) {
        updateNav();
        // Don't auto-redirect to dashboard on refresh if they are on home, let them choose.
    }
}

init();
