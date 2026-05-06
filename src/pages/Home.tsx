import React, { useState, useEffect } from 'react';
import { calculatePlans, InputParams, Plan } from '../logic/calculator';
import { loadSettings, saveSettings, AppSettings } from '../utils/storage';
import './Home.css';

type SortMode = 'purple' | 'grid';

const COLOR_EMOJI: Record<string, string> = {
  白绿: '🟢',
  蓝: '🔵',
  紫: '🟣',
  金: '🟡',
  红: '🔴',
};

type PlanCardProps = { plan: Plan; expanded: boolean; onToggle: () => void };

function PlanCard({ plan, expanded, onToggle }: PlanCardProps) {
  const formatPrice = (price: number) => {
    if (price >= 10000) return `${(price / 10000).toFixed(0)}万`;
    return price.toLocaleString();
  };

  const rejected = plan.gold > plan.red;

  return (
    <div className={`plan-card ${expanded ? 'expanded' : ''} ${rejected ? 'rejected' : ''} ${plan.type === 'fallback' ? 'fallback-card' : ''}`}>
      <div className="plan-card-header" onClick={onToggle}>
        <span className="plan-name">
          {plan.name}
          {plan.type === 'fallback' && <span className="fb-tag">备</span>}
          {rejected && <span className="reject-line" />}
        </span>
        <span className="plan-col purple-col">🟣{plan.purple}</span>
        <span className="plan-col gold-col">🟡{plan.gold}</span>
        <span className="plan-col red-col">🔴{plan.red}</span>
        <span className="plan-col">{plan.totalGrid}格</span>
        <span className="plan-col price-col">{formatPrice(plan.totalPrice)}</span>
      </div>
      {expanded && (
        <div className="plan-detail-row">
          {plan.details.map(d => (
            <div key={d.color} className="detail-chip">
              <span className="chip-emoji">{COLOR_EMOJI[d.color]}</span>
              <span className="chip-count">{d.count}</span>
              <span className="chip-grid">{d.totalGrid}格</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);

  const [totalItems, setTotalItems] = useState('');
  const [gridMin, setGridMin] = useState('');
  const [gridMax, setGridMax] = useState('');
  const [wgTotalGrid, setWgTotalGrid] = useState('');
  const [wgAvgGrid, setWgAvgGrid] = useState('');
  const [blueCount, setBlueCount] = useState('');
  const [blueAvgGrid, setBlueAvgGrid] = useState('');
  const [purpleAvgGrid, setPurpleAvgGrid] = useState('');
  const [goldAvgGrid, setGoldAvgGrid] = useState('');
  const [redAvgGrid, setRedAvgGrid] = useState('');

  const [strictPlans, setStrictPlans] = useState<Plan[]>([]);
  const [fallbackPlans, setFallbackPlans] = useState<Plan[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('purple');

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
    setPurpleAvgGrid('');
    setGoldAvgGrid('');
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
      purple: { avgGrid: parseFloat(purpleAvgGrid) || 0 },
      gold: { avgGrid: parseFloat(goldAvgGrid) || 0 },
      red: { avgGrid: parseFloat(redAvgGrid) || settings.redDefaultAvgGrid },
    };

    const result = calculatePlans(params);
    const sorted = sortPlans([...result.strict, ...result.fallback]);
    setStrictPlans(sorted.filter(p => p.type === 'strict'));
    setFallbackPlans(sorted.filter(p => p.type === 'fallback'));
    setShowResults(true);
    setExpandedPlan(null);
  };

  const sortPlans = (plans: Plan[]): Plan[] => {
    return [...plans].sort((a, b) => {
      if (b.purple !== a.purple) return b.purple - a.purple;
      if (b.gold !== a.gold) return b.gold - a.gold;
      return b.red - a.red;
    });
  };

  const handleSortToggle = (mode: SortMode) => {
    setSortMode(mode);
    if (showResults) {
      const sorted = [...strictPlans, ...fallbackPlans].sort((a, b) => {
        if (mode === 'purple') {
          if (b.purple !== a.purple) return b.purple - a.purple;
          if (b.gold !== a.gold) return b.gold - a.gold;
          return b.red - a.red;
        } else {
          return b.totalGrid - a.totalGrid;
        }
      });
      setStrictPlans(sorted.filter(p => p.type === 'strict'));
      setFallbackPlans(sorted.filter(p => p.type === 'fallback'));
    }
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

  const togglePlan = (name: string) => {
    setExpandedPlan(expandedPlan === name ? null : name);
  };

  return (
    <div className="page-wrapper">
      {/* 上部：输入面板（45%） */}
      <div className="input-panel">
        <div className="panel-header">
          <h1>🎮 藏品推演</h1>
          <button className="settings-btn" onClick={handleSaveSettings}>⚙️</button>
        </div>

        <div className="form">
          {/* 总信息：总藏品 | 格子区间 */}
          <div className="form-section">
            <div className="form-section-header">
              <div className="color-dot purple" style={{background:'#a78bfa',boxShadow:'0 0 6px #a78bfa66'}} />
              <span className="form-section-name name-purple">📦 总信息</span>
            </div>
            <div className="form-row">
              <div className="cell">
                <label>总藏品</label>
                <input type="number" value={totalItems} onChange={e => setTotalItems(e.target.value)} placeholder="45" />
              </div>
              <div className="cell">
                <label>格区间起点</label>
                <input type="number" value={gridMin} onChange={e => setGridMin(e.target.value)} placeholder="140" />
              </div>
            </div>
            <div className="form-row" style={{marginTop: '4px'}}>
              <div className="cell">
                <label>格区间终点</label>
                <input type="number" value={gridMax} onChange={e => setGridMax(e.target.value)} placeholder="200" />
              </div>
            </div>
          </div>

          {/* 白绿色：总格 | 均格 */}
          <div className="form-section">
            <div className="form-section-header">
              <div className="color-dot green" />
              <span className="form-section-name name-green">🟢 白绿</span>
            </div>
            <div className="form-row">
              <div className="cell">
                <label>总格</label>
                <input type="number" value={wgTotalGrid} onChange={e => setWgTotalGrid(e.target.value)} placeholder="15" />
              </div>
              <div className="cell">
                <label>均格</label>
                <input type="number" step="0.01" value={wgAvgGrid} onChange={e => setWgAvgGrid(e.target.value)} placeholder="1.66" />
              </div>
            </div>
          </div>

          {/* 蓝色：数量 | 均格 */}
          <div className="form-section">
            <div className="form-section-header">
              <div className="color-dot blue" />
              <span className="form-section-name name-blue">🔵 蓝</span>
            </div>
            <div className="form-row">
              <div className="cell">
                <label>数量</label>
                <input type="number" value={blueCount} onChange={e => setBlueCount(e.target.value)} placeholder="14" />
              </div>
              <div className="cell">
                <label>均格</label>
                <input type="number" step="0.01" value={blueAvgGrid} onChange={e => setBlueAvgGrid(e.target.value)} placeholder={settings.blueDefaultAvgGrid.toString()} />
              </div>
            </div>
          </div>

          {/* 紫色：均格 */}
          <div className="form-section">
            <div className="form-section-header">
              <div className="color-dot purple" />
              <span className="form-section-name name-purple">🟣 紫</span>
            </div>
            <div className="form-row single">
              <div className="cell">
                <label>均格</label>
                <input type="number" step="0.01" value={purpleAvgGrid} onChange={e => setPurpleAvgGrid(e.target.value)} placeholder="2.62" />
              </div>
            </div>
          </div>

          {/* 金色：均格 */}
          <div className="form-section">
            <div className="form-section-header">
              <div className="color-dot gold" />
              <span className="form-section-name name-gold">🟡 金</span>
            </div>
            <div className="form-row single">
              <div className="cell">
                <label>均格</label>
                <input type="number" step="0.01" value={goldAvgGrid} onChange={e => setGoldAvgGrid(e.target.value)} placeholder="4.28" />
              </div>
            </div>
          </div>

          {/* 红色：均格 */}
          <div className="form-section">
            <div className="form-section-header">
              <div className="color-dot red" />
              <span className="form-section-name name-red">🔴 红</span>
            </div>
            <div className="form-row single">
              <div className="cell">
                <label>均格</label>
                <input type="number" step="0.01" value={redAvgGrid} onChange={e => setRedAvgGrid(e.target.value)} placeholder={settings.redDefaultAvgGrid.toString()} />
              </div>
            </div>
          </div>

          <div className="btn-row">
            <button className="clear-btn" onClick={handleClear}>🗑️</button>
            <button className="calc-btn" onClick={handleCalculate}>🚀 开始推演</button>
          </div>
        </div>
      </div>

      {/* 下部：结果面板（55%） */}
      <div className="result-panel">
        {showResults ? (
          <>
            <div className="sort-bar">
              <span className="sort-label">排序：</span>
              <button className={`sort-btn ${sortMode === 'purple' ? 'active' : ''}`} onClick={() => handleSortToggle('purple')}>
                紫↓序
              </button>
              <button className={`sort-btn ${sortMode === 'grid' ? 'active' : ''}`} onClick={() => handleSortToggle('grid')}>
                格↓序
              </button>
            </div>

            {strictPlans.length + fallbackPlans.length === 0 ? (
              <div className="no-result">无符合条件方案</div>
            ) : (
              <>
                {strictPlans.length > 0 && (
                  <div className="plan-group">
                    <div className="group-title">⭐ 主选（{strictPlans.length}）</div>
                    {strictPlans.map(plan => (
                      <div key={plan.name}>
                        <PlanCard
                          plan={plan}
                          expanded={expandedPlan === plan.name}
                          onToggle={() => togglePlan(plan.name)}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {fallbackPlans.length > 0 && (
                  <div className="plan-group">
                    <div className="group-title">📌 次选（{fallbackPlans.length}）</div>
                    {fallbackPlans.map(plan => (
                      <div key={plan.name}>
                        <PlanCard
                          plan={plan}
                          expanded={expandedPlan === plan.name}
                          onToggle={() => togglePlan(plan.name)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <div className="result-placeholder">
            <div className="placeholder-icon">📊</div>
            <div className="placeholder-text">填写参数后点击"开始推演"</div>
          </div>
        )}
      </div>
    </div>
  );
}