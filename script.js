// Global variables
let rawData = [];
let filteredData = [];
let charts = {};

// Load CSV data on page load
document.addEventListener('DOMContentLoaded', () => {
    loadData();
});

// Load and parse CSV file
function loadData() {
    Papa.parse('Toyota_Stock_Prices_1980_2026.csv', {
        download: true,
        header: true,
        dynamicTyping: true,
        complete: function(results) {
            rawData = processData(results.data);
            initializeFilters();
            filteredData = [...rawData];
            updateDashboard();
        },
        error: function(error) {
            console.error('Error loading CSV:', error);
            alert('Error loading data file. Please ensure Toyota_Stock_Prices_1980_2026.csv is in the same folder.');
        }
    });
}

// Process raw CSV data
function processData(data) {
    return data.filter(row => row.Date).map((row, index, array) => {
        const prevClose = index > 0 ? array[index - 1].Close : row.Close;
        const dailyReturn = prevClose ? ((row.Close - prevClose) / prevClose * 100) : 0;
        
        return {
            date: new Date(row.Date),
            open: parseFloat(row.Open) || 0,
            high: parseFloat(row.High) || 0,
            low: parseFloat(row.Low) || 0,
            close: parseFloat(row.Close) || 0,
            volume: parseInt(row.Volume) || 0,
            dailyReturn: dailyReturn,
            year: new Date(row.Date).getFullYear(),
            month: new Date(row.Date).getMonth()
        };
    });
}

// Initialize year filters
function initializeFilters() {
    const years = [...new Set(rawData.map(d => d.year))].sort();
    const startYearSelect = document.getElementById('startYear');
    const endYearSelect = document.getElementById('endYear');
    
    years.forEach(year => {
        startYearSelect.add(new Option(year, year));
        endYearSelect.add(new Option(year, year));
    });
    
    startYearSelect.value = years[0];
    endYearSelect.value = years[years.length - 1];
    
    document.getElementById('applyFilters').addEventListener('click', applyFilters);
}

// Apply filters
function applyFilters() {
    const startYear = parseInt(document.getElementById('startYear').value);
    const endYear = parseInt(document.getElementById('endYear').value);
    
    if (startYear > endYear) {
        alert('Start year must be before end year!');
        return;
    }
    
    filteredData = rawData.filter(d => d.year >= startYear && d.year <= endYear);
    updateDashboard();
}

// Update entire dashboard
function updateDashboard() {
    updateMetrics();
    updateMainChart();
    updateVolumeChart();
    updateReturnsChart();
    updateYearlyCharts();
    updateMonthlyChart();
    updateTable();
}

// Update key metrics
function updateMetrics() {
    if (filteredData.length === 0) return;
    
    const currentData = filteredData[filteredData.length - 1];
    const highestPrice = Math.max(...filteredData.map(d => d.high));
    const lowestPrice = Math.min(...filteredData.map(d => d.low));
    const totalVolume = filteredData.reduce((sum, d) => sum + d.volume, 0);
    const avgReturn = filteredData.reduce((sum, d) => sum + d.dailyReturn, 0) / filteredData.length;
    
    const highestData = filteredData.find(d => d.high === highestPrice);
    const lowestData = filteredData.find(d => d.low === lowestPrice);
    
    document.getElementById('currentPrice').textContent = `$${currentData.close.toFixed(2)}`;
    
    const changeElement = document.getElementById('currentChange');
    changeElement.textContent = `${currentData.dailyReturn.toFixed(2)}%`;
    changeElement.className = `metric-change ${currentData.dailyReturn >= 0 ? 'positive' : 'negative'}`;
    
    document.getElementById('highestPrice').textContent = `$${highestPrice.toFixed(2)}`;
    document.getElementById('highestDate').textContent = highestData.date.toLocaleDateString();
    
    document.getElementById('lowestPrice').textContent = `$${lowestPrice.toFixed(2)}`;
    document.getElementById('lowestDate').textContent = lowestData.date.toLocaleDateString();
    
    document.getElementById('totalVolume').textContent = totalVolume.toLocaleString();
    document.getElementById('avgReturn').textContent = `${avgReturn.toFixed(2)}%`;
}

