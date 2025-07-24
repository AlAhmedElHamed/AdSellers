class TestDashboard {
    constructor() {
        this.socket = io();
        this.isTestRunning = false;
        this.currentResults = null;
        this.initializeEventListeners();
        this.setupSocketListeners();
        this.loadTestHistory();
    }

    initializeEventListeners() {
        document.getElementById('runTestsBtn').addEventListener('click', () => {
            this.runTests();
        });

        document.getElementById('refreshLogsBtn').addEventListener('click', () => {
            this.loadTestHistory();
        });
    }

    setupSocketListeners() {
        this.socket.on('test-started', () => {
            this.onTestStarted();
        });

        this.socket.on('test-output', (data) => {
            this.addLogEntry(data);
        });

        this.socket.on('test-completed', (results) => {
            this.onTestCompleted(results);
        });

        this.socket.on('test-error', (data) => {
            this.onTestError(data);
        });
    }

    runTests() {
        if (this.isTestRunning) {
            this.showStatus('Tests are already running...', 'warning');
            return;
        }

        this.clearOutput();
        this.showStatus('Starting test suite...', 'info');
        this.socket.emit('run-tests');
    }

    onTestStarted() {
        this.isTestRunning = true;
        this.updateRunButton(true);
        this.showStatus('Tests are running...', 'info');
        this.addLogEntry({
            type: 'info',
            message: '🚀 Test suite started',
            timestamp: new Date().toLocaleTimeString()
        });
    }

    onTestCompleted(results) {
        this.isTestRunning = false;
        this.currentResults = results;
        this.updateRunButton(false);
        this.updateMetrics(results.summary);
        this.updateTestDetails(results);
        this.updateRecommendations(results.details.recommendations);
        this.loadTestHistory();
        
        const status = results.summary.errors > 0 ? 'danger' : 
                      results.summary.warnings > 0 ? 'warning' : 'success';
        const message = results.summary.errors > 0 ? 'Tests completed with errors' :
                       results.summary.warnings > 0 ? 'Tests completed with warnings' :
                       'All tests passed!';
        
        this.showStatus(message, status);
        this.addLogEntry({
            type: 'success',
            message: '✅ Test suite completed',
            timestamp: new Date().toLocaleTimeString()
        });
    }

    onTestError(data) {
        this.isTestRunning = false;
        this.updateRunButton(false);
        this.showStatus(`Test error: ${data.error}`, 'danger');
        this.addLogEntry({
            type: 'error',
            message: `❌ Test suite failed: ${data.error}`,
            timestamp: new Date().toLocaleTimeString()
        });
    }

    updateRunButton(isRunning) {
        const btn = document.getElementById('runTestsBtn');
        if (isRunning) {
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running...';
            btn.disabled = true;
        } else {
            btn.innerHTML = '<i class="fas fa-play"></i> Run Tests';
            btn.disabled = false;
        }
    }

    showStatus(message, type) {
        const alert = document.getElementById('statusAlert');
        const messageEl = document.getElementById('statusMessage');
        
        alert.className = `alert alert-${type}`;
        messageEl.textContent = message;
        alert.style.display = 'block';
        
        // Auto-hide success messages
        if (type === 'success') {
            setTimeout(() => {
                alert.style.display = 'none';
            }, 5000);
        }
    }

    addLogEntry(data) {
        const output = document.getElementById('testOutput');
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        
        const typeClass = {
            'log': 'log-info',
            'error': 'log-error',
            'success': 'log-success',
            'warning': 'log-warning',
            'info': 'log-info'
        }[data.type] || 'log-info';
        
        entry.innerHTML = `
            <span class="log-timestamp">[${data.timestamp}]</span> 
            <span class="${typeClass}">${this.escapeHtml(data.message)}</span>
        `;
        
        output.appendChild(entry);
        output.scrollTop = output.scrollHeight;
    }

    clearOutput() {
        document.getElementById('testOutput').innerHTML = '';
    }

    updateMetrics(summary) {
        document.getElementById('totalFiles').textContent = summary.totalFiles || 0;
        document.getElementById('passedTests').textContent = summary.passedTests || 0;
        document.getElementById('warnings').textContent = summary.warnings || 0;
        document.getElementById('errors').textContent = summary.errors || 0;
    }

    updateTestDetails(results) {
        const detailsEl = document.getElementById('testDetails');
        
        let html = `
            <div class="mb-3">
                <h6><i class="fas fa-clock"></i> Test Run: ${results.timestamp}</h6>
            </div>
        `;
        
        // Static Analysis Issues
        if (results.details.staticAnalysis.length > 0) {
            html += `
                <div class="mb-3">
                    <h6><i class="fas fa-code"></i> Static Analysis Issues</h6>
                    <div class="small">
            `;
            
            results.details.staticAnalysis.slice(0, 5).forEach(item => {
                html += `
                    <div class="mb-2 p-2 bg-light rounded">
                        <strong>${item.file}</strong><br>
                        <span class="text-muted">${item.issues.length} issue(s) found</span>
                    </div>
                `;
            });
            
            if (results.details.staticAnalysis.length > 5) {
                html += `<div class="text-muted">... and ${results.details.staticAnalysis.length - 5} more files</div>`;
            }
            
            html += `</div></div>`;
        }
        
        // Dependency Issues
        if (results.details.dependencyCheck.length > 0) {
            html += `
                <div class="mb-3">
                    <h6><i class="fas fa-cube"></i> Dependency Issues</h6>
                    <div class="small">
                        ${results.details.dependencyCheck.length} dependency issue(s) found
                    </div>
                </div>
            `;
        }
        
        // File Validation Issues
        if (results.details.fileValidation.length > 0) {
            html += `
                <div class="mb-3">
                    <h6><i class="fas fa-folder"></i> File Validation</h6>
                    <div class="small">
                        ${results.details.fileValidation.length} file issue(s) found
                    </div>
                </div>
            `;
        }
        
        html += `
            <button class="btn btn-sm btn-outline-primary" onclick="dashboard.showDetailedResults()">
                <i class="fas fa-eye"></i> View Full Report
            </button>
        `;
        
        detailsEl.innerHTML = html;
    }

    updateRecommendations(recommendations) {
        const recEl = document.getElementById('recommendations');
        
        if (!recommendations || recommendations.length === 0) {
            recEl.innerHTML = '<p class="text-muted">No recommendations available</p>';
            return;
        }
        
        let html = '';
        
        recommendations.slice(0, 5).forEach(rec => {
            const priorityClass = {
                'high': 'high',
                'medium': 'medium',
                'low': 'low'
            }[rec.priority] || 'medium';
            
            html += `
                <div class="recommendation-card ${priorityClass} card mb-2">
                    <div class="card-body p-3">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="mb-0">${rec.title}</h6>
                            <span class="badge bg-${rec.priority === 'high' ? 'danger' : rec.priority === 'medium' ? 'warning' : 'success'} status-badge">
                                ${rec.priority}
                            </span>
                        </div>
                        <p class="small text-muted mb-2">${rec.description}</p>
                        <div class="small">
                            <strong>Category:</strong> ${rec.category}<br>
                            <strong>Implementation:</strong> ${rec.implementation}
                        </div>
                    </div>
                </div>
            `;
        });
        
        if (recommendations.length > 5) {
            html += `<div class="text-muted small">... and ${recommendations.length - 5} more recommendations</div>`;
        }
        
        recEl.innerHTML = html;
    }

    async loadTestHistory() {
        try {
            const response = await fetch('/api/logs');
            const logs = await response.json();
            this.updateTestHistory(logs);
        } catch (error) {
            console.error('Failed to load test history:', error);
        }
    }

    updateTestHistory(logs) {
        const historyEl = document.getElementById('testHistory');
        
        if (!logs || logs.length === 0) {
            historyEl.innerHTML = '<p class="text-muted">No test history available</p>';
            return;
        }
        
        let html = '<div class="list-group">';
        
        logs.slice(0, 10).forEach(log => {
            const statusClass = log.summary.errors > 0 ? 'danger' : 
                               log.summary.warnings > 0 ? 'warning' : 'success';
            
            html += `
                <div class="list-group-item list-group-item-action" onclick="dashboard.loadLogDetails('${log.filename}')">
                    <div class="d-flex w-100 justify-content-between">
                        <h6 class="mb-1">${log.timestamp}</h6>
                        <span class="badge bg-${statusClass}">
                            ${log.summary.errors}E / ${log.summary.warnings}W
                        </span>
                    </div>
                    <p class="mb-1 small">
                        ${log.summary.totalFiles} files analyzed, 
                        ${log.summary.passedTests} passed
                    </p>
                </div>
            `;
        });
        
        html += '</div>';
        historyEl.innerHTML = html;
    }

    async loadLogDetails(filename) {
        try {
            const response = await fetch(`/api/logs/${filename}`);
            const logData = await response.json();
            this.showDetailedResults(logData);
        } catch (error) {
            console.error('Failed to load log details:', error);
        }
    }

    showDetailedResults(results = null) {
        const data = results || this.currentResults;
        if (!data) {
            alert('No test results available');
            return;
        }
        
        const modal = new bootstrap.Modal(document.getElementById('testResultsModal'));
        const content = document.getElementById('detailedResults');
        
        let html = `
            <div class="row">
                <div class="col-12 mb-4">
                    <h5>Test Summary - ${data.timestamp}</h5>
                    <div class="row">
                        <div class="col-md-3">
                            <div class="card bg-primary text-white">
                                <div class="card-body text-center">
                                    <h4>${data.summary.totalFiles}</h4>
                                    <p class="mb-0">Total Files</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card bg-success text-white">
                                <div class="card-body text-center">
                                    <h4>${data.summary.passedTests}</h4>
                                    <p class="mb-0">Passed</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card bg-warning text-white">
                                <div class="card-body text-center">
                                    <h4>${data.summary.warnings}</h4>
                                    <p class="mb-0">Warnings</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card bg-danger text-white">
                                <div class="card-body text-center">
                                    <h4>${data.summary.errors}</h4>
                                    <p class="mb-0">Errors</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Static Analysis Details
        if (data.details.staticAnalysis.length > 0) {
            html += `
                <div class="mb-4">
                    <h6><i class="fas fa-code"></i> Static Analysis Issues</h6>
                    <div class="accordion" id="staticAnalysisAccordion">
            `;
            
            data.details.staticAnalysis.forEach((item, index) => {
                html += `
                    <div class="accordion-item">
                        <h2 class="accordion-header">
                            <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse${index}">
                                ${item.file} (${item.issues.length} issues)
                            </button>
                        </h2>
                        <div id="collapse${index}" class="accordion-collapse collapse" data-bs-parent="#staticAnalysisAccordion">
                            <div class="accordion-body">
                `;
                
                item.issues.forEach(issue => {
                    const severityClass = {
                        'error': 'danger',
                        'warning': 'warning',
                        'info': 'info'
                    }[issue.severity] || 'secondary';
                    
                    html += `
                        <div class="alert alert-${severityClass} py-2">
                            <div class="d-flex justify-content-between">
                                <strong>Line ${issue.line}</strong>
                                <span class="badge bg-${severityClass}">${issue.severity}</span>
                            </div>
                            <div>${issue.message}</div>
                            <code class="small">${this.escapeHtml(issue.code)}</code>
                        </div>
                    `;
                });
                
                html += `
                            </div>
                        </div>
                    </div>
                `;
            });
            
            html += `</div></div>`;
        }
        
        // Recommendations
        if (data.details.recommendations.length > 0) {
            html += `
                <div class="mb-4">
                    <h6><i class="fas fa-lightbulb"></i> Recommendations</h6>
                    <div class="row">
            `;
            
            data.details.recommendations.forEach(rec => {
                const priorityClass = {
                    'high': 'danger',
                    'medium': 'warning',
                    'low': 'success'
                }[rec.priority] || 'secondary';
                
                html += `
                    <div class="col-md-6 mb-3">
                        <div class="card">
                            <div class="card-body">
                                <div class="d-flex justify-content-between align-items-start mb-2">
                                    <h6 class="card-title">${rec.title}</h6>
                                    <span class="badge bg-${priorityClass}">${rec.priority}</span>
                                </div>
                                <p class="card-text small">${rec.description}</p>
                                <div class="small text-muted">
                                    <strong>Category:</strong> ${rec.category}<br>
                                    <strong>Implementation:</strong> ${rec.implementation}
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            html += `</div></div>`;
        }
        
        content.innerHTML = html;
        modal.show();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize dashboard
const dashboard = new TestDashboard();