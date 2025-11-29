// Global State
let currentTasks = [];
const SAMPLE_DATA = [
    { id: 1, title: "Critical Server Update", due_date: "2023-10-01", importance: 10, estimated_hours: 5, dependencies: [] },
    { id: 2, title: "Update Logo", due_date: "2025-12-01", importance: 3, estimated_hours: 1, dependencies: [] },
    { id: 3, title: "Client Report", due_date: "2025-11-30", importance: 8, estimated_hours: 3, dependencies: [1] }
];

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    resetData();
    
    // Slider listener
    const slider = document.getElementById('inp-imp');
    const valDisplay = document.getElementById('imp-val');
    slider.oninput = function() { valDisplay.innerHTML = this.value; }
});

// --- Data Handling ---

function resetData() {
    document.getElementById('jsonInput').value = JSON.stringify(SAMPLE_DATA, null, 4);
}

function addToJson() {
    const title = document.getElementById('inp-title').value;
    const date = document.getElementById('inp-date').value;
    const hours = document.getElementById('inp-hours').value;
    const imp = document.getElementById('inp-imp').value;

    if(!title) { alert("Please enter a title"); return; }

    const newTask = {
        id: Date.now(), // Random unique ID
        title: title,
        due_date: date,
        importance: parseInt(imp),
        estimated_hours: parseFloat(hours || 1),
        dependencies: []
    };

    try {
        // Read current JSON, append, write back
        const currentJson = document.getElementById('jsonInput').value;
        const tasks = JSON.parse(currentJson || "[]");
        tasks.push(newTask);
        document.getElementById('jsonInput').value = JSON.stringify(tasks, null, 4);
        
        // UI Feedback
        const btn = document.querySelector('button[onclick="addToJson()"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Added!';
        btn.classList.replace('bg-gray-800', 'bg-green-600');
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.classList.replace('bg-green-600', 'bg-gray-800');
            // Clear inputs
            document.getElementById('inp-title').value = '';
        }, 1000);

    } catch (e) {
        alert("Invalid JSON in text area. Resetting.");
        resetData();
    }
}

// --- API Interaction ---

async function analyzeTasks() {
    const jsonStr = document.getElementById('jsonInput').value;
    const strategy = document.getElementById('strategy').value;
    const errorMsg = document.getElementById('errorMsg');
    const resultsArea = document.getElementById('resultsArea');
    const loading = document.getElementById('loading');
    const matrixArea = document.getElementById('matrixArea');

    // Reset UI
    errorMsg.classList.add('hidden');
    resultsArea.innerHTML = ''; 
    resultsArea.classList.add('hidden');
    matrixArea.classList.add('hidden');
    loading.classList.remove('hidden');

    try {
        const tasks = JSON.parse(jsonStr);

        // API Call
        const response = await fetch('http://127.0.0.1:8000/api/tasks/analyze/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tasks: tasks, strategy: strategy })
        });

        if (!response.ok) throw new Error("Could not connect to backend.");
        
        const sortedTasks = await response.json();
        currentTasks = sortedTasks; // Save for view switching

        loading.classList.add('hidden');
        
        // Restore current view
        const isMatrix = document.getElementById('btn-matrix').classList.contains('bg-white');
        if(isMatrix) {
            matrixArea.classList.remove('hidden');
            renderMatrix(sortedTasks);
        } else {
            resultsArea.classList.remove('hidden');
            renderTasks(sortedTasks);
        }

    } catch (e) {
        console.error(e);
        loading.classList.add('hidden');
        resultsArea.classList.remove('hidden');
        errorMsg.innerHTML = `<i class="fa-solid fa-circle-exclamation mr-2"></i> ${e.message || "Invalid JSON format"}`;
        errorMsg.classList.remove('hidden');
    }
}

// --- Rendering Logic ---

