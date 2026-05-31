import { supabase } from "../utils/supabase/client";
import {
  TaskListElement,
  TaskListLink,
  darkThemeToggleElement,
  taskFormElement,
  logoutButtonElement,
  authCardElement,
  todoCardElement,
  authFormElement,
  authEmailElement,
  authPasswordElement,
  authSubmitBtnElement,
  authAlertElement,
  tabLoginElement,
  tabSignupElement,
} from "./elements";
import { InitListeners } from "./types";
import {
  addTask,
  deleteTask,
  editTask,
  initTaskList,
  toggleDarkMode,
  toggleTask,
} from "./utils";

let authMode: "login" | "signup" = "login";

// In-place Editing activator (UUID version)
const enterEditMode = (id: string, spanElement: HTMLElement) => {
  const valueContent = spanElement.parentElement;
  if (!valueContent) return;

  const originalValue = spanElement.textContent?.trim() || "";
  
  const input = document.createElement("input");
  input.type = "text";
  input.className = "TaskList__valueInput";
  input.value = originalValue;
  input.setAttribute("data-id", id);
  
  valueContent.innerHTML = "";
  valueContent.appendChild(input);
  
  // Highlight and focus the input field
  input.focus();
  input.select();
  
  let isDone = false;
  
  const saveChange = () => {
    if (isDone) return;
    isDone = true;
    editTask(id, input.value);
  };
  
  const cancelChange = () => {
    if (isDone) return;
    isDone = true;
    initTaskList();
  };
  
  input.addEventListener("blur", saveChange);
  
  input.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      saveChange();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelChange();
    }
  });
};

// Main Global Event Listeners Binder
export const initListeners: InitListeners = () => {
  // 1. Supabase Authentication State Change Observer
  supabase.auth.onAuthStateChange(async (event, session) => {
    if (session) {
      // User is logged in: Show tasks view, hide login view
      if (authCardElement) authCardElement.style.display = "none";
      if (todoCardElement) todoCardElement.style.display = "flex";
      if (logoutButtonElement) logoutButtonElement.style.display = "flex";
      
      // Load current cloud tasks
      await initTaskList();
    } else {
      // User is logged out: Show login view, hide tasks view
      if (authCardElement) authCardElement.style.display = "block";
      if (todoCardElement) todoCardElement.style.display = "none";
      if (logoutButtonElement) logoutButtonElement.style.display = "none";
    }
  });

  // 2. Auth Tab Switches
  tabLoginElement?.addEventListener("click", () => {
    authMode = "login";
    tabLoginElement.classList.add("AuthTabs__btn--active");
    tabSignupElement?.classList.remove("AuthTabs__btn--active");
    if (authSubmitBtnElement) authSubmitBtnElement.textContent = "دخول";
    if (authAlertElement) authAlertElement.style.display = "none";
  });

  tabSignupElement?.addEventListener("click", () => {
    authMode = "signup";
    tabSignupElement.classList.add("AuthTabs__btn--active");
    tabLoginElement?.classList.remove("AuthTabs__btn--active");
    if (authSubmitBtnElement) authSubmitBtnElement.textContent = "إنشاء حساب";
    if (authAlertElement) authAlertElement.style.display = "none";
  });

  // 3. Auth Form Submit (SignUp & SignIn)
  authFormElement?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!authEmailElement || !authPasswordElement || !authSubmitBtnElement || !authAlertElement) return;

    const email = authEmailElement.value.trim();
    const password = authPasswordElement.value.trim();

    authAlertElement.style.display = "none";
    authSubmitBtnElement.disabled = true;
    authSubmitBtnElement.textContent = authMode === "login" ? "جاري الدخول..." : "جاري التسجيل...";

    try {
      if (authMode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error, data } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user && data.session === null) {
          authAlertElement.className = "AuthForm__alert AuthForm__alert--success";
          authAlertElement.textContent = "تم التسجيل بنجاح! يرجى التحقق من بريدك الإلكتروني لتأكيد الحساب.";
          authAlertElement.style.display = "block";
          authSubmitBtnElement.disabled = false;
          authSubmitBtnElement.textContent = "إنشاء حساب";
          return;
        }
      }
    } catch (err: any) {
      authAlertElement.className = "AuthForm__alert AuthForm__alert--error";
      authAlertElement.textContent = "خطأ: " + (err.message || "فشلت العملية");
      authAlertElement.style.display = "block";
      authSubmitBtnElement.disabled = false;
      authSubmitBtnElement.textContent = authMode === "login" ? "دخول" : "إنشاء حساب";
    }
  });

  // 4. Logout Button Click
  logoutButtonElement?.addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      alert("فشل تسجيل الخروج: " + error.message);
    }
  });

  // 5. Dark Mode Toggle Click
  darkThemeToggleElement?.addEventListener("click", toggleDarkMode);

  // 6. Submit Task Form
  if (taskFormElement) {
    taskFormElement.addEventListener("submit", addTask);
  }

  // 7. Filter Completed Tasks toggle link
  TaskListLink?.addEventListener("click", () => {
    TaskListElement?.classList.toggle("TaskList__list--hideCompleted");
    TaskListLink?.classList.toggle("TaskList__link--isActive");
  });

  // 8. Event Delegation on TaskListElement Clicks
  TaskListElement?.addEventListener("click", (e: Event) => {
    const target = e.target as HTMLElement;

    // Checkbox Click
    const checkbox = target.closest(".TaskList__checkbox") as HTMLElement;
    if (checkbox) {
      const id = checkbox.getAttribute("data-id") ?? "";
      const completed = checkbox.getAttribute("data-completed") === "true";
      if (id) {
        toggleTask(id, completed);
      }
      return;
    }

    // Delete Button Click
    const deleteBtn = target.closest(".TaskList__actionBtn--delete") as HTMLElement;
    if (deleteBtn) {
      const id = deleteBtn.getAttribute("data-id") ?? "";
      if (id) {
        deleteTask(id);
      }
      return;
    }

    // Edit Button Click
    const editBtn = target.closest(".TaskList__actionBtn--edit") as HTMLElement;
    if (editBtn) {
      const id = editBtn.getAttribute("data-id") ?? "";
      const li = editBtn.closest("li");
      const spanValue = li?.querySelector(".TaskList__value") as HTMLElement;
      if (id && spanValue) {
        enterEditMode(id, spanValue);
      }
      return;
    }
  });

  // 9. Event Delegation for Double Click to Edit Task
  TaskListElement?.addEventListener("dblclick", (e: Event) => {
    const target = e.target as HTMLElement;
    const spanValue = target.closest(".TaskList__value") as HTMLElement;
    if (spanValue) {
      const id = spanValue.getAttribute("data-id") ?? "";
      if (id) {
        enterEditMode(id, spanValue);
      }
    }
  });

  // 10. A11y: Toggle Task Completion with focused Keyboard Enter / Space
  TaskListElement?.addEventListener("keydown", (e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const checkbox = target.closest(".TaskList__checkbox") as HTMLElement;
    if (checkbox && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      const id = checkbox.getAttribute("data-id") ?? "";
      const completed = checkbox.getAttribute("data-completed") === "true";
      if (id) {
        toggleTask(id, completed);
      }
    }
  });
};
