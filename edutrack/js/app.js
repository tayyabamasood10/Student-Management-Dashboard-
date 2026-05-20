/* =====================================================
   EduTrack — Student Management Dashboard
   app.js  |  JavaScript OOP + DOM + Timers
   ===================================================== */

/* ─────────────────────────────────────────────────────
   CONSTRUCTOR FUNCTION
   Creates a new Student object with properties & methods
   ───────────────────────────────────────────────────── */
function Student(name, age, course, grade) {
  // Properties
  this.name       = name;
  this.age        = parseInt(age, 10);
  this.course     = course;
  this.grade      = grade;
  this.id         = 'STU-' + Math.random().toString(36).substring(2, 6).toUpperCase();
  this.enrolledAt = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day:   'numeric',
    year:  'numeric',
  });

  // ── Object Method 1: introduce ──────────────────────
  // Returns a personal introduction string for the student
  this.introduce = function () {
    return (
      `👋 Hi! I'm ${this.name}, ${this.age} years old. ` +
      `I'm enrolled in "${this.course}" at the ${this.grade} level. ` +
      `It's great to be here on EduTrack!`
    );
  };

  // ── Object Method 2: courseDetails ─────────────────
  // Returns detailed info about the student's course
  this.courseDetails = function () {
    const catalog = {
      'Web Development':        { icon: '💻', desc: 'HTML, CSS, JavaScript, React & Node.js',           dur: '6 months' },
      'Data Science':           { icon: '📈', desc: 'Python, Pandas, ML & Data Visualization',           dur: '8 months' },
      'UI/UX Design':           { icon: '🎨', desc: 'Figma, Prototyping, User Research & Usability',     dur: '5 months' },
      'Cybersecurity':          { icon: '🔐', desc: 'Network Security, Ethical Hacking & SIEM',          dur: '7 months' },
      'Artificial Intelligence':{ icon: '🤖', desc: 'Deep Learning, NLP, Computer Vision & Ethics',      dur: '10 months'},
      'Cloud Computing':        { icon: '☁️', desc: 'AWS, Azure, DevOps & Microservices',                dur: '6 months' },
      'Mobile Development':     { icon: '📱', desc: 'Flutter, React Native & iOS/Android',               dur: '6 months' },
      'Game Development':       { icon: '🎮', desc: 'Unity, C#, Game Design & 3D Rendering',             dur: '9 months' },
    };
    return catalog[this.course] || { icon: '📚', desc: 'Comprehensive curriculum', dur: '6 months' };
  };

  // ── Object Method 3: getInitials ───────────────────
  // Returns up to 2 initials from the student's name
  this.getInitials = function () {
    return this.name
      .split(' ')
      .map(word => word[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };
}


/* ─────────────────────────────────────────────────────
   STATE
   ───────────────────────────────────────────────────── */
const students = [];   // Array that holds all Student objects

const AVATAR_COLORS = [
  '#4b9cf5', '#29cc8a', '#f76b8a', '#9b7ef8',
  '#f5c842', '#ff8c6b', '#5bc4f5', '#a88cfb',
];

const TAG_MAP = {
  'Web Development':        'tag-blue',
  'Data Science':           'tag-green',
  'UI/UX Design':           'tag-rose',
  'Cybersecurity':          'tag-purple',
  'Artificial Intelligence':'tag-yellow',
  'Cloud Computing':        'tag-blue',
  'Mobile Development':     'tag-green',
  'Game Development':       'tag-rose',
};

const PROGRESS_COLORS = ['#4b9cf5','#29cc8a','#f76b8a','#9b7ef8','#f5c842','#ff8c6b'];


/* ─────────────────────────────────────────────────────
   ADD STUDENT
   Reads form fields, validates, creates Student object,
   adds to array, and refreshes the UI
   ───────────────────────────────────────────────────── */
function addStudent() {
  const name   = document.getElementById('inp-name').value.trim();
  const age    = document.getElementById('inp-age').value;
  const course = document.getElementById('inp-course').value;
  const grade  = document.getElementById('inp-grade').value;

  // Validation
  if (!name)                      return showToast('Please enter a student name.', 'error');
  if (!age || age < 5 || age > 60) return showToast('Please enter a valid age (5–60).', 'error');
  if (!course)                    return showToast('Please select a course.', 'error');

  // Create new Student object using constructor
  const student = new Student(name, age, course, grade);
  students.push(student);

  // Clear form inputs
  document.getElementById('inp-name').value   = '';
  document.getElementById('inp-age').value    = '';
  document.getElementById('inp-course').value = '';

  // Refresh UI
  renderTable();
  updateStats();
  updateCourseProgress();

  // Feedback
  showToast(`🎉 ${student.name} enrolled in ${student.course}!`, 'success');
  spawnSparkle();
  counterChange(1);   // bump the session counter
}


/* ─────────────────────────────────────────────────────
   DELETE STUDENT
   Removes student from array by index and refreshes UI
   ───────────────────────────────────────────────────── */
function deleteStudent(index) {
  const removed = students[index];
  students.splice(index, 1);

  renderTable();
  updateStats();
  updateCourseProgress();

  showToast(`🗑️ ${removed.name} has been removed.`);
}


/* ─────────────────────────────────────────────────────
   RENDER TABLE
   Dynamically builds the student table rows using DOM
   manipulation; supports live search filtering
   ───────────────────────────────────────────────────── */
function renderTable() {
  const query  = document.getElementById('searchInput').value.toLowerCase();
  const tbody  = document.getElementById('studentTableBody');
  const empty  = document.getElementById('emptyState');

  // Filter students by search query
  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(query)   ||
    s.course.toLowerCase().includes(query) ||
    s.grade.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';

  // Build table rows using object methods
  tbody.innerHTML = filtered.map((student, i) => {
    const realIndex = students.indexOf(student);
    const color     = AVATAR_COLORS[realIndex % AVATAR_COLORS.length];
    const tag       = TAG_MAP[student.course] || 'tag-blue';

    return `
      <tr style="animation-delay: ${i * 0.04}s">
        <td style="color:var(--muted); font-size:12px">${i + 1}</td>
        <td>
          <div class="student-name">
            <div class="avatar" style="background:${color}">
              ${student.getInitials()}
            </div>
            <div>
              <div style="font-weight:600">${student.name}</div>
              <div style="font-size:11px; color:var(--muted)">${student.enrolledAt}</div>
            </div>
          </div>
        </td>
        <td><strong>${student.age}</strong></td>
        <td><span class="course-tag ${tag}">${student.course}</span></td>
        <td style="color:var(--muted); font-size:13px">${student.grade}</td>
        <td style="font-size:12px; font-family:monospace; color:var(--muted)">${student.id}</td>
        <td>
          <button class="action-btn btn-info" onclick="showModal(${realIndex})">👁 Introduce</button>
          <button class="action-btn btn-del"  onclick="deleteStudent(${realIndex})">✕</button>
        </td>
      </tr>`;
  }).join('');
}


/* ─────────────────────────────────────────────────────
   SHOW MODAL
   Calls introduce() and courseDetails() object methods
   to populate the student info modal
   ───────────────────────────────────────────────────── */
function showModal(index) {
  const student = students[index];
  const color   = AVATAR_COLORS[index % AVATAR_COLORS.length];
  const detail  = student.courseDetails();   // Object Method call

  document.getElementById('modalAvatar').textContent       = detail.icon;
  document.getElementById('modalAvatar').style.background  = color;
  document.getElementById('modalName').textContent         = student.name;
  document.getElementById('modalSubtitle').textContent     = `${detail.icon} ${student.course} · ${detail.dur}`;
  document.getElementById('modalAge').textContent          = student.age;
  document.getElementById('modalGrade').textContent        = student.grade;
  document.getElementById('modalId').textContent           = student.id;

  // Call introduce() — Object Method
  document.getElementById('modalSpeech').textContent =
    student.introduce() + '\n\n📚 Course highlights: ' + detail.desc;

  document.getElementById('modalOverlay').style.display = 'flex';
}

function closeModal(event) {
  if (event.target === document.getElementById('modalOverlay')) {
    document.getElementById('modalOverlay').style.display = 'none';
  }
}


/* ─────────────────────────────────────────────────────
   UPDATE STATS CARDS
   ───────────────────────────────────────────────────── */
function updateStats() {
  document.getElementById('statTotal').textContent = students.length;

  const uniqueCourses = new Set(students.map(s => s.course)).size;
  document.getElementById('statCourses').textContent = uniqueCourses || 0;

  if (students.length > 0) {
    const avgAge = Math.round(students.reduce((sum, s) => sum + s.age, 0) / students.length);
    document.getElementById('statAvgAge').textContent = avgAge;

    const latest = students[students.length - 1];
    document.getElementById('statNewest').textContent = latest.name.split(' ')[0];
  } else {
    document.getElementById('statAvgAge').textContent = '–';
    document.getElementById('statNewest').textContent = '–';
  }
}


/* ─────────────────────────────────────────────────────
   COURSE DISTRIBUTION (progress bars)
   ───────────────────────────────────────────────────── */
function updateCourseProgress() {
  const container = document.getElementById('courseProgress');

  if (students.length === 0) {
    container.innerHTML = '<p style="color:var(--muted);font-size:13px;">Add students to see distribution.</p>';
    return;
  }

  // Count students per course
  const counts = {};
  students.forEach(s => {
    counts[s.course] = (counts[s.course] || 0) + 1;
  });

  // Build progress bars (top 5 courses)
  container.innerHTML = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([course, count], i) => {
      const pct = Math.round((count / students.length) * 100);
      return `
        <div class="progress-item">
          <div class="progress-item-header">
            <span>${course}</span>
            <span>${count} student${count > 1 ? 's' : ''} (${pct}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct}%; background:${PROGRESS_COLORS[i % PROGRESS_COLORS.length]}"></div>
          </div>
        </div>`;
    }).join('');
}


