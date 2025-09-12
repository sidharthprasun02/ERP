import "./Exam.css";

import AdmitCard from "./AdmitCard";
import Results from "./Results";
import ExamApply from "./ExamApply";

function Exam() {
  return (
    <div className="exam-page">
      <Results />
      <AdmitCard />
      <ExamApply />
    </div>
  );
}

export default Exam;