function renderTasks(tasks) {
    const container = document.getElementById('resultsArea');
    document.getElementById('taskCount').innerText = `${tasks.length} tasks`;
    container.innerHTML = '';

    tasks.forEach((task, index) => {
        const score = task.priority_score;
        let borderClass = 'border-l-4 border-gray-300';
        let badgeColor = 'bg-gray-100 text-gray-800';
        let icon = 'fa-check';

        if (score > 20) { 
            borderClass = 'border-l-4 border-red-500'; 
            badgeColor = 'bg-red-100 text-red-800';
            icon = 'fa-fire';
        } else if (score > 10) { 
            borderClass = 'border-l-4 border-yellow-500';
            badgeColor = 'bg-yellow-100 text-yellow-800';
            icon = 'fa-clock';
        } else if (score < 0) {
            borderClass = 'border-l-4 border-black';
            badgeColor = 'bg-black text-white';
            icon = 'fa-ban';
        }

        const html = `
            <div class="task-card bg-white p-5 rounded-lg shadow-sm border border-gray-100 ${borderClass} flex flex-col sm:flex-row justify-between items-start gap-4">
                <div class="flex-1">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="text-xs font-bold text-gray-400">#${index + 1}</span>
                        <h3 class="font-bold text-lg text-gray-800">${task.title}</h3>
                        ${score < 0 ? '<span class="text-xs bg-red-600 text-white px-2 py-0.5 rounded">BLOCKED</span>' : ''}
                    </div>
                    
                    <div class="flex flex-wrap gap-3 text-sm text-gray-500 mt-2">
                        <span class="flex items-center"><i class="fa-regular fa-calendar mr-1"></i> ${task.due_date || 'No Date'}</span>
                        <span class="flex items-center"><i class="fa-solid fa-hourglass-half mr-1"></i> ${task.estimated_hours}h</span>
                        <span class="flex items-center"><i class="fa-solid fa-star mr-1"></i> Imp: ${task.importance}</span>
                    </div>

                    <div class="mt-3 text-sm font-medium text-blue-600 bg-blue-50 inline-block px-3 py-1 rounded-full">
                        💡 ${task.explanation}
                    </div>
                </div>

                <div class="text-right min-w-[80px]">
                    <div class="text-3xl font-bold text-gray-700 leading-none">${score.toFixed(1)}</div>
                    <div class="text-[10px] text-gray-400 uppercase tracking-wide font-semibold mt-1">Priority Score</div>
                </div>
            </div>
        `;
        container.innerHTML += html;
    });
}

function renderMatrix(tasks) {
    // Clear quadrants
    ['q1', 'q2', 'q3', 'q4'].forEach(id => document.getElementById(id+'-tasks').innerHTML = '');

    tasks.forEach(task => {
        // Simple logic for quadrant placement
        // In a real app, you might match this exactly to backend logic
        const isUrgent = task.priority_score > 8; 
        const isImportant = task.importance >= 6;

        let targetId = 'q4';
        if (isUrgent && isImportant) targetId = 'q1';
        else if (!isUrgent && isImportant) targetId = 'q2';
        else if (isUrgent && !isImportant) targetId = 'q3';

        const html = `
            <div class="bg-white p-3 rounded shadow-sm border border-gray-100 mb-2 hover:shadow-md transition cursor-default">
                <div class="font-semibold text-gray-800 text-sm">${task.title}</div>
                <div class="flex justify-between items-center mt-2">
                    <span class="text-xs text-gray-400">${task.due_date || 'No Date'}</span>
                    <span class="text-xs font-bold bg-gray-100 px-1.5 rounded text-gray-600">${task.priority_score.toFixed(0)}</span>
                </div>
            </div>
        `;
        document.getElementById(targetId+'-tasks').innerHTML += html;
    });
}

// --- UI Toggles ---

function switchTab(tab) {
    const manualArea = document.getElementById('manual-input-area');
    const jsonArea = document.getElementById('json-input-area');
    const tabMan = document.getElementById('tab-manual');
    const tabJson = document.getElementById('tab-json');

    if(tab === 'manual') {
        manualArea.classList.remove('hidden');
        jsonArea.classList.add('hidden');
        
        tabMan.classList.add('text-blue-600', 'bg-blue-50', 'border-blue-600');
        tabMan.classList.remove('text-gray-500', 'hover:text-gray-700');
        
        tabJson.classList.remove('text-blue-600', 'bg-blue-50', 'border-blue-600');
        tabJson.classList.add('text-gray-500', 'hover:text-gray-700');
    } else {
        manualArea.classList.add('hidden');
        jsonArea.classList.remove('hidden');

        tabJson.classList.add('text-blue-600', 'bg-blue-50', 'border-blue-600');
        tabJson.classList.remove('text-gray-500', 'hover:text-gray-700');

        tabMan.classList.remove('text-blue-600', 'bg-blue-50', 'border-blue-600');
        tabMan.classList.add('text-gray-500', 'hover:text-gray-700');
    }
}

function toggleView(view) {
    const btnList = document.getElementById('btn-list');
    const btnMatrix = document.getElementById('btn-matrix');
    const resultsArea = document.getElementById('resultsArea');
    const matrixArea = document.getElementById('matrixArea');

    if (view === 'list') {
        resultsArea.classList.remove('hidden');
        matrixArea.classList.add('hidden');

        btnList.classList.add('bg-white', 'text-gray-800', 'shadow-sm');
        btnList.classList.remove('text-gray-500');
        
        btnMatrix.classList.remove('bg-white', 'text-gray-800', 'shadow-sm');
        btnMatrix.classList.add('text-gray-500');
    } else {
        resultsArea.classList.add('hidden');
        matrixArea.classList.remove('hidden');

        btnMatrix.classList.add('bg-white', 'text-gray-800', 'shadow-sm');
        btnMatrix.classList.remove('text-gray-500');
        
        btnList.classList.remove('bg-white', 'text-gray-800', 'shadow-sm');
        btnList.classList.add('text-gray-500');

        if(currentTasks.length > 0) renderMatrix(currentTasks);
    }
}