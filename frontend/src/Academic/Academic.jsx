import "./Academic.css";

import Hero from "./Hero";
import TimeTable from "./TimeTable";
import Assignment from "./assignment";
import Syllabus from "./Syllabus";
const Academic = () => {
  return (
    <div className="academic-container">
      <Hero />
      <TimeTable />
      <Assignment />
      <Syllabus />
    </div>
  );
};

export default Academic;
