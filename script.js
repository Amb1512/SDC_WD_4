    class TodoApp {
      constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.draggedTask = null;
        this.initElements();
        this.bindEvents();
        this.updateDisplay();
      }
      
      initElements() {
        this.addBtn = document.getElementById('add-btn');
        this.taskInput = document.getElementById('task-input');
        this.prioritySelect = document.getElementById('priority-select');
        this.dueDateInput = document.getElementById('due-date-input');
        this.searchInput = document.getElementById('search-input');
        this.taskList = document.getElementById('task-list');
        this.emptyState = document.getElementById('empty-state');
        this.clearAllBtn = document.getElementById('clear-all');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.totalTasksEl = document.getElementById('total-tasks');
        this.completedTasksEl = document.getElementById('completed-tasks');
        this.pendingTasksEl = document.getElementById('pending-tasks');
        this.progressFill = document.getElementById('progress-fill');
        this.progressText = document.getElementById('progress-text');
      }
      
      bindEvents() {
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') this.addTask();
        });
        this.searchInput.addEventListener('input', (e) => {
          this.searchQuery = e.target.value.toLowerCase();
          this.renderTasks();
        });
        this.clearAllBtn.addEventListener('click', () => this.clearCompleted());
        
        this.filterBtns.forEach(btn => {
          btn.addEventListener('click', (e) => {
            this.setFilter(e.target.dataset.filter);
          });
        });
      }
      
      addTask() {
        const taskText = this.taskInput.value.trim();
        if (taskText === '') return;
        
        const task = {
          id: Date.now(),
          text: taskText,
          completed: false,
          priority: this.prioritySelect.value,
          dueDate: this.dueDateInput.value || null,
          createdAt: new Date(),
          order: this.tasks.length
        };
        
        this.tasks.unshift(task);
        this.taskInput.value = '';
        this.dueDateInput.value = '';
        this.prioritySelect.value = 'low';
        this.updateDisplay();
        
        // Success feedback with enhanced animation
        this.addBtn.style.background = 'linear-gradient(135deg, #27ae60, #229954, #1e8449)';
        this.addBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
          this.addBtn.style.background = 'linear-gradient(135deg, #4CAF50, #45a049, #2e7d32)';
          this.addBtn.style.transform = 'scale(1)';
        }, 200);
      }
      
      toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
          task.completed = !task.completed;
          this.updateDisplay();
        }
      }
      
      editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
          const newText = prompt('Edit task:', task.text);
          if (newText && newText.trim() !== '') {
            task.text = newText.trim();
            this.updateDisplay();
          }
        }
      }
      
      deleteTask(id) {
        const taskEl = document.querySelector(`[data-id="${id}"]`);
        if (taskEl) {
          taskEl.style.animation = 'slideOut 0.3s ease forwards';
          setTimeout(() => {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.updateDisplay();
          }, 300);
        }
      }
      
      clearCompleted() {
        this.tasks = this.tasks.filter(t => !t.completed);
        this.updateDisplay();
      }
      
      setFilter(filter) {
        this.currentFilter = filter;
        this.filterBtns.forEach(btn => {
          btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.renderTasks();
      }
      
      getFilteredTasks() {
        let filtered = this.tasks;
        
        // Apply text search
        if (this.searchQuery) {
          filtered = filtered.filter(t => 
            t.text.toLowerCase().includes(this.searchQuery)
          );
        }
        
        // Apply filter
        switch (this.currentFilter) {
          case 'completed':
            filtered = filtered.filter(t => t.completed);
            break;
          case 'pending':
            filtered = filtered.filter(t => !t.completed);
            break;
          case 'overdue':
            filtered = filtered.filter(t => this.isOverdue(t));
            break;
          case 'high':
            filtered = filtered.filter(t => t.priority === 'high');
            break;
          default:
            // 'all' - no additional filtering
            break;
        }
        
        return filtered;
      }
      
      isOverdue(task) {
        if (!task.dueDate || task.completed) return false;
        const today = new Date();
        const dueDate = new Date(task.dueDate);
        return dueDate < today;
      }
      
      isDueSoon(task) {
        if (!task.dueDate || task.completed) return false;
        const today = new Date();
        const dueDate = new Date(task.dueDate);
        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 3 && diffDays >= 0;
      }
      
      formatDueDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const today = new Date();
        const diffTime = date - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Due today';
        if (diffDays === 1) return 'Due tomorrow';
        if (diffDays === -1) return 'Due yesterday';
        if (diffDays < -1) return `Overdue by ${Math.abs(diffDays)} days`;
        if (diffDays > 1) return `Due in ${diffDays} days`;
        
        return date.toLocaleDateString();
      }
      
      updateDisplay() {
        this.updateStats();
        this.updateProgress();
        this.renderTasks();
        this.updateEmptyState();
        this.updateClearButton();
      }
      
      updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;
        
        this.totalTasksEl.textContent = total;
        this.completedTasksEl.textContent = completed;
        this.pendingTasksEl.textContent = pending;
      }
      
      updateProgress() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
        
        this.progressFill.style.width = `${percentage}%`;
        this.progressText.textContent = `${percentage}% completed`;
      }
      
      renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        this.taskList.innerHTML = '';
        
        filteredTasks.forEach(task => {
          const li = document.createElement('li');
          li.className = `task-item ${task.completed ? 'completed' : ''} ${task.priority}-priority`;
          li.dataset.id = task.id;
          li.draggable = true;
          
          if (this.isOverdue(task)) {
            li.classList.add('overdue');
          }
          
          const dueDateHtml = task.dueDate ? 
            `<span class="due-date ${this.isOverdue(task) ? 'overdue' : this.isDueSoon(task) ? 'due-soon' : ''}">${this.formatDueDate(task.dueDate)}</span>` : '';
          
          li.innerHTML = `
            <div class="task-content">
              <div class="checkbox"></div>
              <div class="task-details">
                <div class="task-text">${this.escapeHtml(task.text)}</div>
                <div class="task-meta">
                  <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                  ${dueDateHtml}
                </div>
              </div>
            </div>
            <div class="task-actions">
              <button class="edit-btn">Edit</button>
              <button class="delete-btn">Delete</button>
            </div>
          `;
          
          const checkbox = li.querySelector('.checkbox');
          const editBtn = li.querySelector('.edit-btn');
          const deleteBtn = li.querySelector('.delete-btn');
          
          checkbox.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleTask(task.id);
          });
          
          editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.editTask(task.id);
          });
          
          deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteTask(task.id);
          });
          
          // Drag and drop events
          li.addEventListener('dragstart', (e) => {
            this.draggedTask = task;
            li.classList.add('dragging');
          });
          
          li.addEventListener('dragend', (e) => {
            li.classList.remove('dragging');
            this.draggedTask = null;
          });
          
          li.addEventListener('dragover', (e) => {
            e.preventDefault();
          });
          
          li.addEventListener('drop', (e) => {
            e.preventDefault();
            if (this.draggedTask && this.draggedTask.id !== task.id) {
              this.reorderTasks(this.draggedTask.id, task.id);
            }
          });
          
          this.taskList.appendChild(li);
        });
      }
      
      reorderTasks(draggedId, targetId) {
        const draggedIndex = this.tasks.findIndex(t => t.id === draggedId);
        const targetIndex = this.tasks.findIndex(t => t.id === targetId);
        
        if (draggedIndex !== -1 && targetIndex !== -1) {
          const draggedTask = this.tasks[draggedIndex];
          this.tasks.splice(draggedIndex, 1);
          this.tasks.splice(targetIndex, 0, draggedTask);
          this.updateDisplay();
        }
      }
      
      updateEmptyState() {
        const filteredTasks = this.getFilteredTasks();
        this.emptyState.style.display = filteredTasks.length === 0 ? 'block' : 'none';
      }
      
      updateClearButton() {
        const hasCompleted = this.tasks.some(t => t.completed);
        this.clearAllBtn.style.display = hasCompleted ? 'block' : 'none';
      }
      
      escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
      }
    }
    
    // Initialize the app
    document.addEventListener('DOMContentLoaded', () => {
      new TodoApp();
    });