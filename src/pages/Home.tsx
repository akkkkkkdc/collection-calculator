import { useState, useEffect } from 'react';
import { calculatePlans, InputParams } from '../logic/calculator';
import { loadSettings, saveSettings, AppSettings } from '../utils/storage';
import './Home.css';

export default function Home() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);

  // 表单状态 - 默认空（placeholder作为提示）
  const [totalItems, setTotalItems] = useState('');
  const [gridMin, setGridMin] = useState('');
  const [gridMax, setGridMax] = useState('');
  const [wgTotalGrid, setWgTotalGrid] = useState('');
  const [wgAvgGrid, setWgAvgGrid] = useState('');
  const [blueCount, setBlueCount] = useState('');
  const [blueAvgGrid, setBlueAvgGrid] = useState('');
  const [purpleCount, setPurpleCount] = useState('');
  const [purpleAvgGrid, setPurpleAvgGrid] = useState('');
  const [goldCount, setGoldCount] = useState('');
  const [goldAvgGrid, setGoldAvgGrid] = useState('');
  const [redCount, setRedCount] = useState('');
  const [redAvgGrid, setRedAvgGrid] = useState('');

  // 结果状态
  const [strictPlans, setStrictPlans] = useState<any[]>([]);
  const [fallbackPlans, setFallbackPlans] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);

  useEffect(() => {
    setBlueAvgGrid(settings.blueDefaultAvgGrid.toString());
    setRedAvgGrid(settings.redDefaultAvgGrid.toString());
  }, [settings]);

  const handleClear = () => {
    setTotalItems('');
    setGridMin('');
    setGridMax('');
    setWgTotalGrid('');
    setWgAvgGrid('');
    setBlueCount('');
    setBlueAvgGrid(settings.blueDefaultAvgGrid.toString());
    setPurpleCount('');
    setPurpleAvgGrid('');
    setGoldCount('');
    setGoldAvgGrid('');
    setRedCount('');
    setRedAvgGrid(settings.redDefaultAvgGrid.toString());
    setStrictPlans([]);
    setFallbackPlans([]);
    setShowResults(false);
    setExpandedPlan(null);
  };

  const handleCalculate = () => {
    const params: InputParams = {
      totalItems: parseInt(totalItems) || 0,
      gridMin: parseInt(gridMin) || 0,
      gridMax: parseInt(gridMax) || 0,
      whiteGreen: {
        totalGrid: parseFloat(wgTotalGrid) || 0,
        avgGrid: parseFloat(wgAvgGrid) || 0,
      },
      blue: {
        count: parseInt(blueCount) || 0,
        avgGrid: parseFloat(blueAvgGrid) || settings.blueDefaultAvgGrid,
      },
      purple: {
        avgGrid: parseFloat(purpleAvgGrid) || 0,
      },
      gold: {
        avgGrid: parseFloat(goldAvgGrid) || 0,
      },
      red: {
        avgGrid: parseFloat(redAvgGrid) || settings.redDefaultAvgGrid,
      },
    };

    const result = calculatePlans(params);
    setStrictPlans(result.strict);
    setFallbackPlans(result.fallback);
    setShowResults(true);
    setExpandedPlan(null);
  };

  const handleSaveSettings = () => {
    const newSettings: AppSettings = {
      blueDefaultAvgGrid: parseFloat(blueAvgGrid) || 3.5,
      redDefaultAvgGrid: parseFloat(redAvgGrid) || 5.0,
    };
    saveSettings(newSettings);
    setSettings(newSettings);
    alert('默认值已保存！');
  };

  const formatPrice = (price: number) => {
    if (price >= 10000) return `${(price / 10000).toFixed(0)}万`;
    return price.toLocaleString();
  };

  const allPlans = [...strictPlans, ...fallbackPlans];
  const totalPlans = strictPlans.length + fallbackPlans.length;

  const renderPlanRow = (plan: any) => (
    <div key={plan.name}>
      <div
        className={`plan-row ${expandedPlan === plan.name ? 'expanded' : ''} ${plan.type === 'fallback' ? 'fallback-row' : ''}`}
        onClick={() => setExpandedPlan(expandedPlan === plan.name ? null : plan.name)}
      >
        <span className="plan-name">{plan.name}{plan.type === 'fallback' && <span className="fb-tag">备</span>}</span>
        <span>{plan.purple}</span>
        <span>{plan.gold}</span>
        <span>{plan.red}</span>
        <span>{plan.totalGrid}</span>
        <span>{formatPrice(plan.totalPrice)}</span>
      </div>
      {expandedPlan === plan.name && (
        <div className="plan-detail">
          <table>
            <thead>
              <tr>
                <th>颜色</th>
                <th>个数</th>
                <th>均格</th>
                <th>总格</th>
                <th>单价</th>
              </tr>
            </thead>
            <tbody>
              {plan.details.map((d: any) => (
                <tr key={d.color}>
                  <td>{d.color}</td>
                  <td>{d.count}</td>
                  <td>{d.avgGrid}</td>
                  <td>{d.totalGrid}</td>
                  <td>{d.unitPrice === 0 ? '-' : d.unitPrice >= 10000 ? `${d.unitPrice / 10000}万` : d.unitPrice.toLocaleString()}</td>
                </tr>
              ))}
              <tr className="total-row">
                <td>合计</td>
                <td>{plan.details.reduce((sum: number, d: any) => sum + d.count, 0)}</td>
                <td></td>
                <td>{plan.totalGrid}</td>
                <td>{formatPrice(plan.totalPrice)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div className="home">
      <div className="header">
        <h1>🎮 藏品推演</h1>
        <button className="settings-btn" onClick={handleSaveSettings}>⚙️</button>
      </div>

      <div className="form">
        {/* 总信息 */}
        <div className="section">
          <div className="section-title">📦 总信息</div>
          <div className="input-row">
            <label>总藏品数</label>
            <input type="number" value={totalItems} onChange={e => setTotalItems(e.target.value)} placeholder="45" />
          </div>
          <div className="input-row">
            <label>格子区间</label>
            <div className="range-input">
              <input type="number" value={gridMin} onChange={e => setGridMin(e.target.value)} placeholder="140" />
              <span>~</span>
              <input type="number" value={gridMax} onChange={e => setGridMax(e.target.value)} placeholder="200" />
            </div>
          </div>
        </div>

        {/* 白绿色 */}
        <div className="section">
          <div className="section-title">🟢 白绿色</div>
          <div className="input-row">
            <label>总格 / 均格</label>
            <div className="dual-input">
              <input type="number" value={wgTotalGrid} onChange={e => setWgTotalGrid(e.target.value)} placeholder="15" />
              <span>/</span>
              <input type="number" step="0.01" value={wgAvgGrid} onChange={e => setWgAvgGrid(e.target.value)} placeholder="1.66" />
            </div>
          </div>
        </div>

        {/* 蓝色 */}
        <div className="section">
          <div className="section-title">🔵 蓝色</div>
          <div className="input-row">
            <label>数量 / 均格</label>
            <div className="dual-input">
              <input type="number" value={blueCount} onChange={e => setBlueCount(e.target.value)} placeholder="14" />
              <span>/</span>
              <input type="number" step="0.01" value={blueAvgGrid} onChange={e => setBlueAvgGrid(e.target.value)} placeholder={settings.blueDefaultAvgGrid.toString()} />
            </div>
          </div>
        </div>

        {/* 紫色 */}
        <div className="section">
          <div className="section-title">🟣 紫色</div>
          <div className="input-row">
            <label>数量 / 均格</label>
            <div className="dual-input">
              <input type="number" value={purpleCount} onChange={e => setPurpleCount(e.target.value)} placeholder="-" />
              <span>/</span>
              <input type="number" step="0.01" value={purpleAvgGrid} onChange={e => setPurpleAvgGrid(e.target.value)} placeholder="2.62" />
            </div>
          </div>
        </div>

        {/* 金色 */}
        <div className="section">
          <div className="section-title">🟡 金色</div>
          <div className="input-row">
            <label>数量 / 均格</label>
            <div className="dual-input">
              <input type="number" value={goldCount} onChange={e => setGoldCount(e.target.value)} placeholder="-" />
              <span>/</span>
              <input type="number" step="0.01" value={goldAvgGrid} onChange={e => setGoldAvgGrid(e.target.value)} placeholder="4.28" />
            </div>
          </div>
        </div>

        {/* 红色 */}
        <div className="section">
          <div className="section-title">🔴 红色</div>
          <div className="input-row">
            <label>数量 / 均格</label>
            <div className="dual-input">
              <input type="number" value={redCount} onChange={e => setRedCount(e.target.value)} placeholder="-" />
              <span>/</span>
              <input type="number" step="0.01" value={redAvgGrid} onChange={e => setRedAvgGrid(e.target.value)} placeholder={settings.redDefaultAvgGrid.toString()} />
            </div>
          </div>
        </div>

        <div className="btn-row">
          <button className="clear-btn" onClick={handleClear}>🗑️ 清空</button>
          <button className="calc-btn" onClick={handleCalculate}>🚀 开始推演</button>
        </div>
      </div>

      {/* 结果在当前页下方展示 */}
      {showResults && (
        <div className="results-section">
          <div className="section-title" style={{ marginBottom: 8 }}>
            📊 推演结果（优先 {strictPlans.length} 种方案 / 备选 {fallbackPlans.length} 种方案）
          </div>
          {totalPlans === 0 ? (
            <div className="no-result">没有符合条件的方案</div>
          ) : (
            <div className="plans-table">
              <div className="table-header">
                <span>方案</span>
                <span>紫</span>
                <span>金</span>
                <span>红</span>
                <span>总格</span>
                <span>总价</span>
              </div>
              {strictPlans.map(renderPlanRow)}
              {fallbackPlans.length > 0 && (
                <div className="fb-header">
                  <span className="fb-tag">备</span> 备选方案
                </div>
              )}
              {fallbackPlans.map(renderPlanRow)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
