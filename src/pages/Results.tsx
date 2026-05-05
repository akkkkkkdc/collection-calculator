import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plan } from '../logic/calculator';
import './Results.css';

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const { plans } = location.state as { plans: Plan[] };
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);

  const formatPrice = (price: number) => {
    if (price >= 10000) {
      return `${(price / 10000).toFixed(0)}万`;
    }
    return price.toLocaleString();
  };

  const togglePlan = (name: string) => {
    setExpandedPlan(expandedPlan === name ? null : name);
  };

  return (
    <div className="results">
      <div className="header">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← 返回
        </button>
        <h2>方案对比</h2>
        <div style={{ width: 60 }}></div>
      </div>

      <div className="plans-table">
        <div className="table-header">
          <span>方案</span>
          <span>紫</span>
          <span>金</span>
          <span>红</span>
          <span>总格</span>
          <span>总价</span>
        </div>

        {plans.length === 0 ? (
          <div className="no-result">没有符合条件的方案</div>
        ) : (
          plans.map((plan) => (
            <div key={plan.name} className="plan-row-wrapper">
              <div
                className={`plan-row ${expandedPlan === plan.name ? 'expanded' : ''}`}
                onClick={() => togglePlan(plan.name)}
              >
                <span className="plan-name">{plan.name}</span>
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
                      {plan.details.map((d) => (
                        <tr key={d.color}>
                          <td>{d.color}</td>
                          <td>{d.count}</td>
                          <td>{d.avgGrid}</td>
                          <td>{d.totalGrid}</td>
                          <td>
                            {d.unitPrice === 0
                              ? '-'
                              : d.unitPrice >= 10000
                              ? `${d.unitPrice / 10000}万`
                              : d.unitPrice.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                      <tr className="total-row">
                        <td>合计</td>
                        <td>
                          {plan.details.reduce((sum, d) => sum + d.count, 0)}
                        </td>
                        <td></td>
                        <td>{plan.totalGrid}</td>
                        <td>{formatPrice(plan.totalPrice)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <button className="back-btn-bottom" onClick={() => navigate('/')}>
        返回修改
      </button>
    </div>
  );
}
