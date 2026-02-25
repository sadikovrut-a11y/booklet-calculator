// App.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [bookletType, setBookletType] = useState('staple');
  const [formData, setFormData] = useState({
    quantity: 100,
    pages: 4,
    size: 'А4',
    coverPaper: '',
    coverPrint: '4+4',
    coverLamination: 'Без ламинации',
    blockPaper: '',
    blockPrint: '4+4',
    blockLamination: 'Без ламинации'
  });

  const [papers, setPapers] = useState([]);
  const [sizes, setSizes] = useState(['А6', 'А5', 'А4']);
  const [printTypes, setPrintTypes] = useState(['4+0', '4+4']);
  const [laminationTypes, setLaminationTypes] = useState([
    'Без ламинации',
    'Матовая 30мкм',
    'Глянцевая 30мкм',
    'Софттач 30мкм'
  ]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPapers();
  }, []);

  const fetchPapers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/papers');
      setPapers(response.data);
      // Устанавливаем значения по умолчанию
      if (response.data.length > 0) {
        setFormData(prev => ({
          ...prev,
          coverPaper: response.data[0].coverName,
          blockPaper: response.data[0].blockName
        }));
      }
    } catch (error) {
      console.error('Error fetching papers:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const calculatePrice = async () => {
    if (formData.pages % 4 !== 0) {
      setError('Количество страниц должно быть кратно 4');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/calculate/staple', formData);
      setResult(response.data);
    } catch (error) {
      setError(error.response?.data?.error || 'Ошибка расчета');
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Калькулятор буклетов</h1>
      </header>

      <div className="container">
        <div className="booklet-type">
          <label>Тип буклета:</label>
          <select value={bookletType} onChange={(e) => setBookletType(e.target.value)}>
            <option value="staple">На скрепке</option>
            <option value="metalSpring">На металлической пружине</option>
            <option value="plasticSpring">На пластиковой пружине</option>
            <option value="bolts">На полиграфических болтах</option>
            <option value="euro">Евробуклет</option>
            <option value="abstract">Автореферат</option>
          </select>
        </div>

        <div className="main-params">
          <div className="input-group">
            <label>Тираж:</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleInputChange}
              min="1"
            />
          </div>

          <div className="input-group">
            <label>Количество страниц (без обложки):</label>
            <input
              type="number"
              name="pages"
              value={formData.pages}
              onChange={handleInputChange}
              min="4"
              step="4"
            />
          </div>

          <div className="input-group">
            <label>Размер буклета:</label>
            <select name="size" value={formData.size} onChange={handleInputChange}>
              {sizes.map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="cover-section">
          <h3>Обложка</h3>
          <div className="input-group">
            <label>Бумага:</label>
            <select name="coverPaper" value={formData.coverPaper} onChange={handleInputChange}>
              {papers.filter(p => p.coverName && p.coverName !== '-').map(paper => (
                <option key={paper.coverName} value={paper.coverName}>
                  {paper.coverName}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Печать:</label>
            <select name="coverPrint" value={formData.coverPrint} onChange={handleInputChange}>
              {printTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Ламинация:</label>
            <select name="coverLamination" value={formData.coverLamination} onChange={handleInputChange}>
              {laminationTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="block-section">
          <h3>Блок</h3>
          <div className="input-group">
            <label>Бумага:</label>
            <select name="blockPaper" value={formData.blockPaper} onChange={handleInputChange}>
              {papers.filter(p => p.blockName && p.blockName !== '-').map(paper => (
                <option key={paper.blockName} value={paper.blockName}>
                  {paper.blockName}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Печать:</label>
            <select name="blockPrint" value={formData.blockPrint} onChange={handleInputChange}>
              {printTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Ламинация:</label>
            <select name="blockLamination" value={formData.blockLamination} onChange={handleInputChange}>
              {laminationTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        <button className="calculate-btn" onClick={calculatePrice}>
          Рассчитать стоимость
        </button>

        {result && (
          <div className="result">
            <h3>Результат расчета:</h3>
            <div className="result-item">
              <span>Цена одного буклета:</span>
              <strong>{result.costPerBooklet} руб.</strong>
            </div>
            <div className="result-item">
              <span>Стоимость тиража:</span>
              <strong>{result.totalCost} руб.</strong>
            </div>
            
            <div className="details">
              <h4>Детализация:</h4>
              <p>Бумага: {result.details.paperCost} руб.</p>
              <p>Печать: {result.details.printCost} руб.</p>
              <p>Ламинация: {result.details.laminationCost} руб.</p>
              <p>Сборка: {result.details.assemblyCost} руб.</p>
              <p>Листов обложки: {result.details.coverSheets}</p>
              <p>Листов блока: {result.details.blockSheets}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;