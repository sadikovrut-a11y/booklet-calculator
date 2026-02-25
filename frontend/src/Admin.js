// Admin.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Admin.css';

function Admin() {
  const [papers, setPapers] = useState([]);
  const [printPrices, setPrintPrices] = useState([]);
  const [laminations, setLaminations] = useState([]);
  const [assembly, setAssembly] = useState({});
  const [activeTab, setActiveTab] = useState('papers');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const papersRes = await axios.get('http://localhost:5000/api/papers');
      const printRes = await axios.get('http://localhost:5000/api/print-prices');
      const lamRes = await axios.get('http://localhost:5000/api/laminations');
      const assemblyRes = await axios.get('http://localhost:5000/api/assembly');
      
      setPapers(papersRes.data);
      setPrintPrices(printRes.data);
      setLaminations(lamRes.data);
      setAssembly(assemblyRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handlePaperChange = (id, field, value) => {
    setPapers(papers.map(p => 
      p._id === id ? { ...p, [field]: value } : p
    ));
  };

  const savePaper = async (paper) => {
    try {
      if (paper._id) {
        await axios.put(`http://localhost:5000/api/papers/${paper._id}`, paper);
      } else {
        await axios.post('http://localhost:5000/api/papers', paper);
      }
      fetchData();
    } catch (error) {
      console.error('Error saving paper:', error);
    }
  };

  const deletePaper = async (id) => {
    if (window.confirm('Удалить этот вид бумаги?')) {
      try {
        await axios.delete(`http://localhost:5000/api/papers/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting paper:', error);
      }
    }
  };

  const addPaper = () => {
    setPapers([...papers, {
      coverName: '',
      blockName: '',
      pricePaper: 0,
      a3: 0,
      a4: 0,
      isColor: false
    }]);
  };

  return (
    <div className="Admin">
      <h1>Админ панель</h1>
      
      <div className="tabs">
        <button onClick={() => setActiveTab('papers')}>Бумага</button>
        <button onClick={() => setActiveTab('print')}>Цены печати</button>
        <button onClick={() => setActiveTab('lamination')}>Ламинация</button>
        <button onClick={() => setActiveTab('assembly')}>Сборка</button>
      </div>

      {activeTab === 'papers' && (
        <div className="papers-tab">
          <h2>Виды бумаги</h2>
          <table>
            <thead>
              <tr>
                <th>Обложка</th>
                <th>Блок</th>
                <th>Цена</th>
                <th>А3</th>
                <th>А4</th>
                <th>Цветная</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {papers.map(paper => (
                <tr key={paper._id || paper.tempId}>
                  <td>
                    <input
                      type="text"
                      value={paper.coverName}
                      onChange={(e) => handlePaperChange(paper._id, 'coverName', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      value={paper.blockName}
                      onChange={(e) => handlePaperChange(paper._id, 'blockName', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={paper.pricePaper}
                      onChange={(e) => handlePaperChange(paper._id, 'pricePaper', parseFloat(e.target.value))}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={paper.a3}
                      onChange={(e) => handlePaperChange(paper._id, 'a3', parseFloat(e.target.value))}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={paper.a4}
                      onChange={(e) => handlePaperChange(paper._id, 'a4', parseFloat(e.target.value))}
                    />
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={paper.isColor}
                      onChange={(e) => handlePaperChange(paper._id, 'isColor', e.target.checked)}
                    />
                  </td>
                  <td>
                    <button onClick={() => savePaper(paper)}>💾</button>
                    <button onClick={() => deletePaper(paper._id)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={addPaper} className="add-btn">+ Добавить бумагу</button>
        </div>
      )}

      {/* Аналогичные табы для printPrices, laminations, assembly */}
    </div>
  );
}

export default Admin;