// Update main price chart
function updateMainChart() {
    const ctx = document.getElementById('mainChart').getContext('2d');
    const chartType = document.getElementById('chartType').value;
    
    // Calculate moving averages
    const ma30 = calculateMovingAverage(filteredData.map(d => d.close), 30);
    const ma90 = calculateMovingAverage(filteredData.map(d => d.close), 90);
    
    if (charts.main) charts.main.destroy();
    
    let config;
    
    // Handle different chart types
    if (chartType === 'candlestick') {
        // Candlestick chart using bar chart
        config = {
            type: 'bar',
            data: {
                labels: filteredData.map(d => d.date.toLocaleDateString()),
                datasets: [{
                    label: 'High-Low Range',
                    data: filteredData.map(d => [d.low, d.high]),
                    backgroundColor: filteredData.map(d => d.close >= d.open ? 'rgba(34, 197, 94, 0.6)' : 'rgba(239, 68, 68, 0.6)'),
                    borderColor: filteredData.map(d => d.close >= d.open ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)'),
                    borderWidth: 1,
                    barPercentage: 0.9
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const dataIndex = context.dataIndex;
                                const item = filteredData[dataIndex];
                                return [
                                    `Open: $${item.open.toFixed(2)}`,
                                    `High: $${item.high.toFixed(2)}`,
                                    `Low: $${item.low.toFixed(2)}`,
                                    `Close: $${item.close.toFixed(2)}`
                                ];
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        ticks: {
                            maxTicksLimit: 10
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Price ($)'
                        }
                    }
                }
            }
        };
    } else if (chartType === 'radar') {
        // Radar chart showing recent performance metrics
        const recent10 = filteredData.slice(-10);
        config = {
            type: 'radar',
            data: {
                labels: recent10.map(d => d.date.toLocaleDateString()),
                datasets: [{
                    label: 'Close Price',
                    data: recent10.map(d => d.close),
                    backgroundColor: 'rgba(102, 126, 234, 0.2)',
                    borderColor: 'rgb(102, 126, 234)',
                    pointBackgroundColor: 'rgb(102, 126, 234)',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: 'rgb(102, 126, 234)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index'
                    }
                },
                scales: {
                    r: {
                        beginAtZero: false
                    }
                }
            }
        };
    } else {
        // Standard chart types (line, area, bar, scatter, step)
        config = {
            type: chartType === 'area' ? 'line' : (chartType === 'step' ? 'line' : chartType),
            data: {
                labels: filteredData.map(d => d.date.toLocaleDateString()),
                datasets: [{
                    label: 'Close Price',
                    data: filteredData.map(d => d.close),
                    borderColor: 'rgb(102, 126, 234)',
                    backgroundColor: chartType === 'area' ? 'rgba(102, 126, 234, 0.2)' : 'rgb(102, 126, 234)',
                    fill: chartType === 'area',
                    stepped: chartType === 'step' ? 'before' : false,
                    tension: chartType === 'step' ? 0 : 0.4,
                    pointRadius: 0
                }, {
                    label: '30-Day MA',
                    data: ma30,
                    borderColor: 'rgb(255, 159, 64)',
                    backgroundColor: 'transparent',
                    borderDash: [5, 5],
                    tension: 0.4,
                    pointRadius: 0
                }, {
                    label: '90-Day MA',
                    data: ma90,
                    borderColor: 'rgb(75, 192, 192)',
                    backgroundColor: 'transparent',
                    borderDash: [5, 5],
                    tension: 0.4,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    x: {
                        display: true,
                        ticks: {
                            maxTicksLimit: 10
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Price ($)'
                        }
                    }
                }
            }
        };
    }
    
    charts.main = new Chart(ctx, config);
}

// Calculate moving average
function calculateMovingAverage(data, window) {
    const result = [];
    for (let i = 0; i < data.length; i++) {
        if (i < window - 1) {
            result.push(null);
        } else {
            const sum = data.slice(i - window + 1, i + 1).reduce((a, b) => a + b, 0);
            result.push(sum / window);
        }
    }
    return result;
}

// Update volume chart
function updateVolumeChart() {
    const ctx = document.getElementById('volumeChart').getContext('2d');
    
    if (charts.volume) charts.volume.destroy();
    
    // Sample data for better performance (show every 10th point if too many)
    const sampleRate = filteredData.length > 500 ? 10 : 1;
    const sampledData = filteredData.filter((_, i) => i % sampleRate === 0);
    
    charts.volume = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sampledData.map(d => d.date.toLocaleDateString()),
            datasets: [{
                label: 'Volume',
                data: sampledData.map(d => d.volume),
                backgroundColor: 'rgba(54, 162, 235, 0.7)',
                borderColor: 'rgb(54, 162, 235)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    display: true,
                    ticks: {
                        maxTicksLimit: 10
                    }
                },
                y: {
                    display: true,
                    title: {
                        display: true,
                        text: 'Volume'
                    }
                }
            }
        }
    });
}

