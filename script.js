    // Global variables
    let tradesDatabase = null;
    let globalLot = 1;
    let monthlyChart = null;
    let pieChart = null;
    const POINT_VALUE = 50;

    // Function to load data from trade.js
    async function loadDataFromFile() {
        try {
            // Dynamically load trade.js
            const script = document.createElement('script');
            script.src = 'trade.js?' + new Date().getTime(); // Cache busting
            script.onload = () => {
                if (typeof TRADES_DATABASE !== 'undefined') {
                    tradesDatabase = TRADES_DATABASE;
                    globalLot = tradesDatabase.globalLot || 1;
                    document.getElementById('currentLotDisplay').innerText = globalLot;
                    document.getElementById('tradeCountIndicator').innerHTML = `📊 ${tradesDatabase.trades.length} trades loaded`;
                    renderAll();
                } else {
                    console.error('trade.js not found or invalid format');
                    showError('Could not load trade.js. Please create the file first.');
                }
            };
            script.onerror = () => {
                showError('trade.js file not found! Creating sample data...');
                createSampleTradeFile();
            };
            document.head.appendChild(script);
        } catch (error) {
            console.error('Error loading trade.js:', error);
            showError('Error loading trade data');
        }
    }

    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.position = 'fixed';
        errorDiv.style.bottom = '20px';
        errorDiv.style.right = '20px';
        errorDiv.style.background = '#b91c1c';
        errorDiv.style.color = 'white';
        errorDiv.style.padding = '12px 20px';
        errorDiv.style.borderRadius = '8px';
        errorDiv.style.zIndex = '1000';
        errorDiv.innerHTML = message;
        document.body.appendChild(errorDiv);
        setTimeout(() => errorDiv.remove(), 3000);
    }

    function showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.style.position = 'fixed';
        successDiv.style.bottom = '20px';
        successDiv.style.right = '20px';
        successDiv.style.background = '#2b6e4f';
        successDiv.style.color = 'white';
        successDiv.style.padding = '12px 20px';
        successDiv.style.borderRadius = '8px';
        successDiv.style.zIndex = '1000';
        successDiv.innerHTML = message;
        document.body.appendChild(successDiv);
        setTimeout(() => successDiv.remove(), 2000);
    }

    function createSampleTradeFile() {
        const sampleData = `// trade.js - Your trading database file
// You can edit this file directly with any text editor

const TRADES_DATABASE = {
    version: "1.0",
    lastUpdated: "${new Date().toISOString()}",
    globalLot: 1,
    trades: [
        {
            id: ${Date.now()},
            date: "${new Date().toISOString().split('T')[0]}",
            points: 46,
            lotUsed: 1,
            notes: "Sample trade - You can edit me!",
            pnlRupee: 2300
        },
        {
            id: ${Date.now() - 86400000},
            date: "${new Date(Date.now() - 86400000).toISOString().split('T')[0]}",
            points: -12,
            lotUsed: 2,
            notes: "Sample loss trade",
            pnlRupee: -1200
        }
    ]
};

// For Node.js compatibility (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TRADES_DATABASE;
}`;
        
        // Create a download link for the sample file
        const blob = new Blob([sampleData], { type: 'application/javascript' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'trade.js';
        a.click();
        URL.revokeObjectURL(url);
        
        showError('Please download trade.js and place it in the same folder as this HTML file, then refresh.');
    }

    function computePnl(points, lot) {
        return points * lot * POINT_VALUE;
    }

    function addTradeToMemory(date, points, lotOverride, notes) {
        if (!date) date = new Date().toISOString().split('T')[0];
        if (isNaN(points)) return false;
        
        const usedLot = (lotOverride && lotOverride !== "") ? parseFloat(lotOverride) : globalLot;
        const pnl = computePnl(points, usedLot);
        
        const newTrade = {
            id: Date.now(),
            date: date,
            points: parseFloat(points),
            lotUsed: usedLot,
            notes: notes || "",
            pnlRupee: pnl
        };
        
        tradesDatabase.trades.push(newTrade);
        tradesDatabase.lastUpdated = new Date().toISOString();
        
        // Download updated file
        downloadUpdatedFile();
        
        renderAll();
        showSuccess('Trade added! Updated trade.js ready for download');
        return true;
    }

    function deleteTradeFromMemory(id) {
        tradesDatabase.trades = tradesDatabase.trades.filter(t => t.id != id);
        tradesDatabase.lastUpdated = new Date().toISOString();
        downloadUpdatedFile();
        renderAll();
        showSuccess('Trade deleted! Updated trade.js ready for download');
    }

    function downloadUpdatedFile() {
        const fileContent = `// trade.js - Automatically updated on ${new Date().toLocaleString()}
// You can edit this file directly - changes will reflect on refresh

const TRADES_DATABASE = ${JSON.stringify(tradesDatabase, null, 2)};

// For Node.js compatibility
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TRADES_DATABASE;
}`;
        
        const blob = new Blob([fileContent], { type: 'application/javascript' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'trade.js';
        a.click();
        URL.revokeObjectURL(url);
    }

    function getStats() {
        const trades = tradesDatabase?.trades || [];
        const totalTrades = trades.length;
        const totalNetPnl = trades.reduce((sum, t) => sum + t.pnlRupee, 0);
        const winningTrades = trades.filter(t => t.pnlRupee > 0).length;
        const winRatio = totalTrades === 0 ? 0 : (winningTrades / totalTrades * 100);
        const todayStr = new Date().toISOString().split('T')[0];
        const todayTrades = trades.filter(t => t.date === todayStr);
        const todayPL = todayTrades.reduce((s, t) => s + t.pnlRupee, 0);
        
        return { totalTrades, totalNetPnl, winRatio, todayPL };
    }

    function renderAll() {
        if (!tradesDatabase) return;
        
        const stats = getStats();
        document.getElementById('totalTradesCount').innerText = stats.totalTrades;
        document.getElementById('netProfitAmount').innerHTML = `₹${stats.totalNetPnl.toFixed(2)}`;
        document.getElementById('winRatio').innerHTML = stats.winRatio.toFixed(1) + '%';
        document.getElementById('todayPL').innerHTML = `₹${stats.todayPL.toFixed(2)}`;
        
        // Render table
        const tbody = document.getElementById('tradesTableBody');
        if (tradesDatabase.trades.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No trades yet. Add trades via form or edit trade.js directly</td></tr>';
        } else {
            let rows = '';
            const sorted = [...tradesDatabase.trades].sort((a,b) => b.date.localeCompare(a.date));
            for (let t of sorted) {
                const pnlClass = t.pnlRupee >= 0 ? 'profit-positive' : 'profit-negative';
                const pnlFormatted = (t.pnlRupee >= 0 ? '+' : '') + t.pnlRupee.toFixed(2);
                rows += `<tr>
                    <td>${t.date}</td>
                    <td>${t.points > 0 ? '+' : ''}${t.points}</td>
                    <td>${t.lotUsed}</td>
                    <td><span class="${pnlClass}">₹${pnlFormatted}</span></td>
                    <td>${t.notes || '-'}</td>
                    <td><button class="delete-btn" data-id="${t.id}"><i class="fas fa-trash-alt"></i></button></td>
                </tr>`;
            }
            tbody.innerHTML = rows;
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseFloat(btn.getAttribute('data-id'));
                    if (confirm('Delete this trade? Changes will be saved to trade.js')) {
                        deleteTradeFromMemory(id);
                    }
                });
            });
        }
        
        updateCharts();
    }

    function updateCharts() {
        if (!tradesDatabase) return;
        
        // Monthly data
        const monthlyMap = new Map();
        tradesDatabase.trades.forEach(t => {
            const monthKey = t.date.substring(0,7);
            if (!monthlyMap.has(monthKey)) monthlyMap.set(monthKey, 0);
            monthlyMap.set(monthKey, monthlyMap.get(monthKey) + t.pnlRupee);
        });
        
        const sortedMonths = Array.from(monthlyMap.keys()).sort();
        const last6Months = sortedMonths.slice(-6);
        const values = last6Months.map(m => monthlyMap.get(m));
        
        if (monthlyChart) monthlyChart.destroy();
        const ctxBar = document.getElementById('monthlyBarChart').getContext('2d');
        monthlyChart = new Chart(ctxBar, {
            type: 'bar',
            data: { labels: last6Months.length ? last6Months : ['No Data'], datasets: [{ label: 'P&L (₹)', data: values.length ? values : [0], backgroundColor: '#2c6e9e' }] }
        });
        
        // Pie chart
        const wins = tradesDatabase.trades.filter(t => t.pnlRupee > 0).length;
        const losses = tradesDatabase.trades.filter(t => t.pnlRupee < 0).length;
        if (pieChart) pieChart.destroy();
        const ctxPie = document.getElementById('winLossPieChart').getContext('2d');
        pieChart = new Chart(ctxPie, {
            type: 'pie',
            data: { labels: ['Winning Trades', 'Losing Trades'], datasets: [{ data: [wins, losses], backgroundColor: ['#2b9348', '#d00000'] }] }
        });
    }

    // Event listeners
    document.getElementById('lotIncrease').addEventListener('click', () => {
        globalLot++;
        document.getElementById('currentLotDisplay').innerText = globalLot;
        tradesDatabase.globalLot = globalLot;
        downloadUpdatedFile();
        showSuccess(`Lot size updated to ${globalLot}`);
    });
    
    document.getElementById('lotDecrease').addEventListener('click', () => {
        if (globalLot > 1) globalLot--;
        document.getElementById('currentLotDisplay').innerText = globalLot;
        tradesDatabase.globalLot = globalLot;
        downloadUpdatedFile();
        showSuccess(`Lot size updated to ${globalLot}`);
    });
    
    document.getElementById('addTradeBtn').addEventListener('click', () => {
        const date = document.getElementById('tradeDate').value;
        const points = document.getElementById('pointsInput').value;
        const lotOverride = document.getElementById('lotOverride').value;
        const notes = document.getElementById('tradeNote').value;
        
        if (!points || isNaN(parseFloat(points))) {
            alert('Please enter valid points');
            return;
        }
        
        addTradeToMemory(date, parseFloat(points), lotOverride, notes);
        
        // Clear form
        document.getElementById('pointsInput').value = '';
        document.getElementById('lotOverride').value = '';
        document.getElementById('tradeNote').value = '';
    });
    
    document.getElementById('tradeDate').value = new Date().toISOString().split('T')[0];
    
    // Initialize
    loadDataFromFile();