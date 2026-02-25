// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Подключение к MongoDB
mongoose.connect('mongodb://localhost:27017/booklet_calculator', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Модели данных
const PaperSchema = new mongoose.Schema({
  coverName: String,
  blockName: String,
  pricePaper: Number,
  a3: Number,
  a4: Number,
  isColor: Boolean
});

const PrintPriceSchema = new mongoose.Schema({
  quantity: Number,
  fourPlusZero: Number,
  fourPlusFour: Number,
  onePlusZero: Number,
  onePlusOne: Number
});

const LaminationSchema = new mongoose.Schema({
  minQuantity: Number,
  maxQuantity: Number,
  without: Number,
  matte30: Number,
  glossy30: Number,
  softtouch30: Number
});

const AssemblySchema = new mongoose.Schema({
  type: String,
  price: Number
});

const Paper = mongoose.model('Paper', PaperSchema);
const PrintPrice = mongoose.model('PrintPrice', PrintPriceSchema);
const Lamination = mongoose.model('Lamination', LaminationSchema);
const Assembly = mongoose.model('Assembly', AssemblySchema);

// API Routes
app.get('/api/papers', async (req, res) => {
  const papers = await Paper.find();
  res.json(papers);
});

app.post('/api/papers', async (req, res) => {
  const paper = new Paper(req.body);
  await paper.save();
  res.json(paper);
});

app.put('/api/papers/:id', async (req, res) => {
  const paper = await Paper.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(paper);
});

app.delete('/api/papers/:id', async (req, res) => {
  await Paper.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// Аналогичные routes для printPrices, laminations, assembly

app.post('/api/calculate/staple', async (req, res) => {
  const {
    quantity,
    pages,
    size,
    coverPaper,
    coverPrint,
    coverLamination,
    blockPaper,
    blockPrint,
    blockLamination
  } = req.body;

  // Проверка кратности 4
  if (pages % 4 !== 0) {
    return res.status(400).json({ error: 'Количество страниц должно быть кратно 4' });
  }

  // Получаем данные из БД
  const papers = await Paper.find();
  const printPrices = await PrintPrice.find().sort('quantity');
  const laminations = await Lamination.find();
  const assembly = await Assembly.findOne({ type: 'staple' });

  // Коэффициент размера
  const sizeCoeff = {
    'А6': 0.25,
    'А5': 0.5,
    'А4': 1
  }[size] || 1;

  // Расчет печатных листов
  let coverSheets = 1; // Обложка всегда 1 лист
  let blockSheets = Math.ceil(pages / 4);

  // Если одинаковая бумага
  if (coverPaper === blockPaper) {
    blockSheets += coverSheets;
    coverSheets = 0;
  }

  // Применяем коэффициент размера
  coverSheets = Math.ceil(coverSheets * sizeCoeff);
  blockSheets = Math.ceil(blockSheets * sizeCoeff);

  // Общее количество бумаги
  const totalCoverSheets = coverSheets * quantity;
  const totalBlockSheets = blockSheets * quantity;

  // Расчет стоимости бумаги
  const coverPaperPrice = papers.find(p => p.coverName === coverPaper)?.pricePaper || 0;
  const blockPaperPrice = papers.find(p => p.blockName === blockPaper)?.pricePaper || 0;
  
  const paperCost = (totalCoverSheets * coverPaperPrice) + (totalBlockSheets * blockPaperPrice);

  // Расчет стоимости печати
  const printPrice = printPrices.find(p => quantity >= p.quantity) || printPrices[printPrices.length - 1];
  
  let coverPrintCost = 0;
  let blockPrintCost = 0;
  
  if (coverSheets > 0) {
    coverPrintCost = coverSheets * quantity * (coverPrint === '4+0' ? printPrice.fourPlusZero : printPrice.fourPlusFour);
  }
  
  if (blockSheets > 0) {
    blockPrintCost = blockSheets * quantity * (blockPrint === '4+0' ? printPrice.fourPlusZero : printPrice.fourPlusFour);
  }

  const printCost = coverPrintCost + blockPrintCost;

  // Расчет стоимости ламинации
  let coverLaminationSheets = coverSheets;
  let blockLaminationSheets = blockSheets;

  // Если одинаковая ламинация
  if (coverLamination === blockLamination && coverLamination !== 'Без ламинации') {
    blockLaminationSheets += coverLaminationSheets;
    coverLaminationSheets = 0;
  }

  const laminationPrice = laminations.find(l => 
    quantity >= l.minQuantity && quantity <= l.maxQuantity
  );

  let laminationCost = 0;
  
  if (coverLaminationSheets > 0) {
    const price = getLaminationPrice(coverLamination, laminationPrice);
    laminationCost += coverLaminationSheets * quantity * price;
  }
  
  if (blockLaminationSheets > 0) {
    const price = getLaminationPrice(blockLamination, laminationPrice);
    laminationCost += blockLaminationSheets * quantity * price;
  }

  // Стоимость сборки
  const assemblyCost = assembly ? assembly.price : 20;

  // Итоговый расчет
  const totalCost = paperCost + printCost + laminationCost + assemblyCost;
  const costPerBooklet = Math.round((totalCost / quantity) * 10) / 10;

  res.json({
    costPerBooklet,
    totalCost,
    details: {
      paperCost,
      printCost,
      laminationCost,
      assemblyCost,
      coverSheets: coverSheets * quantity,
      blockSheets: blockSheets * quantity
    }
  });
});

function getLaminationPrice(type, priceData) {
  switch(type) {
    case 'Матовая 30мкм': return priceData.matte30;
    case 'Глянцевая 30мкм': return priceData.glossy30;
    case 'Софттач 30мкм': return priceData.softtouch30;
    default: return 0;
  }
}

app.listen(5000, () => console.log('Server running on port 5000'));