// Update returns distribution chart
function updateReturnsChart() {
    const ctx = document.getElementById('returnsChart').getContext('2d');
    
    if (charts.returns) charts.returns.destroy();
    
    // Create histogram data
    const returns = filteredData.map(d => d.dailyReturn).filter(r => !isNaN(r) && isFinite(r));
    const bins = createHistogram(returns, 50);
    
    charts.returns = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: bins.labels,
            datasets: [{
                label: 'Frequency',
                data: bins.values,
                backgroundColor: 'rgba(102, 126, 234, 0.7)',
                borderColor: 'rgb(102, 126, 234)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    display: true,
                    title: {
                        display: true,
                        text: 'Daily Return (%)'
                    }
                },
                y: {
                    display: true,
                    title: {
                        display: true,
                        text: 'Frequency'
                    }
                }
            }
        }
    });
}

// Create histogram
function createHistogram(data, numBins) {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const binSize = (max - min) / numBins;
    
    const bins = Array(numBins).fill(0);
    const labels = [];
    
    data.forEach(value => {
        const binIndex = Math.min(Math.floor((value - min) / binSize), numBins - 1);
        bins[binIndex]++;
    });
    
    for (let i = 0; i < numBins; i++) {
        labels.push((min + i * binSize).toFixed(2));
    }
    
    return { labels, values: bins };
}

// Update yearly charts
function updateYearlyCharts() {
    const yearlyData = {};
    
    filteredData.forEach(d => {
        if (!yearlyData[d.year]) {
            yearlyData[d.year] = {
                prices: [],
                volumes: 0
            };
        }
        yearlyData[d.year].prices.push(d.close);
        yearlyData[d.year].volumes += d.volume;
    });
    
    const years = Object.keys(yearlyData).sort();
    const avgPrices = years.map(year => {
        const prices = yearlyData[year].prices;
        return prices.reduce((a, b) => a + b, 0) / prices.length;
    });
    const totalVolumes = years.map(year => yearlyData[year].volumes);
    
    // Yearly price chart
    const ctxPrice = document.getElementById('yearlyPriceChart').getContext('2d');
    if (charts.yearlyPrice) charts.yearlyPrice.destroy();
    
    charts.yearlyPrice = new Chart(ctxPrice, {
        type: 'bar',
        data: {
            labels: years,
            datasets: [{
                label: 'Average Price',
                data: avgPrices,
                backgroundColor: 'rgba(153, 102, 255, 0.7)',
                borderColor: 'rgb(153, 102, 255)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Price ($)'
                    }
                }
            }
        }
    });
    
    // Yearly volume chart
    const ctxVolume = document.getElementById('yearlyVolumeChart').getContext('2d');
    if (charts.yearlyVolume) charts.yearlyVolume.destroy();
    
    charts.yearlyVolume = new Chart(ctxVolume, {
        type: 'line',
        data: {
            labels: years,
            datasets: [{
                label: 'Total Volume',
                data: totalVolumes,
                borderColor: 'rgb(255, 99, 132)',
                backgroundColor: 'rgba(255, 99, 132, 0.2)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Volume'
                    }
                }
            }
        }
    });
}

// Update monthly chart
function updateMonthlyChart() {
    const monthlyData = Array(12).fill(0).map(() => []);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    filteredData.forEach(d => {
        monthlyData[d.month].push(d.close);
    });
    
    const avgByMonth = monthlyData.map(prices => {
        if (prices.length === 0) return 0;
        return prices.reduce((a, b) => a + b, 0) / prices.length;
    });
    
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    if (charts.monthly) charts.monthly.destroy();
    
    charts.monthly = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthNames,
            datasets: [{
                label: 'Average Price',
                data: avgByMonth,
                backgroundColor: 'rgba(75, 192, 192, 0.7)',
                borderColor: 'rgb(75, 192, 192)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Average Price ($)'
                    }
                }
            }
        }
    });
}

// Update data table
function updateTable(showAll = false) {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';
    
    const dataToShow = showAll ? filteredData : filteredData.slice(-50);
    const reversedData = [...dataToShow].reverse();
    
    reversedData.forEach(d => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${d.date.toLocaleDateString()}</td>
            <td>$${d.open.toFixed(2)}</td>
            <td>$${d.high.toFixed(2)}</td>
            <td>$${d.low.toFixed(2)}</td>
            <td>$${d.close.toFixed(2)}</td>
            <td>${d.volume.toLocaleString()}</td>
            <td style="color: ${d.dailyReturn >= 0 ? 'green' : 'red'}">${d.dailyReturn.toFixed(2)}%</td>
        `;
    });
}

// Show all data button
document.getElementById('showAllData').addEventListener('click', () => {
    updateTable(true);
});

// Chart type change listener
document.getElementById('chartType').addEventListener('change', () => {
    updateMainChart();
});
