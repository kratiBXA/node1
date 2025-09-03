// console.log("Hello, World!");

// setTimeout(() => {
//     console.log("This message is delayed by 2 seconds");
// }, 5000);   



// const [,,action,...args] = process.argv;

// console.log(action);

// function addTask(){
   
// }

// function getTasks(){
//     console.log("Getting tasks...");
//      //1. title -pending/completed
//     //if user said node app.js list
// }


import fs from 'fs';
// console.log(process.argv);

const filePath = 'todo.json';

function readTasks() {
    if (!fs.existsSync(filePath)) return [];
    const data = fs.readFileSync(filePath);
    return JSON.parse(data);
}

function writeTasks(tasks) {
    fs.writeFileSync(filePath, JSON.stringify(tasks, null, 2));
}


const [,,action, ...args] = process.argv;



// console.log(action, args);
// console.log(args);

function addTask(title) {
     const tasks = readTasks();
    const newTask = {
        id: tasks.length ? tasks[tasks.length - 1].id + 1 : 1,
        title,
        completed: false
    };
    tasks.push(newTask);
    writeTasks(tasks);
    console.log("Task added:", newTask);
}


function getTasks(status='all') {
    const tasks = readTasks();
    let filtered = tasks;

    if (status === 'completed') {
        filtered = tasks.filter(task => task.completed);
    } else if (status === 'pending') {
        filtered = tasks.filter(task => !task.completed);
    }

    if (filtered.length === 0) {
        console.log("No tasks found.");
    } else {
        filtered.forEach(task => {
            console.log(`[${task.completed ? '✔' : ' '}] (${task.id}) ${task.title}`);
        });
    }
}

function markComplete(id) {
    const tasks = readTasks();
    const index = tasks.findIndex(task => task.id === id);
    if (index === -1) {
        console.log(`Task with ID ${id} not found.`);
        return;
    }
    tasks[index].completed = true;
    writeTasks(tasks);
    console.log(`Task ${id} marked as completed.`);
}


function deleteTask(id) {
    let tasks = readTasks();
    const initialLength = tasks.length;
    tasks = tasks.filter(task => task.id !== id);

    if (tasks.length === initialLength) {
        console.log(`Task with ID ${id} not found.`);
    } else {
        writeTasks(tasks);
        console.log(`Task ${id} deleted.`);
    }
}


switch (action) {
    case 'add':
        addTask(args.join(' '));
        break;
    case 'get':
        getTasks(args[0]); 
        break;
    case 'complete':
        markComplete(parseInt(args[0]));
        break;
    case 'delete':
        deleteTask(parseInt(args[0]));
        break;
    default:
        console.log("Usage:");
        console.log("  node app.js add \"Task Title\"");
        console.log("  node app.js get [all|completed|pending]");
        console.log("  node app.js complete <taskId>");
        console.log("  node app.js delete <taskId>");
        break;
}