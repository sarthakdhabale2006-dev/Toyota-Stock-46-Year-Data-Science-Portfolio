# Toyota Stock Price Dashboard

An interactive sales/stock analysis dashboard built with **HTML, CSS, and JavaScript** for analyzing Toyota stock prices from 1980 to 2026.

## Features

- 📈 **Key Metrics**: Current price, highest/lowest prices, total volume, and average daily return
- 📊 **Interactive Charts**: Line charts, area charts, and bar charts with moving averages (30-day & 90-day)
- 📅 **Yearly & Monthly Analysis**: Trends and patterns over time
- 📉 **Distribution Analysis**: Daily returns histogram and trading volume visualization
- 🔍 **Data Filtering**: Filter by year range
- 📋 **Raw Data View**: Browse the complete dataset in an interactive table
- 🎨 **Modern UI**: Beautiful gradient design with responsive layout

## Files

- `index.html` - Main dashboard structure
- `style.css` - Styling and responsive design
- `script.js` - Data processing and chart rendering
- `Toyota_Stock_Prices_1980_2026.csv` - Stock price data

## Installation

**No installation required!** This is a pure HTML/CSS/JavaScript application.

## Usage

Simply open `index.html` in your web browser:

### Option 1: Double-click

Double-click the `index.html` file to open it in your default browser.

### Option 2: Live Server (Recommended)

For better performance, use a local web server:

**Using Python:**

```bash
python -m http.server 8000
```

Then open: <http://localhost:8000>

**Using Node.js (http-server):**

```bash
npx http-server
```

**Using VS Code:**
Install "Live Server" extension and click "Go Live" button.

## Data

The dashboard uses `Toyota_Stock_Prices_1980_2026.csv` containing:

- Date
- Open, High, Low, Close prices
- Trading Volume

## Technologies Used

- **HTML5**: Structure and content
- **CSS3**: Modern styling with gradients and animations
- **JavaScript (ES6+)**: Data processing and interactivity
- **Chart.js**: Beautiful, responsive charts (<https://www.chartjs.org/>)
- **PapaParse**: CSV file parsing (<https://www.papaparse.com/>)

## Browser Compatibility

Works on all modern browsers:

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Features Breakdown

### Interactive Charts

- **Main Price Chart**: Switch between line, area, and bar chart views
- **Moving Averages**: 30-day and 90-day moving average overlays
- **Volume Analysis**: Historical trading volume visualization
- **Returns Distribution**: Histogram showing daily return patterns

### Year-Based Filtering

Use the filter controls at the top to:

- Select start and end years
- View specific time periods
- Compare different eras

### Data Table

- View recent data by default
- Click "Show All Data" to see complete dataset
- Sortable columns
- Color-coded returns (green for positive, red for negative)
