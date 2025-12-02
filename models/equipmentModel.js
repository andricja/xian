import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const Equipment = sequelize.define("Equipment", {
  name: { type: DataTypes.STRING, allowNull: false },
  type: DataTypes.STRING,
  owner: DataTypes.STRING,
  status: { type: DataTypes.STRING, defaultValue: "available" }, // available, rented, maintenance
  location: DataTypes.STRING,
  lastMaintenance: DataTypes.DATE,
  nextMaintenance: DataTypes.DATE,
  pricePerDay: { type: DataTypes.DECIMAL(10,2), defaultValue: 0.00 },
  imageUrl: { type: DataTypes.STRING, allowNull: true }
});

export default Equipment;
