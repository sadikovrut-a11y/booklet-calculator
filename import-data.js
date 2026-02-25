const mongoose = require('mongoose');
require('dotenv').config();

// Подключение к MongoDB
mongoose.connect(process.env.MONGODB_URI);

// Модели
const Paper = mongoose.model('Paper', new mongoose.Schema({
  coverName: String,
  blockName: String,
  pricePaper: Number,
  a3: Number,
  a4: Number,
  isColor: Boolean
}));

// Данные из вашего Excel (пример)
const papersData = [
  { coverName: '100', blockName: '100', pricePaper: 20, a3: 3, a4: 1.5, isColor: true },
  { coverName: '120', blockName: '120', pricePaper: 29, a3: 13, a4: 7, isColor: true },
  { coverName: '160', blockName: '160', pricePaper: 40, a3: 0, a4: 0, isColor: true },
  { coverName: '200', blockName: '200', pricePaper: 55, a3: 0, a4: 0, isColor: false },
  { coverName: '250', blockName: '250', pricePaper: 60, a3: 0, a4: 0, isColor: false },
  { coverName: 'Синтетика - 160', blockName: 'Синтетика - 160', pricePaper: 99, a3: 0, a4: 0, isColor: false },
  { coverName: 'Крафт - 160', blockName: 'Крафт - 160', pricePaper: 33, a3: 0, a4: 0, isColor: false }
  // Добавьте остальные строки из Excel
];

async function importData() {
  try {
    await Paper.deleteMany({});
    await Paper.insertMany(papersData);
    console.log('Данные успешно импортированы');
    process.exit(0);
  } catch (error) {
    console.error('Ошибка импорта:', error);
    process.exit(1);
  }
}

importData();