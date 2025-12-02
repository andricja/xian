import { Equipment } from "../models/equipmentModel.js";

export const equipmentPage = (req, res) => {
  res.render('equipment_list_new', { title: 'Equipment Listing' });
};

export const apiEquipmentList = async (req, res) => {
  try {
    const items = await Equipment.findAll({ order: [['id','DESC']] });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load equipment' });
  }
};

export const getEquipmentById = async (req, res) => {
  try {
    const id = req.params.id;
    const item = await Equipment.findByPk(id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load equipment' });
  }
};