/* ─────────────────────────────────────────────────────
   LIVE FEATURE 1 — DIGITAL CLOCK  (setInterval)
   Updates clock display and date string every second
   ───────────────────────────────────────────────────── */
function tickClock() {
  const now = new Date();
  const hh  = String(now.getHours()).padStart(2, '0');
  const mm  = String(now.getMinutes()).padStart(2, '0');
  const ss  = String(now.getSeconds()).padStart(2, '0');

  document.getElementById('clockDisplay').textContent = `${hh}:${mm}:${ss}`;

  document.getElementById('dateStr').textContent = now.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

tickClock();                            // run immediately
setInterval(tickClock, 1000);           // then every 1 second


/* ─────────────────────────────────────────────────────
   LIVE FEATURE 2 — STUDY TIMER  (setInterval)
   Pomodoro-style countdown with animated SVG ring
   ───────────────────────────────────────────────────── */
const CIRCUM = 2 * Math.PI * 65;       // SVG circle circumference ≈ 408

let timerTotal    = 25 * 60;           // default: 25 minutes
let timerLeft     = timerTotal;
let timerRunning  = false;
let timerInterval = null;

function setMode(minutes, seconds, btn) {
  // Highlight the selected pill button
  document.querySelectorAll('.mode-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  // Reset timer to new duration
  resetTimer();
  timerTotal = minutes * 60 + seconds;
  timerLeft  = timerTotal;
  updateTimerUI();
}

function toggleTimer() {
  if (timerRunning) {
    // Pause
    clearInterval(timerInterval);
    timerRunning = false;
    document.getElementById('timerStartBtn').textContent = '▶ Resume';
    document.getElementById('timerStatus').textContent   = 'Paused';
  } else {
    // Start / Resume
    if (timerLeft === 0) resetTimer();
    timerRunning = true;
    document.getElementById('timerStartBtn').textContent = '⏸ Pause';
    document.getElementById('timerStatus').textContent   = 'Studying…';

    timerInterval = setInterval(() => {
      timerLeft--;
      updateTimerUI();

      if (timerLeft <= 0) {
        clearInterval(timerInterval);
        timerRunning = false;
        document.getElementById('timerStartBtn').textContent = '▶ Start';
        document.getElementById('timerStatus').textContent   = '🎉 Done!';
        showToast('⏰ Study session complete! Time for a break.', 'success');
      }
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  timerLeft    = timerTotal;
  document.getElementById('timerStartBtn').textContent = '▶ Start';
  document.getElementById('timerStatus').textContent   = 'Ready';
  updateTimerUI();
}

function updateTimerUI() {
  const m = String(Math.floor(timerLeft / 60)).padStart(2, '0');
  const s = String(timerLeft % 60).padStart(2, '0');
  document.getElementById('timerDisplay').textContent = `${m}:${s}`;

  // Animate SVG ring
  const progress = timerLeft / timerTotal;
  const offset   = CIRCUM * (1 - progress);
  document.getElementById('timerRing').style.strokeDashoffset = offset;
}

updateTimerUI();   // draw initial ring state


/* ─────────────────────────────────────────────────────
   LIVE FEATURE 3 — AUTO COUNTER  (setInterval)
   Tracks session events; auto-increments every 3 s
   ───────────────────────────────────────────────────── */
let counter = 0;

function counterChange(delta) {
  counter += delta;
  if (counter < 0) counter = 0;

  const el = document.getElementById('counterNum');
  el.textContent = counter;

  // Bump animation
  el.classList.add('bump');
  setTimeout(() => el.classList.remove('bump'), 200);
}

function counterReset() {
  counter = 0;
  document.getElementById('counterNum').textContent = 0;
}

// Auto-increment every 3 seconds using setInterval
setInterval(() => counterChange(1), 3000);


/* ─────────────────────────────────────────────────────
   TOAST NOTIFICATION
   Displays a temporary message at the bottom-right
   ───────────────────────────────────────────────────── */
function showToast(message, type = '') {
  const container = document.getElementById('toastContainer');
  const toast     = document.createElement('div');

  toast.className   = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  // Auto-remove after 3.5 seconds
  setTimeout(() => toast.remove(), 3500);
}


/* ─────────────────────────────────────────────────────
   SPARKLE EFFECT
   Spawns floating emoji particles on student enroll
   ───────────────────────────────────────────────────── */
const SPARKLE_EMOJIS = ['✨', '🌟', '🎉', '⭐', '💫', '🎊'];

function spawnSparkle() {
  for (let k = 0; k < 5; k++) {
    setTimeout(() => {
      const el      = document.createElement('div');
      el.className  = 'sparkle';
      el.textContent= SPARKLE_EMOJIS[Math.floor(Math.random() * SPARKLE_EMOJIS.length)];
      el.style.left = Math.random() * 80 + 10 + 'vw';
      el.style.top  = Math.random() * 70 + 10 + 'vh';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 700);
    }, k * 100);
  }
}


/* ─────────────────────────────────────────────────────
   SIDEBAR TOGGLE (mobile hamburger)
   ───────────────────────────────────────────────────── */
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});


/* ─────────────────────────────────────────────────────
   SEED DATA
   Pre-loads 5 sample students so the dashboard
   looks populated on first load
   ───────────────────────────────────────────────────── */
const seedStudents = [
  ['Ayesha Raza',   22, 'Web Development',          'Intermediate'],
  ['Usman Tariq',   20, 'Artificial Intelligence',  'Advanced'    ],
  ['Noor Fatima',   19, 'UI/UX Design',             'Beginner'    ],
  ['Ali Hassan',    24, 'Data Science',             'Advanced'    ],
  ['Zara Malik',    21, 'Cybersecurity',            'Intermediate'],
];

seedStudents.forEach(([name, age, course, grade]) => {
  students.push(new Student(name, age, course, grade));
});

// Initial render
renderTable();
updateStats();
updateCourseProgress();
