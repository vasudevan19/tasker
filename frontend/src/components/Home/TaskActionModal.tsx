import axios from "axios";
import type {
  DeleteTaskResponse,
  TaskActionModalProps,
} from "../../types/TaskTypes";
import MakeRequest from "../../types/MakeRequest";
import { toast } from "react-toastify";

const TaskActionModal = ({
  setShowEditModal,
  setDataChanged,
  taskId,
  setEditTaskId,
}: TaskActionModalProps) => {
  const handleEditClick = () => {
    setEditTaskId(taskId);
    setShowEditModal(true);
  };

  const handleTaskdelete = async () => {
    const deleteReqObj = {
      method: "delete",
      url: `/task/${taskId}`,
    };
    try {
      const response = await MakeRequest<DeleteTaskResponse>(deleteReqObj);
      if (response?.status == 200) {
        const { message } = response.data;
        toast.success(message);
        setDataChanged(true);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data);
      } else {
        console.error("common error", err);
      }
    }
  };
  return (
    <div className="absolute bg-olive-200 text-olive-500 font-semibold rounded-sm top-[-1px] right-2 text-[13px] text-center px-4 py-2">
      <ul className="list-none">
        <li
          className="hover:text-olive-800 hover:bg-olive-300 px-2 rounded"
          onMouseDown={handleEditClick}
        >
          Edit
        </li>
        <li
          className="hover:text-olive-800 hover:bg-olive-300 px-2 rounded"
          onMouseDown={handleTaskdelete}
        >
          Delete
        </li>
      </ul>
    </div>
  );
};

export default TaskActionModal;
