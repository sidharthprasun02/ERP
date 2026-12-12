import "./Academic.css";

import TimeTable from "./TimeTable";
import Assignment from "./Assignment";
import Syllabus from "./Syllabus";
import Attendance from "./Attendance";
const Academic = () => {
  return (
    <div className="academic-container">
      <TimeTable />
       <Attendance />
      <Assignment />
     
      <Syllabus />
    </div>
  );
};

export default Academic;
