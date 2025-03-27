class FitnessTracker {
    constructor() {
        this.currentStreak = 0;
        this.bestStreak = 0;
        this.workoutDates = new Set();
        this.lastWorkoutDate = null;

        this.initializeElements();
        this.loadData();
        this.updateDisplay();
        this.generateWeekCalendar();
        this.bindEvents();
    }

    initializeElements() {
        this.currentStreakEl = document.getElementById('currentStreak');
        this.bestStreakEl = document.getElementById('bestStreak');
        this.markCompleteBtn = document.getElementById('markCompleteBtn');
        this.lastWorkoutEl = document.getElementById('lastWorkout');
        this.weekCalendarEl = document.getElementById('weekCalendar');
        this.totalDaysEl = document.getElementById('totalDays');
        this.thisMonthEl = document.getElementById('thisMonth');
        this.resetBtn = document.getElementById('resetBtn');
    }

    bindEvents() {
        this.markCompleteBtn.addEventListener('click', () => {
            this.markTodayComplete();
        });

        this.resetBtn.addEventListener('click', () => {
            if (confirm('Are you sure? This will delete all your workout data!')) {
                this.resetAllData();
            }
        });
    }

    resetAllData() {
        this.currentStreak = 0;
        this.bestStreak = 0;
        this.workoutDates = new Set();
        this.lastWorkoutDate = null;

        localStorage.removeItem('fitnessTrackerData');

        this.markCompleteBtn.textContent = 'Mark as Complete';
        this.markCompleteBtn.classList.remove('completed');
        this.markCompleteBtn.disabled = false;

        this.updateDisplay();
        this.generateWeekCalendar();
    }

    markTodayComplete() {
        const today = this.getTodayString();

        if (this.workoutDates.has(today)) {
            return; // Already completed today
        }

        this.workoutDates.add(today);
        this.lastWorkoutDate = today;
        this.calculateStreak();
        this.updateDisplay();
        this.generateWeekCalendar();
        this.saveData();

        // Add celebration animation
        this.markCompleteBtn.classList.add('celebrating');
        setTimeout(() => {
            this.markCompleteBtn.classList.remove('celebrating');
        }, 600);

        // Update button state
        this.markCompleteBtn.textContent = '✓ Completed Today!';
        this.markCompleteBtn.classList.add('completed');
        this.markCompleteBtn.disabled = true;
    }

    calculateStreak() {
        const today = new Date();
        let streak = 0;
        let checkDate = new Date(today);

        // If today is not completed, check if yesterday was
        if (!this.workoutDates.has(this.dateToString(today))) {
            checkDate.setDate(checkDate.getDate() - 1);
        }

        // Check consecutive days backwards
        while (this.workoutDates.has(this.dateToString(checkDate))) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        }

        this.currentStreak = streak;

        // Update best streak if current is higher
        if (this.currentStreak > this.bestStreak) {
            this.bestStreak = this.currentStreak;
        }
    }

    updateDisplay() {
        this.currentStreakEl.textContent = this.currentStreak;
        this.bestStreakEl.textContent = this.bestStreak;
        this.totalDaysEl.textContent = this.workoutDates.size;
        this.thisMonthEl.textContent = this.getThisMonthCount();

        if (this.lastWorkoutDate) {
            const lastDate = new Date(this.lastWorkoutDate);
            this.lastWorkoutEl.textContent = `Last workout: ${lastDate.toLocaleDateString()}`;
        }

        // Check if today is already completed
        const today = this.getTodayString();
        if (this.workoutDates.has(today)) {
            this.markCompleteBtn.textContent = '✓ Completed Today!';
            this.markCompleteBtn.classList.add('completed');
            this.markCompleteBtn.disabled = true;
        }
    }

    getThisMonthCount() {
        const now = new Date();
        const currentMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');

        let count = 0;
        for (const dateStr of this.workoutDates) {
            if (dateStr.startsWith(currentMonth)) {
                count++;
            }
        }
        return count;
    }

    generateWeekCalendar() {
        this.weekCalendarEl.innerHTML = '';
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay()); // Start from Sunday

        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        for (let i = 0; i < 7; i++) {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + i);

            const dayEl = document.createElement('div');
            dayEl.className = 'day';

            const dateString = this.dateToString(date);
            const isToday = dateString === this.getTodayString();
            const isCompleted = this.workoutDates.has(dateString);

            if (isToday) {
                dayEl.classList.add('today');
            }

            if (isCompleted) {
                dayEl.classList.add('completed');
            }

            dayEl.innerHTML = `
                <span class="day-name">${dayNames[i]}</span>
                <span class="day-date">${date.getDate()}</span>
            `;

            this.weekCalendarEl.appendChild(dayEl);
        }
    }

    getTodayString() {
        return this.dateToString(new Date());
    }

    dateToString(date) {
        return date.toISOString().split('T')[0];
    }

    saveData() {
        const data = {
            currentStreak: this.currentStreak,
            bestStreak: this.bestStreak,
            workoutDates: Array.from(this.workoutDates),
            lastWorkoutDate: this.lastWorkoutDate
        };
        localStorage.setItem('fitnessTrackerData', JSON.stringify(data));
    }

    loadData() {
        const saved = localStorage.getItem('fitnessTrackerData');
        if (saved) {
            const data = JSON.parse(saved);
            this.currentStreak = data.currentStreak || 0;
            this.bestStreak = data.bestStreak || 0;
            this.workoutDates = new Set(data.workoutDates || []);
            this.lastWorkoutDate = data.lastWorkoutDate;

            // Recalculate streak in case days have passed
            this.calculateStreak();
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FitnessTracker();
});