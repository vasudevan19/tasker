import { Editor, type EditorTextChangeEvent } from "primereact/editor";
import { useEffect, useState } from "react";
import axios from "axios";
import type { EditTaskProps, FetchTaskResponse, UpdateTaskResponse } from "../../types/TaskTypes";
import MakeRequest from "../../types/MakeRequest";
import { toast } from "react-toastify";

const EditTask = ({
  setShowEditModal,
  setDataChanged,
  editTaskId,
}: EditTaskProps) => {
  const [updateTask, setUpdateTask] = useState<string>("");
  const TEXT_MAX_LIMIT = 350;

  useEffect(() => {
    let cancelled = false;

    const fetchSingleTask = async () => {
      try {
        const response = await MakeRequest<FetchTaskResponse>({
          url: `/task/${editTaskId}`,
          method: "get",
        });

        if (!cancelled && response.status == 200) {
          setUpdateTask(response.data.task.task);
        }
      } catch (err) {
        if (cancelled) return;

        if (axios.isAxiosError(err) && err.response) {
          toast.error(err.response.data);
        } else {
          console.error("common error", err);
        }
      }
    };

    if (editTaskId !== null) {
      void fetchSingleTask();
    }

    return () => {
      cancelled = true;
    };
  }, [editTaskId]);

  const updateTaskFunc = async (text: string) => {
    const updateTaskReq = {
        method: "put",
        url: `/task/${editTaskId}`,
        data: {
          task: text,
        },
      }
    try {
      const response = await MakeRequest<UpdateTaskResponse>(updateTaskReq);

      if (response.status == 200) {
        const { message } = response.data;
        toast.success(message);
        setDataChanged(true);
        setShowEditModal(false);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response && err.response.status === 422) {
          const { task } = err.response.data.errors;
          toast.error(task);
        }
      } else {
        toast.error("An error occured");
        console.error("common error", err);
      }
    }
  };

  const handleTextValue = (e: EditorTextChangeEvent) => {
    if (e.textValue.length >= TEXT_MAX_LIMIT) {
      console.log("The value must be below 350 characters");
      return;
    } else {
      setUpdateTask(e.htmlValue || "");
    }
  };

  const handleUpdate = () => {
    updateTaskFunc(updateTask);
  };

  return (
    <div
      className="fixed top-0 w-full h-full bg-black/35 flex justify-center items-center animate-[overlay-fade-in_150ms_ease-out]"
      onClick={() => setShowEditModal(false)}
    >
      <div
        className="bg-white p-3 mx-2 rounded shadow-2xl animate-[modal-pop-in_200ms_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between font-semibold">
          <p className=" text-xl text-olive-800">Edit Task</p>
        </div>
        <div className=" my-2">
          <Editor
            style={{ height: "200px", maxWidth: "700px", borderColor: "#e8e8e3" }}
            value={updateTask || ""}
            onTextChange={(e) => handleTextValue(e)}
          />
        </div>
        <div className="flex gap-3 justify-end text-sm">
          <button
            onClick={() => setShowEditModal(false)}
            className="cursor-pointer px-3 md:px-4 md:py-1 hover:bg-olive-400 hover:text-white border rounded border-olive-400"
          >
            Cancel
          </button>
          <button
            className="bg-olive-500 hover:bg-olive-600 px-3 md:px-5 md:py-1 cursor-pointer rounded-sm text-white"
            onClick={handleUpdate}
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditTask;
