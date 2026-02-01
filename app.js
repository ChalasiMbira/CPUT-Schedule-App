// CPUT SmartSchedule - Main Application
class CPUTSmartSchedule {
    constructor() {
        this.init();
    }

    init() {
        // Elements
        this.elements = {
            loginScreen: document.getElementById('login-screen'),
            appScreen: document.getElementById('app-screen'),
            loginBtn: document.getElementById('login-btn'),
            logoutBtn: document.getElementById('logout-btn'),
            studentId: document.getElementById('student-id'),
            studentPin: document.getElementById('student-pin'),
            classesContainer: document.getElementById('classes-container'),
            loadingOverlay: document.getElementById('loading-overlay'),
            notificationToast: document.getElementById('notification-toast')
        };

        // State
        this.state = {
            isLoggedIn: false,
            currentStudent: null,
            schedule: [],
            currentClass: null,
            isOnline: true
        };

        // Data
        this.modules = {
            'IT': ['Computer Networks', 'Database Systems', 'Web Development', 'Software Engineering', 'AI Fundamentals'],
            'ENG': ['Engineering Mathematics', 'Mechanical Design', 'Thermodynamics', 'Materials Science'],
            'BUS': ['Business Management', 'Accounting', 'Marketing', 'Economics'],
            'HEALTH': ['Anatomy', 'Physiology', 'Medical Ethics', 'Clinical Practice']
        };

        this.lecturers = [
            { id: 'L001', name: 'Prof. Sarah Johnson', module: 'Computer Networks', email: 's.johnson@cput.ac.za', avatar: 'ProfSarah' },
            { id: 'L002', name: 'Dr. Michael Chen', module: 'Database Systems', email: 'm.chen@cput.ac.za', avatar: 'DrChen' },
            { id: 'L003', name: 'Dr. Amina Patel', module: 'Software Engineering', email: 'a.patel@cput.ac.za', avatar: 'DrPatel' },
            { id: 'L004', name: 'Prof. James Wilson', module: 'AI Fundamentals', email: 'j.wilson@cput.ac.za', avatar: 'ProfWilson' }
        ];

        this.buildings = [
            { id: 'B001', name: 'Engineering Building', location: 'Campus West', color: '#3B82F6' },
            { id: 'B002', name: 'Science Block', location: 'Campus Central', color: '#10B981' },
            { id: 'B003', name: 'Business School', location: 'Campus East', color: '#8B5CF6' },
            { id: 'B004', name: 'Library Complex', location: 'Campus Central', color: '#F59E0B' }
        ];

        this.bindEvents();
        this.loadFromStorage();
        this.checkOnlineStatus();
        this.startRealTimeUpdates();
    }

