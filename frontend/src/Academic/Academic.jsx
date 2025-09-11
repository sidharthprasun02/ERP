import "./Academic.css";

import Hero from "./Hero";
import TimeTable from "./TimeTable";
import Assignment from "./assignment";
import Syllabus from "./Syllabus";
import Attendance from "./Attendance";
const Academic = () => {
  return (
    <div className="academic-container">
      <Hero />
      <TimeTable />
       <Attendance />
      <Assignment />
     
      <Syllabus />
    </div>
  );
};

export default Academic;
