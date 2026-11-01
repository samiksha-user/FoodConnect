import prisma from "../DB/db.config.mjs";

// CREATE
export const createFoodItem = async (req, res) => {
  try {
    const foodItem = await prisma.foodItem.create({
      data: req.body,
    });
    res.status(201).json(foodItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// READ ALL
export const getFoodItems = async (req, res) => {
  try {
    const foodItems = await prisma.foodItem.findMany();
    res.json(foodItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// READ ONE
export const getFoodItem = async (req, res) => {
  try {
    const foodItem = await prisma.foodItem.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!foodItem) {
      return res.status(404).json({ message: "FoodItem not found" });
    }
    res.json(foodItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE
export const updateFoodItem = async (req, res) => {
  try {
    const foodItem = await prisma.foodItem.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    res.json(foodItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE
export const deleteFoodItem = async (req, res) => {
  try {
    await prisma.foodItem.delete({
      where: { id: Number(req.params.id) },
    });
    res.json({ message: "FoodItem deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