    bindEvents() {
        // Login
        this.elements.loginBtn.addEventListener('click', () => this.handleLogin());
        this.elements.studentPin.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleLogin();
        });

        // Logout
        this.elements.logoutBtn.addEventListener('click', () => this.handleLogout());

        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleNavigation(e));
        });
    }

    async handleLogin() {
        const studentId = this.elements.studentId.value.trim();
        const pin = this.elements.studentPin.value.trim();

        if (!studentId || !pin) {
            this.showNotification('Please enter both Student ID and PIN', 'warning');
            return;
        }

        if (pin.length !== 4 || !/^\d+$/.test(pin)) {
            this.showNotification('PIN must be 4 digits', 'warning');
            return;
        }

        this.showLoading(true);

        // Simulate API call
        setTimeout(() => {
            // Mock authentication
            const studentData = this.generateStudentData(studentId);
            
            if (studentData) {
                this.state.currentStudent = studentData;
                this.state.isLoggedIn = true;
                
                // Save to storage
                localStorage.setItem('cput_student', JSON.stringify(studentData));
                
                // Switch screens
                this.elements.loginScreen.classList.add('hidden');
                this.elements.appScreen.classList.remove('hidden');
                
                // Load schedule
                this.loadSchedule();
                
                this.showNotification(`Welcome back, ${studentData.name}!`, 'success');
                
                // Update UI
                document.getElementById('student-info').textContent = 
                    `${studentData.name} | ${studentData.program}`;
            } else {
                this.showNotification('Invalid credentials. Try: IT2023-456 / 1234', 'error');
            }
            
            this.showLoading(false);
        }, 1500);
    }

    generateStudentData(studentId) {
        // Mock data generation
        const programs = ['IT', 'Engineering', 'Business', 'Health Sciences'];
        const program = studentId.includes('IT') ? 'IT' : 
                       studentId.includes('ENG') ? 'Engineering' : 
                       studentId.includes('BUS') ? 'Business' : 'Health Sciences';
        
        const names = ['Thabo Molefe', 'Lerato Nkosi', 'Sipho Dlamini', 'Nomsa Khumalo', 'John Smith'];
        
        return {
            id: studentId,
            pin: '1234',
            name: names[Math.floor(Math.random() * names.length)],
            program: program,
            year: 2024,
            semester: 1,
            campus: 'Bellville Campus',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${studentId}&backgroundColor=003366`
        };
    }

    loadSchedule() {
        const schedule = this.generateWeeklySchedule();
        this.state.schedule = schedule;
        this.renderTodaySchedule();
        this.updateQuickStats();
    }

    generateWeeklySchedule() {
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        const schedule = [];
        
        days.forEach(day => {
            const daySchedule = {
                day: day,
                date: this.getNextDate(day),
                classes: []
            };
            
            // Generate 2-4 classes per day
            const classCount = Math.floor(Math.random() * 3) + 2;
            
            for (let i = 0; i < classCount; i++) {
                const startHour = 8 + (i * 3);
                const module = this.getRandomModule();
                const lecturer = this.getRandomLecturer(module);
                const building = this.getRandomBuilding();
                
                daySchedule.classes.push({
                    id: `C${day.slice(0,2)}${i+1}`,
                    module: module,
                    code: `${this.state.currentStudent?.program.slice(0,2) || 'IT'}${Math.floor(Math.random() * 1000)}`,
                    lecturer: lecturer,
                    time: `${startHour}:00 - ${startHour + 1}:30`,
                    room: `${building.name}, Room ${Math.floor(Math.random() * 400) + 100}`,
                    building: building,
                    type: ['Lecture', 'Lab', 'Tutorial'][i % 3],
                    status: this.getClassStatus(day, startHour)
                });
            }
            
            schedule.push(daySchedule);
        });
        
        return schedule;
    }

    getRandomModule() {
        const program = this.state.currentStudent?.program || 'IT';
        const programKey = program.includes('IT') ? 'IT' : 
                         program.includes('Engineering') ? 'ENG' : 
                         program.includes('Business') ? 'BUS' : 'HEALTH';
        const modules = this.modules[programKey];
        return modules[Math.floor(Math.random() * modules.length)];
    }

    getRandomLecturer(module) {
        const matching = this.lecturers.filter(l => l.module === module);
        return matching.length > 0 ? matching[0] : this.lecturers[0];
    }

    getRandomBuilding() {
        return this.buildings[Math.floor(Math.random() * this.buildings.length)];
    }

    getClassStatus(day, hour) {
        const now = new Date();
        const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' });
        const currentHour = now.getHours();
        
        if (day !== currentDay) return 'upcoming';
        if (currentHour >= hour && currentHour < hour + 2) return 'current';
        if (currentHour >= hour + 2) return 'completed';
        return 'upcoming';
    }

    getNextDate(dayName) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const today = new Date();
        const currentDay = today.getDay();
        const targetDay = days.indexOf(dayName);
        
        let diff = targetDay - currentDay;
        if (diff < 0) diff += 7;
        
        const nextDate = new Date(today);
        nextDate.setDate(today.getDate() + diff);
        return nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    renderTodaySchedule() {
        const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
        const todaySchedule = this.state.schedule.find(s => s.day === today);
        
        if (!todaySchedule || todaySchedule.classes.length === 0) {
            this.elements.classesContainer.innerHTML = `
                <div class="text-center p-8 bg-gray-50 rounded-2xl">
                    <i class="fas fa-calendar-times text-4xl text-gray-300 mb-4"></i>
                    <p class="text-gray-600">No classes scheduled for today</p>
                    <p class="text-sm text-gray-500 mt-2">Enjoy your free time!</p>
                </div>
            `;
            return;
        }

        // Update current class
        const currentClass = todaySchedule.classes.find(c => c.status === 'current');
        if (currentClass) {
            this.updateCurrentClassCard(currentClass);
        }

        // Render upcoming classes
        this.elements.classesContainer.innerHTML = todaySchedule.classes
            .filter(c => c.status !== 'current')
            .map(cls => this.renderClassCard(cls))
            .join('');
    }

    updateCurrentClassCard(cls) {
        document.getElementById('current-class-name').textContent = cls.module;
        document.getElementById('current-class-time').textContent = cls.time;
        document.getElementById('current-class-room').textContent = cls.room;
        document.getElementById('current-professor').textContent = cls.lecturer.name;
        
        // Update join button
        document.querySelector('.join-btn').innerHTML = `
            <i class="fas fa-video mr-1"></i> 
            ${cls.type === 'Lab' ? 'Join Lab' : 'Join Class'}
        `;
    }

    renderClassCard(cls) {
        const statusColors = {
            upcoming: 'status-upcoming',
            completed: 'status-completed',
            current: 'status-current'
        };
        
        const statusIcons = {
            upcoming: 'fa-clock',
            completed: 'fa-check-circle',
            current: 'fa-play-circle'
        };
        
        return `
            <div class="neumorphism p-4 rounded-2xl border-l-4 border-${cls.status} hover:shadow-md transition">
                <div class="flex justify-between items-start mb-2">
                    <div>
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${cls.status}/10 text-${cls.status}">
                            <i class="fas ${statusIcons[cls.status]} mr-1"></i>
                            ${cls.status.toUpperCase()}
                        </span>
                        <span class="ml-2 px-2 py-1 bg-gray-100 rounded text-xs">${cls.type}</span>
                    </div>
                    <div class="text-right">
                        <div class="text-sm font-medium text-gray-800">${cls.time}</div>
                        <div class="text-xs text-gray-500">${cls.code}</div>
                    </div>
                </div>
                <h4 class="font-bold text-gray-800 mb-1">${cls.module}</h4>
                <div class="flex items-center justify-between">
                    <div class="flex items-center">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${cls.lecturer.avatar}&backgroundColor=${cls.building.color.replace('#', '')}" 
                             alt="${cls.lecturer.name}" class="w-6 h-6 rounded-full border">
                        <span class="ml-2 text-sm text-gray-600">${cls.lecturer.name}</span>
                    </div>
                    <div class="text-right">
                        <div class="flex items-center text-sm text-gray-500">
                            <i class="fas fa-map-marker-alt mr-1"></i>
                            ${cls.building.name}
                        </div>
                    </div>
                </div>
                ${cls.status === 'upcoming' ? `
                <div class="mt-3 pt-3 border-t border-gray-100">
                    <button class="w-full py-2 bg-cput-light text-cput-blue rounded-lg text-sm font-medium hover:bg-cput-blue hover:text-white transition"
                            onclick="app.setReminder('${cls.id}')">
                        <i class="far fa-bell mr-1"></i> Set Reminder (15 min before)
                    </button>
                </div>
                ` : ''}
            </div>
        `;
    }

    updateQuickStats() {
        const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
        const todaySchedule = this.state.schedule.find(s => s.day === today);
        
        if (todaySchedule) {
            document.getElementById('total-classes').textContent = todaySchedule.classes.length;
            
            // Calculate next class time
            const upcoming = todaySchedule.classes.filter(c => c.status === 'upcoming');
            if (upcoming.length > 0) {
                const nextTime = upcoming[0].time.split(' - ')[0];
                document.getElementById('next-class').textContent = nextTime;
            }
        }
    }

    showNotification(message, type = 'info') {
        const toast = this.elements.notificationToast;
        const title = document.getElementById('toast-title');
        const msg = document.getElementById('toast-message');
        
        // Set colors based on type
        const colors = {
            success: '#10B981',
            error: '#EF4444',
            warning: '#F59E0B',
            info: '#3B82F6'
        };
        
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        
        toast.style.borderLeft = `4px solid ${colors[type]}`;
        title.innerHTML = `<i class="fas ${icons[type]} mr-2"></i> ${type.charAt(0).toUpperCase() + type.slice(1)}`;
        msg.textContent = message;
        
        // Show toast
        toast.classList.remove('translate-x-full');
        
        // Auto hide
        setTimeout(() => {
            toast.classList.add('translate-x-full');
        }, 3000);
    }

    showLoading(show) {
        if (show) {
            this.elements.loadingOverlay.classList.remove('hidden');
        } else {
            this.elements.loadingOverlay.classList.add('hidden');
        }
    }

    handleLogout() {
        if (confirm('Are you sure you want to logout?')) {
            this.state.isLoggedIn = false;
            this.state.currentStudent = null;
            localStorage.removeItem('cput_student');
            
            this.elements.appScreen.classList.add('hidden');
            this.elements.loginScreen.classList.remove('hidden');
            
            // Clear inputs
            this.elements.studentId.value = '';
            this.elements.studentPin.value = '';
            
            this.showNotification('Logged out successfully', 'info');
        }
    }

    handleNavigation(event) {
        const btn = event.currentTarget;
        document.querySelectorAll('.nav-btn').forEach(b => {
            b.classList.remove('active', 'bg-cput-blue', 'text-white');
            b.classList.add('bg-gray-100', 'text-gray-700');
        });
        
        btn.classList.remove('bg-gray-100', 'text-gray-700');
        btn.classList.add('active', 'bg-cput-blue', 'text-white');
        
        const view = btn.textContent.toLowerCase();
        this.showNotification(`Switched to ${view} view`, 'info');
    }

    loadFromStorage() {
        const saved = localStorage.getItem('cput_student');
        if (saved) {
            try {
                const student = JSON.parse(saved);
                this.elements.studentId.value = student.id;
                // Auto-login (for demo purposes)
                setTimeout(() => this.handleLogin(), 1000);
            } catch (e) {
                console.error('Failed to load saved data:', e);
            }
        }
    }

    checkOnlineStatus() {
        this.state.isOnline = navigator.onLine;
        const statusEl = document.getElementById('connection-status');
        
        if (this.state.isOnline) {
            statusEl.innerHTML = '<i class="fas fa-wifi"></i> Online';
            statusEl.style.color = '#10B981';
        } else {
            statusEl.innerHTML = '<i class="fas fa-wifi-slash"></i> Offline';
            statusEl.style.color = '#EF4444';
            this.showNotification('Working offline. Some features limited.', 'warning');
        }
    }

    startRealTimeUpdates() {
        // Update class status every minute
        setInterval(() => {
            if (this.state.isLoggedIn) {
                this.renderTodaySchedule();
                this.updateQuickStats();
            }
        }, 60000);
        
        // Check online status
        window.addEventListener('online', () => {
            this.state.isOnline = true;
            this.checkOnlineStatus();
            this.showNotification('Back online! Syncing data...', 'success');
        });
        
        window.addEventListener('offline', () => {
            this.state.isOnline = false;
            this.checkOnlineStatus();
        });
    }

    // Public methods for button clicks
    setReminder(classId) {
        this.showNotification('Reminder set! You\'ll be notified 15 minutes before class.', 'success');
    }
}

// Initialize app
window.app = new CPUTSmartSchedule();