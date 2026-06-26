// To-Do App JavaScript

class ToDoApp {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.initializeElements();
        this.loadTasks();
        this.attachEventListeners();
        this.render();
    }

    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.taskDate = document.getElementById('taskDate');
        this.taskTime = document.getElementById('taskTime');
        this.taskAMPM = document.getElementById('taskAMPM');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.emptyMessage = document.getElementById('emptyMessage');
        this.clearBtn = document.getElementById('clearBtn');
        this.clearAllBtn = document.getElementById('clearAllBtn');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.totalCount = document.getElementById('totalCount');
        this.activeCount = document.getElementById('activeCount');
        this.completedCount = document.getElementById('completedCount');
    }

    attachEventListeners() {
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        this.clearBtn.addEventListener('click', () => this.clearCompleted());
        this.clearAllBtn.addEventListener('click', () => this.clearAll());
        
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        // Set today's date as default
        const today = new Date().toISOString().split('T')[0];
        this.taskDate.value = today;
    }

    addTask() {
        const text = this.taskInput.value.trim();
        
        if (text === '') {
            alert('Please enter a task!');
            return;
        }

        const task = {
            id: Date.now(),
            text: text,
            completed: false,
            date: this.taskDate.value,
            time: this.taskTime.value,
            ampm: this.taskAMPM.value,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.resetInput();
        this.render();
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.render();
    }

    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        const newText = prompt('Edit task:', task.text);
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            this.saveTasks();
            this.render();
        }
    }

    editDateTime(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        const newDate = prompt('Edit date (YYYY-MM-DD):', task.date);
        if (newDate === null) return;

        const newTime = prompt('Edit time (HH:MM):', task.time);
        if (newTime === null) return;

        const newAMPM = prompt('Enter AM or PM:', task.ampm || 'AM');
        if (newAMPM === null) return;

        task.date = newDate;
        task.time = newTime;
        task.ampm = newAMPM.toUpperCase();
        this.saveTasks();
        this.render();
    }

    clearCompleted() {
        this.tasks = this.tasks.filter(task => !task.completed);
        this.saveTasks();
        this.render();
    }

    clearAll() {
        if (confirm('Are you sure you want to delete all tasks?')) {
            this.tasks = [];
            this.saveTasks();
            this.render();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.render();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            default:
                return this.tasks;
        }
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const active = total - completed;

        this.totalCount.textContent = total;
        this.activeCount.textContent = active;
        this.completedCount.textContent = completed;
    }

    render() {
        this.taskList.innerHTML = '';
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            this.emptyMessage.style.display = 'block';
        } else {
            this.emptyMessage.style.display = 'none';
            filteredTasks.forEach(task => {
                const li = this.createTaskElement(task);
                this.taskList.appendChild(li);
            });
        }

        this.updateStats();
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        const timeWithAMPM = task.time ? `${task.time} ${task.ampm || 'AM'}` : '';
        const dateTimeStr = task.date || task.time ? 
            `<span class="task-datetime">📅 ${task.date || 'No date'} ${task.time ? '⏰ ' + timeWithAMPM : ''}</span>` 
            : '';

        li.innerHTML = `
            <div class="task-content">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                >
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                ${dateTimeStr}
            </div>
            <div class="task-actions">
                <button class="btn-edit" title="Edit task">✏️</button>
                <button class="btn-datetime" title="Edit date & time">🕐</button>
                <button class="btn-delete" title="Delete task">🗑️</button>
            </div>
        `;

        // Add event listeners
        const checkbox = li.querySelector('.task-checkbox');
        const editBtn = li.querySelector('.btn-edit');
        const dateTimeBtn = li.querySelector('.btn-datetime');
        const deleteBtn = li.querySelector('.btn-delete');

        checkbox.addEventListener('change', () => this.toggleComplete(task.id));
        editBtn.addEventListener('click', () => this.editTask(task.id));
        dateTimeBtn.addEventListener('click', () => this.editDateTime(task.id));
        deleteBtn.addEventListener('click', () => this.deleteTask(task.id));

        return li;
    }

    resetInput() {
        this.taskInput.value = '';
        this.taskTime.value = '';
        this.taskAMPM.value = 'AM';
        const today = new Date().toISOString().split('T')[0];
        this.taskDate.value = today;
        this.taskInput.focus();
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    loadTasks() {
        const stored = localStorage.getItem('tasks');
        this.tasks = stored ? JSON.parse(stored) : [];
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ToDoApp();
});
