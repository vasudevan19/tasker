import { useState } from "react";
import AddTaskButton from "../../components/Home/AddTaskButton";
import AddTask from "./AddTask";
import TaskList from "../../components/Home/TaskList";
import EditTask from "./EditTask";
import FloatingVoiceAssistant from "../../components/Home/FloatingVoiceAssistant";
import {
  DatePickerInput,
  type DatesRangeValue,
  type DateValue,
} from "@mantine/dates";
import useDebounce from "../../hooks/useDebounce";
import Threedots from "../../utils/Threedots";

const Home = () => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [text, setText] = useState<string>("");
  const [dataChanged, setDataChanged] = useState<boolean>(false);
  const [editTaskId, setEditTaskId] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState<
    DatesRangeValue<DateValue> | undefined
  >();
  const [loading, setLoading] = useState<boolean>(false);
  const debounce = useDebounce({ value: dateRange });
  // console.log(debounce);

  const handleDateRangeChange = (value: DatesRangeValue<DateValue>) => {
    setDateRange(value);
    setLoading(true);
  };

  return (
    <>
      <div className="flex justify-end items-center me-2 md:me-5 fixed top-10 gap-5 mt-8 right-0">
        <DatePickerInput
          type="range"
          clearable
          placeholder="Select Filter Range"
          valueFormat="DD/MM/YYYY"
          value={dateRange}
          onChange={handleDateRangeChange}
          className="border-1 border-olive-500 rounded-sm w-[150px] md:w-[230px]"
        />
        <AddTaskButton
          setShowModal={setShowModal}
          // setDataChanged={setDataChanged}
        />
      </div>
      <div className="">
        {showModal && (
          <AddTask
            setShowModal={setShowModal}
            text={text}
            setText={setText}
            setDataChanged={setDataChanged}
          />
        )}
      </div>
      <div className="p-1 lg:mx-6 mt-8">
        {loading ? (
          <Threedots />
        ) : (
          <TaskList
            setShowEditModal={setShowEditModal}
            dataChanged={dataChanged}
            setDataChanged={setDataChanged}
            setEditTaskId={setEditTaskId}
            dateRange={debounce}
            setLoading={setLoading}

          />
        )}
      </div>
      {showEditModal && (
        <EditTask
          setShowEditModal={setShowEditModal}
          setDataChanged={setDataChanged}
          editTaskId={editTaskId}
        />
      )}
      <FloatingVoiceAssistant setDataChanged={setDataChanged} />
    </>
  );
};

export default Home;
