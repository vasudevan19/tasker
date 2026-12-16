import { useEffect, useRef, useState } from "react";
import TaskActionModal from "./TaskActionModal";
import axios from "axios";
import type {
  TaskCompleteResponse,
  TaskGroup,
  TaskListProps,
  TaskListResponse,
} from "../../types/TaskTypes";
import MakeRequest from "../../types/MakeRequest";
import { toast } from "react-toastify";
import ActionIcon from "../ActionIcon";

const TaskList = ({
  setShowEditModal,
  dataChanged,
  setDataChanged,
  setEditTaskId,
  dateRange,
  setLoading,
}: TaskListProps) => {
  const [taskList, setTaskList] = useState<TaskGroup[]>([]);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<number | null>(null);
  const [isCompleted, setIsCompleted] = useState<Record<number, boolean>>({});

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setActiveTaskId(null);
      }
    }

    if (activeTaskId) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [activeTaskId]);

  useEffect(() => {
    let cancelled = false;

    const loadTasks = async () => {
      try {
        const response = await MakeRequest<TaskListResponse>({
          method: "get",
          url: `/tasks?date_range=${encodeURIComponent(dateRange?.join(",") ?? "")}`,
        });

        if (cancelled || response.status !== 200) return;

        const { tasks } = response.data;
        setTaskList(tasks);

        const completedMap: Record<number, boolean> = {};
        tasks.forEach((group) => {
          group.tasks.forEach((task) => {
            completedMap[task.id] = task.is_completed;
          });
        });
        setIsCompleted(completedMap);
      } catch (err) {
        if (cancelled) return;

        if (axios.isAxiosError(err)) {
          console.error(err.response?.data);
          toast.error(err.response?.data);
        } else {
          console.error("common error", err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadTasks();

    return () => {
      cancelled = true;
    };
  }, [dataChanged, dateRange, setLoading]);

  const handleActionMenu = (id: number) => {
    setActiveTaskId(activeTaskId === id ? null : id);
    setDataChanged(false);
  };

  const handleTaskCompleted = async (
    e: React.ChangeEvent<HTMLInputElement>,
    id: number,
  ) => {
    setIsCompleted((prev) => ({ ...prev, [id]: e.target.checked ?? false }));
    const taskCompletedReq = {
      method: "patch",
      url: `/task/status/${id}`,
      data: {
        is_completed: e.target.checked,
      },
    };
    try {
      const response =
        await MakeRequest<TaskCompleteResponse>(taskCompletedReq);

      if (response && response.status === 200) {
        const { message } = response.data;
        toast.success(message);
        setDataChanged((prev) => !prev);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response) {
          const completedError = err.response.data.errors?.is_completed;
          if (err.response.status === 422 && completedError) {
            toast.error(completedError);
          }
          toast.error(err.response.data);
        }
      } else {
        console.error("common error", err);
      }
    }
  };

  return (
    <>
      {taskList.length > 0 ? (
        taskList.map((group) => (
          <div key={group.date} className="mb-6">
            <p className="bg-olive-500 inline-block text-sm text-white px-2 mb-1 rounded-md">
              {new Date(group.date).toLocaleDateString()}
            </p>

            <div className="flex flex-row gap-1.5 w-full flex-wrap">
            {group.tasks.map((task) => (
                <div
                  className="bg-olive-300 text-olive-950 border-olive-950 flex gap-2 p-2 h-[50px] lg:h-[70px] lg:px-4 mb-3 shadow-md shadow-olive-200 rounded-2xl w-[300px]"
                  key={task.id}
                >
                  <div>
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-olive-950"
                      onChange={(e) => handleTaskCompleted(e, task.id)}
                      checked={!!isCompleted[task.id]}
                    />
                  </div>
                  <div className="flex w-full justify-between">
                    <div
                      className="text-sm"
                      dangerouslySetInnerHTML={{ __html: task.task }}
                    />
                    <div>
                      {/* <img
                      src={threeDotsIcon}
                      alt="icon"
                      className="min-w-[24px] max-w-[24px]"
                      onClick={() => handleActionMenu(task.id)}
                    /> */}
                      <ActionIcon onSelect={() => handleActionMenu(task.id)} />
                      <div className="relative" ref={modalRef}>
                        {activeTaskId === task.id && (
                          <TaskActionModal
                            setShowEditModal={setShowEditModal}
                            setDataChanged={setDataChanged}
                            taskId={task.id}
                            setEditTaskId={setEditTaskId}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
            ))}
            </div>
          </div>
        ))
      ) : (
        <p className="text-center text-gray-500 mt-5">No data found</p>
      )}
    </>
  );
};

export default TaskList;
