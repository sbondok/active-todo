export type InitListeners = () => void;

export type Task = {
  id: string;
  user_id: string;
  value: string;
  is_completed: boolean;
  due_date?: string;
  created_at?: string;
};

export type ToggleDarkMode = () => void;
export type RenderTaskList = (tasks: Task[]) => void;
export type DeleteTask = (id: string) => Promise<void>;
export type AddTask = (e: Event) => Promise<void>;
export type EditTask = (id: string, value: string) => Promise<void>;
export type InitDataOnStartup = () => void;
export type RenderEmptyState = () => void;
export type InitTaskList = (tasks: Task[]) => void;
export type ToggleTask = (id: string, isCompleted: boolean) => Promise<void>;
export type UpdateProgress = (tasks: Task[]) => void;
