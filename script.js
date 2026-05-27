0class TodoItem {
    constructor(id, text, minutes) {
        this.id = id;
        this.text = text;
        this.totalSeconds = minutes * 60;
        this.remainingSeconds = minutes * 60;
        this.isRunning = false;
        this.isCompleted = false;
        this.timerInterval = null;
    }

    startTimer() {
        if (this.isRunning || this.remainingSeconds <= 0) return;
        
        this.isRunning = true;
        this.timerInterval = setInterval(() => {
            this.remainingSeconds--;
            this.updateDisplay();

            if (this.remainingSeconds <= 0) {
                this.stopTimer();
                this.onTimeExpired?.();
            }
        }, 1000);
    }

    pauseTimer() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        clearInterval(this.timerInterval);
    }

    stopTimer() {
        this.isRunning = false;
        clearInterval(this.timerInterval);
        this.remainingSeconds = this.totalSeconds;
    }

    updateDisplay() {
        const display = document.getElementById(`timer-${this.id}`);
        if (display) {
            display.textContent = this.formatTime();
            
            if (this.remainingSeconds <= 60) {
                display.classList.add('warning');
            } else {
                display.classList.remove('warning');
            }
        }
    }

    formatTime() {
        const minutes = Math.floor(this.remainingSeconds / 60);
        const seconds = this.remainingSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}

class TodoList {
    constructor() {
        this.todos = [];
        this.todoId = 0;
        this.setupEventListeners();
        this.updateEmptyState();
    }

    setupEventListeners() {
        const addBtn = document.getElementById('addBtn');
        const taskInput = document.getElementById('taskInput');
        const timerInput = document.getElementById('timerInput');

        addBtn.addEventListener('click', () => this.addTodo());
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        timerInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });
    }

    addTodo() {
        const taskInput = document.getElementById('taskInput');
        const timerInput = document.getElementById('timerInput');
        
        const text = taskInput.value.trim();
        const minutes = parseInt(timerInput.value) || 5;

        if (!text) {
            alert('Please enter a task!');
            taskInput.focus();
            return;
        }

        const todo = new TodoItem(this.todoId++, text, minutes);
        todo.onTimeExpired = () => this.onTimeExpired(todo.id);
        
        this.todos.push(todo);
        this.render();

        taskInput.value = '';
        taskInput.focus();
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.isCompleted = !todo.isCompleted;
            if (todo.isCompleted) {
                todo.pauseTimer();
            }
            this.render();
        }
    }

    deleteTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.pauseTimer();
        }
        this.todos = this.todos.filter(t => t.id !== id);
        this.render();
    }

    toggleTimer(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            if (todo.isRunning) {
                todo.pauseTimer();
            } else {
                todo.startTimer();
            }
            this.render();
        }
    }

    resetTimer(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.stopTimer();
            this.render();
        }
    }

    onTimeExpired(id) {
        const todoItem = document.getElementById(`task-${id}`);
        if (todoItem) {
            todoItem.style.animation = 'pulse 0.5s ease-in-out 3';
        }
    }

    render() {
        const taskList = document.getElementById('taskList');
        taskList.innerHTML = '';

        this.todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `task-item ${todo.isCompleted ? 'completed' : ''}`;
            li.id = `task-${todo.id}`;

            li.innerHTML = `
                <input 
                    type="checkbox" 
                    class="checkbox" 
                    ${todo.isCompleted ? 'checked' : ''}
                    onchange="todoList.toggleTodo(${todo.id})"
                >
                <div class="task-content">
                    <span class="task-text">${this.escapeHtml(todo.text)}</span>
                    <div class="timer-section">
                        <div class="timer-display" id="timer-${todo.id}">
                            ${todo.formatTime()}
                        </div>
                        <button 
                            class="timer-btn" 
                            onclick="todoList.toggleTimer(${todo.id})"
                        >
                            ${todo.isRunning ? '⏸ Pause' : '▶ Start'}
                        </button>
                        <button 
                            class="timer-btn stop" 
                            onclick="todoList.resetTimer(${todo.id})"
                        >
                            ⟲ Reset
                        </button>
                    </div>
                </div>
                <button 
                    class="delete-btn" 
                    onclick="todoList.deleteTodo(${todo.id})"
                >
                    ✕ Delete
                </button>
            `;

            taskList.appendChild(li);
        });

        this.updateEmptyState();
    }

    updateEmptyState() {
        const emptyState = document.getElementById('emptyState');
        if (this.todos.length === 0) {
            emptyState.classList.add('show');
        } else {
            emptyState.classList.remove('show');
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

let todoList;
document.addEventListener('DOMContentLoaded', () => {
    todoList = new TodoList();
});
