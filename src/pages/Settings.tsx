import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadSettings, saveSettings, AppSettings } from '../utils/storage';
import './Settings.css';

export default function Settings() {
  const navigate = useNavigate();
  const [blueAvg, setBlueAvg] = useState('3.5');
  const [redAvg, setRedAvg] = useState('5.0');

  useEffect(() => {
    const settings = loadSettings();
    setBlueAvg(settings.blueDefaultAvgGrid.toString());
    setRedAvg(settings.redDefaultAvgGrid.toString());
  }, []);

  const handleSave = () => {
    const settings: AppSettings = {
      blueDefaultAvgGrid: parseFloat(blueAvg) || 3.5,
      redDefaultAvgGrid: parseFloat(redAvg) || 5.0,
    };
    saveSettings(settings);
    alert('设置已保存！');
    navigate('/');
  };

  return (
    <div className="settings">
      <div className="header">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← 返回
        </button>
        <h2>⚙️ 设置</h2>
        <div style={{ width: 60 }}></div>
      </div>

      <div className="settings-content">
        <div className="section">
          <h3>默认均格设置</h3>
          <p className="desc">蓝色和红色均格留空时，将自动使用以下默认值</p>

          <div className="input-row">
            <label>蓝色均格</label>
            <input
              type="number"
              step="0.01"
              value={blueAvg}
              onChange={e => setBlueAvg(e.target.value)}
            />
          </div>

          <div className="input-row">
            <label>红色均格</label>
            <input
              type="number"
              step="0.01"
              value={redAvg}
              onChange={e => setRedAvg(e.target.value)}
            />
          </div>
        </div>

        <button className="save-btn" onClick={handleSave}>
          保存设置
        </button>
      </div>
    </div>
  );
}
