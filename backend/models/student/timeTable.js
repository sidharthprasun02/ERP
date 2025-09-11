const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const timeTableSchema = new Schema({
  periodOne: {
    type: String,
  },
  periodTwo: {
    type: String,
  },
  periodThree: {
    type: String,
  },
  periodFour: {
    type: String,
  },
  periodFive: {
    type: String,
  },
  periodSix: {
    type: String,
  },
});

const TimeTable = mongoose.model("TimeTable", timeTableSchema);

module.exports = TimeTable;
