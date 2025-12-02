import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const Booking = sequelize.define("Booking", {
  equipmentId: { type: DataTypes.INTEGER, allowNull: false },
  renterName: DataTypes.STRING,
  startDate: DataTypes.DATEONLY,
  endDate: DataTypes.DATEONLY,
  status: { type: DataTypes.STRING, defaultValue: "booked" }, // booked, active, completed, cancelled
});

export default Booking;
