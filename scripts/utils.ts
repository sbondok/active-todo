import { supabase } from "../utils/supabase/client";
import {
  AppElement,
  TaskListElement,
  inputElement,
  progressFillElement,
  progressTextElement,
  dueDateInputElement,
} from "./elements";
import {
  Task,
  ToggleDarkMode,
  UpdateProgress,
  RenderTaskList,
  RenderEmptyState,
} from "./types";

// XSS Sanitizer Helper
export const escapeHTML = (str: string): string => {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

// Elegant Arabic Date Formatter
export const formatDate = (dateStr: string): string => {
  try {
    const date = new Date(dateStr);
    return date.toLocaleString("ar-EG", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch (e) {
    return dateStr;
  }
};

// Dark Mode Toggle
export const toggleDarkMode: ToggleDarkMode = () => {
  if (!AppElement) return;
  AppElement.classList.toggle("App--isDark");
  localStorage.setItem("darkModeFlag", AppElement.classList.contains("App--isDark").toString());
};

// Real-time Progress Bar Calculation
export const updateProgress: UpdateProgress = (tasks) => {
  if (!progressFillElement || !progressTextElement) return;
  
  const total = tasks.length;
  const completed = tasks.filter((t) => t.is_completed).length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressFillElement.style.width = `${percentage}%`;
  progressTextElement.textContent = `${completed} من ${total} مهام مكتملة (${percentage}%)`;
};

// HTML Renderer for Task List
export const renderTaskList: RenderTaskList = (tasks) => {
  if (!TaskListElement) return;
  
  let taskListHTML = "";

  tasks.forEach((task) => {
    const formattedDate = task.due_date ? formatDate(task.due_date) : "";
    
    taskListHTML += `
    <li class="TaskList__taskContent${task.is_completed ? " TaskList__taskContent--isActive" : ""}" data-id="${task.id}">
      <div class="TaskList__checkbox" tabindex="0" role="button" aria-label="تحديد المهمة كمكتملة" data-id="${task.id}" data-completed="${task.is_completed}">
        <svg class="TaskList__checkboxIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <div class="TaskList__valueContent">
        <span class="TaskList__value" tabindex="0" title="انقر مزدوجاً للتعديل" data-id="${task.id}">
          ${escapeHTML(task.value)}
        </span>
        ${task.due_date ? `
        <span class="TaskList__dueDate" title="تاريخ الاستحقاق والتنبيه">
          <svg class="TaskList__clockIcon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" width="12" height="12">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          ${formattedDate}
        </span>` : ""}
      </div>
      <div class="TaskList__actions">
        <button class="TaskList__actionBtn TaskList__actionBtn--edit" data-id="${task.id}" aria-label="تعديل المهمة">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button class="TaskList__actionBtn TaskList__actionBtn--delete" data-id="${task.id}" aria-label="حذف المهمة">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </li>`;
  });

  TaskListElement.innerHTML = taskListHTML;
  if (inputElement) {
    inputElement.value = "";
  }
  if (dueDateInputElement) {
    dueDateInputElement.value = "";
  }
};

// Render Empty List View
export const renderEmptyState: RenderEmptyState = () => {
  if (!TaskListElement) return;
  TaskListElement.innerHTML = `
    <li class="EmptyList">
      <svg class="EmptyList__img" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
      <p class="EmptyList__text">قائمة المهام فارغة تماماً</p>
      <p class="EmptyList__subtext">أضف مهمتك الأولى بالأعلى للبدء في التخطيط ليومك!</p>
    </li>`;
};

// Fetch Todos from Supabase DB
export const fetchTodos = async (): Promise<Task[]> => {
  const { data, error } = await supabase
    .from("todos")
    .select("*")
    .order("created_at", { ascending: true });
    
  if (error) {
    console.error("Error fetching todos:", error);
    return [];
  }
  return data || [];
};

// Fetch, render, and update progress bar
export const initTaskList = async () => {
  const tasks = await fetchTodos();
  if (tasks && tasks.length) {
    renderTaskList(tasks);
  } else {
    renderEmptyState();
  }
  updateProgress(tasks);
};

// Add Task to Supabase DB
export const addTask = async (e: Event) => {
  e.preventDefault();
  if (!inputElement) return;
  
  const taskValue = inputElement.value.trim();
  const dueDate = dueDateInputElement?.value || null;
  
  if (!taskValue) return;

  const { error } = await supabase
    .from("todos")
    .insert({
      value: taskValue,
      due_date: dueDate,
      is_completed: false,
    });

  if (error) {
    alert("عذراً، فشل إضافة المهمة: " + error.message);
    return;
  }

  await initTaskList();
};

// Delete Task from Supabase DB
export const deleteTask = async (id: string) => {
  const answer = confirm("هل أنت متأكد من رغبتك في حذف هذه المهمة؟");
  if (!answer) return;

  const { error } = await supabase
    .from("todos")
    .delete()
    .eq("id", id);

  if (error) {
    alert("فشل حذف المهمة: " + error.message);
    return;
  }

  await initTaskList();
};

// Toggle Task Completion State in Supabase DB
export const toggleTask = async (id: string, isCompleted: boolean) => {
  const { error } = await supabase
    .from("todos")
    .update({ is_completed: !isCompleted })
    .eq("id", id);

  if (error) {
    alert("فشل تحديث حالة المهمة: " + error.message);
    return;
  }

  await initTaskList();
};

// Edit Task in Supabase DB
export const editTask = async (id: string, value: string) => {
  const trimmedValue = value.trim();
  
  if (!trimmedValue) {
    await deleteTask(id);
    return;
  }

  const { error } = await supabase
    .from("todos")
    .update({ value: trimmedValue })
    .eq("id", id);

  if (error) {
    alert("فشل تعديل المهمة: " + error.message);
    return;
  }

  await initTaskList();
};

// Startup Theme Logic
export const initDataOnStartup = () => {
  const isDarkMode = localStorage.getItem("darkModeFlag") === "true";
  if (isDarkMode && AppElement) {
    AppElement.classList.add("App--isDark");
  }
};
