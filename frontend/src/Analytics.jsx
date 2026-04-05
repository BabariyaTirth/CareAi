import { useState, useEffect, useRef } from "react";
import "./App.css";

export default function Analytics({ onBack, user, onLogout }) {
  const [modelsInfo] = useState({
    diabetes_mellitus: { accuracy: 0.842, precision: 0.821, recall: 0.760, roc_auc: 0.891 },
    heart_disease: { accuracy: 0.818, precision: 0.795, recall: 0.842, roc_auc: 0.876 },
    hypertension: { accuracy: 0.761, precision: 0.734, recall: 0.760, roc_auc: 0.821 },
    anemia: { accuracy: 0.928, precision: 0.901, recall: 0.895, roc_auc: 0.945 }
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedModel, setSelectedModel] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const dashboardRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (dashboardRef.current) {
        setShowScrollTop(dashboardRef.current.scrollTop > 200);
      }
    };

    const dashboard = dashboardRef.current;
    if (dashboard) {
      dashboard.addEventListener('scroll', handleScroll);
      return () => dashboard.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const scrollToTop = () => {
    if (dashboardRef.current) {
      dashboardRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getMetricColor = (value, type = 'accuracy') => {
    if (type === 'roc_auc') {
      return value >= 0.9 ? '#10b981' : value >= 0.8 ? '#3b82f6' : '#f59e0b';
    }
    return value >= 0.9 ? '#10b981' : value >= 0.8 ? '#3b82f6' : value >= 0.7 ? '#f59e0b' : '#ef4444';
  };

  const getMetricIcon = (metric) => {
    const icons = {
      accuracy: '🎯',
      precision: '📊',
      recall: '🔄',
      roc_auc: '📈'
    };
    return icons[metric] || '📊';
  };

  const handleModelSelect = (model) => {
    setSelectedModel(model);
    setShowDetails(true);
  };

  const handleExport = (model) => {
    const dataStr = JSON.stringify(modelsInfo[model], null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `${model}_analytics.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const renderDashboard = () => (
    <>
      {/* Overview Cards */}
      <div className="overview-section">
        <div className="overview-card">
          <div className="card-icon">🏥</div>
          <div className="card-content">
            <h3>Total Predictions</h3>
            <div className="card-value">15,847</div>
            <div className="card-change positive">+12.3%</div>
          </div>
        </div>
        <div className="overview-card">
          <div className="card-icon">⚡</div>
          <div className="card-content">
            <h3>Model Accuracy</h3>
            <div className="card-value">83.7%</div>
            <div className="card-change positive">+2.1%</div>
          </div>
        </div>
        <div className="overview-card">
          <div className="card-icon">👥</div>
          <div className="card-content">
            <h3>Patients Analyzed</h3>
            <div className="card-value">2,341</div>
            <div className="card-change positive">+8.7%</div>
          </div>
        </div>
        <div className="overview-card">
          <div className="card-icon">🔬</div>
          <div className="card-content">
            <h3>Active Models</h3>
            <div className="card-value">4</div>
            <div className="card-change neutral">0%</div>
          </div>
        </div>
      </div>

      {/* Model Performance Grid */}
      <div className="models-grid">
        {Object.entries(modelsInfo).map(([disease, metrics]) => (
          <div key={disease} className="model-card">
            <div className="model-header">
              <h3>{disease.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h3>
              <div className="model-status active">Active</div>
            </div>
            
            <div className="metrics-container">
              {Object.entries(metrics).map(([metric, value]) => (
                <div key={metric} className="metric-row">
                  <div className="metric-info">
                    <span className="metric-icon">{getMetricIcon(metric)}</span>
                    <span className="metric-name">
                      {metric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                  </div>
                  <div className="metric-value-container">
                    <div className="metric-bar">
                      <div 
                        className="metric-fill" 
                        style={{ 
                          width: `${(value * 100).toFixed(1)}%`,
                          backgroundColor: getMetricColor(value, metric)
                        }}
                      />
                    </div>
                    <span className="metric-value">
                      {metric === 'roc_auc' ? value.toFixed(3) : `${(value * 100).toFixed(1)}%`}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="model-footer">
              <button 
                className="btn btn-primary" 
                onClick={() => handleModelSelect(disease)}
              >
                View Details
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => handleExport(disease)}
              >
                Export
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Insights Section */}
      <div className="insights-section">
        <div className="card">
          <h3>🔍 Key Insights</h3>
          <div className="insights-list">
            <div className="insight-item">
              <div className="insight-icon success">🎯</div>
              <div className="insight-content">
                <h4>Top Performer</h4>
                <p>Anemia detection leads with 92.8% accuracy due to structured CBC data patterns</p>
              </div>
            </div>
            <div className="insight-item">
              <div className="insight-icon warning">⚠️</div>
              <div className="insight-content">
                <h4>Improvement Needed</h4>
                <p>Hypertension model shows lower recall (76%) - consider feature engineering</p>
              </div>
            </div>
            <div className="insight-item">
              <div className="insight-icon info">📈</div>
              <div className="insight-content">
                <h4>Feature Analysis</h4>
                <p>Glucose levels and BMI are strongest predictors across multiple models</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3>📊 Dataset Overview</h3>
          <div className="dataset-grid">
            <div className="dataset-item">
              <h4>🩸 Diabetes</h4>
              <div className="dataset-stats">
                <span className="dataset-stat">768 samples</span>
                <span className="dataset-stat">8 features</span>
              </div>
              <p className="dataset-source">Pima Indians Dataset</p>
            </div>
            <div className="dataset-item">
              <h4>❤️ Heart Disease</h4>
              <div className="dataset-stats">
                <span className="dataset-stat">303 samples</span>
                <span className="dataset-stat">13 features</span>
              </div>
              <p className="dataset-source">Cleveland Clinic</p>
            </div>
            <div className="dataset-item">
              <h4>🩸 Hypertension</h4>
              <div className="dataset-stats">
                <span className="dataset-stat">462 samples</span>
                <span className="dataset-stat">10 features</span>
              </div>
              <p className="dataset-source">South African Heart</p>
            </div>
            <div className="dataset-item">
              <h4>🩸 Anemia</h4>
              <div className="dataset-stats">
                <span className="dataset-stat">500 samples</span>
                <span className="dataset-stat">10 features</span>
              </div>
              <p className="dataset-source">Synthetic CBC Data</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const renderModels = () => {
    // Calculate best and worst metrics for color coding
    const allMetrics = Object.entries(modelsInfo).map(([disease, metrics]) => ({
      disease,
      accuracy: metrics.accuracy,
      precision: metrics.precision,
      recall: metrics.recall,
      roc_auc: metrics.roc_auc
    }));

    const getBestWorst = (metricType) => {
      const values = allMetrics.map(m => m[metricType]);
      const best = Math.max(...values);
      const worst = Math.min(...values);
      return { best, worst };
    };

    const accuracyBestWorst = getBestWorst('accuracy');
    const precisionBestWorst = getBestWorst('precision');
    const recallBestWorst = getBestWorst('recall');
    const rocAucBestWorst = getBestWorst('roc_auc');

    return (
      <>
        {/* Models Performance Summary */}
        <div className="models-header">
          <h2>🤖 Model Performance</h2>
          <div className="model-performance-summary">
            <div className="performance-score">92.8%</div>
            <div className="performance-label">Overall Accuracy</div>
          </div>
        </div>

        {/* Compact Models Grid */}
        <div className="models-grid">
          {Object.entries(modelsInfo).map(([disease, metrics]) => (
            <div key={disease} className="model-card">
              {/* Compact Header */}
              <div className="model-header">
                <h3>{disease.replace(/_/g, ' ')}</h3>
                <span className="model-status active">Active</span>
              </div>
              
              {/* Progress Summary */}
              <div className="progress-summary">
                <div className="progress-label">
                  <span>Performance</span>
                  <span>{(metrics.accuracy * 100).toFixed(1)}%</span>
                </div>
                <div className="progress-bar-container">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${(metrics.accuracy * 100).toFixed(1)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              
              {/* Compact 2x2 Metrics Grid */}
              <div className="metrics-grid">
                <div className="metric-item">
                  <div className="metric-header">
                    <span className="metric-label">Accuracy</span>
                    <span className={`metric-value ${
                      metrics.accuracy === accuracyBestWorst.best ? 'best' : 
                      metrics.accuracy === accuracyBestWorst.worst ? 'worst' : ''
                    }`}>
                      {(metrics.accuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="metric-progress">
                    <div className="metric-progress-bar">
                      <div 
                        className="metric-progress-fill" 
                        style={{ width: `${(metrics.accuracy * 100).toFixed(1)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                
                <div className="metric-item">
                  <div className="metric-header">
                    <span className="metric-label">Precision</span>
                    <span className={`metric-value ${
                      metrics.precision === precisionBestWorst.best ? 'best' : 
                      metrics.precision === precisionBestWorst.worst ? 'worst' : ''
                    }`}>
                      {(metrics.precision * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="metric-progress">
                    <div className="metric-progress-bar">
                      <div 
                        className="metric-progress-fill" 
                        style={{ width: `${(metrics.precision * 100).toFixed(1)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                
                <div className="metric-item">
                  <div className="metric-header">
                    <span className="metric-label">Recall</span>
                    <span className={`metric-value ${
                      metrics.recall === recallBestWorst.best ? 'best' : 
                      metrics.recall === recallBestWorst.worst ? 'worst' : ''
                    }`}>
                      {(metrics.recall * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="metric-progress">
                    <div className="metric-progress-bar">
                      <div 
                        className="metric-progress-fill" 
                        style={{ width: `${(metrics.recall * 100).toFixed(1)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                
                <div className="metric-item">
                  <div className="metric-header">
                    <span className="metric-label">ROC-AUC</span>
                    <span className={`metric-value ${
                      metrics.roc_auc === rocAucBestWorst.best ? 'best' : 
                      metrics.roc_auc === rocAucBestWorst.worst ? 'worst' : ''
                    }`}>
                      {metrics.roc_auc.toFixed(3)}
                    </span>
                  </div>
                  <div className="metric-progress">
                    <div className="metric-progress-bar">
                      <div 
                        className="metric-progress-fill" 
                        style={{ width: `${(metrics.roc_auc * 100).toFixed(1)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Button Footer */}
              <div className="model-footer">
                <button className="btn btn-primary" onClick={() => handleModelSelect(disease)}>
                  View Details
                </button>
                <button className="btn btn-secondary" onClick={() => handleExport(disease)}>
                  Export
                </button>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderDatasets = () => (
    <div className="datasets-section">
      <div className="datasets-header">
        <h2>Dataset Management</h2>
      </div>
      
      <div className="datasets-grid">
        <div className="dataset-card">
          <div className="dataset-header">
            <h3>🩸 Diabetes Dataset</h3>
            <span className="dataset-status verified">Verified</span>
          </div>
          <div className="dataset-info">
            <div className="info-row">
              <span className="info-label">Source:</span>
              <span className="info-value">Pima Indians Diabetes Dataset</span>
            </div>
            <div className="info-row">
              <span className="info-label">Samples:</span>
              <span className="info-value">768 patient records</span>
            </div>
            <div className="info-row">
              <span className="info-label">Features:</span>
              <span className="info-value">8 clinical measurements</span>
            </div>
            <div className="info-row">
              <span className="info-label">Last Updated:</span>
              <span className="info-value">2024-03-15</span>
            </div>
          </div>
          <div className="dataset-actions">
            <button className="btn btn-secondary">View Details</button>
            <button className="btn btn-secondary">Download</button>
          </div>
        </div>

        <div className="dataset-card">
          <div className="dataset-header">
            <h3>❤️ Heart Disease Dataset</h3>
            <span className="dataset-status verified">Verified</span>
          </div>
          <div className="dataset-info">
            <div className="info-row">
              <span className="info-label">Source:</span>
              <span className="info-value">Cleveland Clinic Foundation</span>
            </div>
            <div className="info-row">
              <span className="info-label">Samples:</span>
              <span className="info-value">303 patient records</span>
            </div>
            <div className="info-row">
              <span className="info-label">Features:</span>
              <span className="info-value">13 cardiac indicators</span>
            </div>
            <div className="info-row">
              <span className="info-label">Last Updated:</span>
              <span className="info-value">2024-03-12</span>
            </div>
          </div>
          <div className="dataset-actions">
            <button className="btn btn-secondary">View Details</button>
            <button className="btn btn-secondary">Download</button>
          </div>
        </div>

        <div className="dataset-card">
          <div className="dataset-header">
            <h3>🩸 Hypertension Dataset</h3>
            <span className="dataset-status verified">Verified</span>
          </div>
          <div className="dataset-info">
            <div className="info-row">
              <span className="info-label">Source:</span>
              <span className="info-value">South African Heart Dataset</span>
            </div>
            <div className="info-row">
              <span className="info-label">Samples:</span>
              <span className="info-value">462 patient records</span>
            </div>
            <div className="info-row">
              <span className="info-label">Features:</span>
              <span className="info-value">10 risk factors</span>
            </div>
            <div className="info-row">
              <span className="info-label">Last Updated:</span>
              <span className="info-value">2024-03-10</span>
            </div>
          </div>
          <div className="dataset-actions">
            <button className="btn btn-secondary">View Details</button>
            <button className="btn btn-secondary">Download</button>
          </div>
        </div>

        <div className="dataset-card">
          <div className="dataset-header">
            <h3>🩸 Anemia Dataset</h3>
            <span className="dataset-status verified">Verified</span>
          </div>
          <div className="dataset-info">
            <div className="info-row">
              <span className="info-label">Source:</span>
              <span className="info-value">Semi-synthetic CBC data</span>
            </div>
            <div className="info-row">
              <span className="info-label">Samples:</span>
              <span className="info-value">500 simulated records</span>
            </div>
            <div className="info-row">
              <span className="info-label">Features:</span>
              <span className="info-value">10 blood parameters</span>
            </div>
            <div className="info-row">
              <span className="info-label">Last Updated:</span>
              <span className="info-value">2024-03-08</span>
            </div>
          </div>
          <div className="dataset-actions">
            <button className="btn btn-secondary">View Details</button>
            <button className="btn btn-secondary">Download</button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="settings-section">
      <h2>Analytics Settings</h2>
      <div className="settings-grid">
        <div className="setting-card">
          <h3>📊 Dashboard Preferences</h3>
          <div className="setting-item">
            <label className="setting-label">
              <input type="checkbox" defaultChecked />
              Show real-time updates
            </label>
          </div>
          <div className="setting-item">
            <label className="setting-label">
              <input type="checkbox" defaultChecked />
              Enable performance alerts
            </label>
          </div>
          <div className="setting-item">
            <label className="setting-label">
              <input type="checkbox" />
              Dark mode
            </label>
          </div>
        </div>

        <div className="setting-card">
          <h3>📈 Data Refresh</h3>
          <div className="setting-item">
            <label className="setting-label">Auto-refresh interval</label>
            <select className="setting-select">
              <option>Every 5 minutes</option>
              <option>Every 10 minutes</option>
              <option>Every 30 minutes</option>
              <option>Hourly</option>
            </select>
          </div>
          <div className="setting-item">
            <label className="setting-label">
              <input type="checkbox" defaultChecked />
              Auto-refresh on page load
            </label>
          </div>
        </div>

        <div className="setting-card">
          <h3>📤 Export Settings</h3>
          <div className="setting-item">
            <label className="setting-label">Default export format</label>
            <select className="setting-select">
              <option>JSON</option>
              <option>CSV</option>
              <option>PDF</option>
            </select>
          </div>
          <div className="setting-item">
            <label className="setting-label">
              <input type="checkbox" defaultChecked />
              Include timestamps
            </label>
          </div>
        </div>
      </div>
      
      <div className="settings-actions">
        <button className="btn btn-primary">Save Settings</button>
        <button className="btn btn-secondary">Reset to Defaults</button>
      </div>
    </div>
  );

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <h1 className="brand-title">CareAI</h1>
            <p className="brand-sub">Healthcare Analytics</p>
          </div>
        </div>
        
        <nav className="nav" aria-label="Analytics navigation">
          <button 
            type="button" 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            type="button" 
            className={`nav-item ${activeTab === 'models' ? 'active' : ''}`}
            onClick={() => setActiveTab('models')}
          >
            📈 Models
          </button>
          <button 
            type="button" 
            className={`nav-item ${activeTab === 'datasets' ? 'active' : ''}`}
            onClick={() => setActiveTab('datasets')}
          >
            🔬 Datasets
          </button>
          <button 
            type="button" 
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            ⚙️ Settings
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="btn btn-secondary back-btn" onClick={onBack}>
            ← Back to Dashboard
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="main-header">
          <div className="header-content">
            <div>
              <h2>Healthcare Analytics Dashboard</h2>
              <p className="muted">Real-time insights for disease prediction models</p>
            </div>
            <div className="header-stats">
              <div className="stat-badge">
                <span className="stat-value">4</span>
                <span className="stat-label">Models</span>
              </div>
              <div className="stat-badge">
                <span className="stat-value">92.8%</span>
                <span className="stat-label">Best Accuracy</span>
              </div>
            </div>
          </div>
        </header>

        <div className="analytics-dashboard" ref={dashboardRef}>
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'models' && renderModels()}
          {activeTab === 'datasets' && renderDatasets()}
          {activeTab === 'settings' && renderSettings()}
        </div>
      </main>

      {/* Model Details Modal */}
      {showDetails && selectedModel && (
        <div className="modal-overlay" onClick={() => setShowDetails(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedModel.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} - Detailed Analysis</h3>
              <button className="modal-close" onClick={() => setShowDetails(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="detail-metrics">
                {Object.entries(modelsInfo[selectedModel]).map(([metric, value]) => (
                  <div key={metric} className="detail-metric">
                    <div className="metric-header">
                      <span className="metric-icon">{getMetricIcon(metric)}</span>
                      <span className="metric-name">
                        {metric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </div>
                    <div className="metric-display">
                      <div className="metric-circle" style={{ 
                        backgroundColor: getMetricColor(value, metric),
                        background: `conic-gradient(${getMetricColor(value, metric)} ${(value * 100).toFixed(1)}%, #2a2a2a ${(value * 100).toFixed(1)}%)`
                      }}>
                        <span className="metric-circle-value">
                          {metric === 'roc_auc' ? value.toFixed(3) : `${(value * 100).toFixed(1)}%`}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="model-recommendations">
                <h4>Recommendations</h4>
                <ul>
                  <li>Model performance is {selectedModel === 'anemia' ? 'excellent' : selectedModel === 'hypertension' ? 'needs improvement' : 'good'}</li>
                  <li>Consider {selectedModel === 'hypertension' ? 'feature engineering' : 'hyperparameter tuning'}</li>
                  <li>Monitor performance metrics regularly</li>
                </ul>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => handleExport(selectedModel)}>Export Report</button>
              <button className="btn btn-secondary" onClick={() => setShowDetails(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Scroll-to-Top Button */}
      {showScrollTop && (
        <button 
          className="scroll-to-top"
          onClick={scrollToTop}
          title="Scroll to top"
        >
          ↑
        </button>
      )}
    </div>
  );
}
