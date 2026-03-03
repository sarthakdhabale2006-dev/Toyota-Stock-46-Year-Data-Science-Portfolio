import streamlit as st
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from datetime import datetime
import numpy as np

# Page configuration
st.set_page_config(
    page_title="Toyota Stock Dashboard",
    page_icon="🚗",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS
st.markdown("""
    <style>
    .main {
        padding: 0rem 1rem;
    }
    .metric-card {
        background-color: #f0f2f6;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 2px 2px 5px rgba(0,0,0,0.1);
    }
    </style>
    """, unsafe_allow_html=True)

# Load data
@st.cache_data
def load_data():
    df = pd.read_csv('Toyota_Stock_Prices_1980_2026.csv')
    df['Date'] = pd.to_datetime(df['Date'])
    df['Year'] = df['Date'].dt.year
    df['Month'] = df['Date'].dt.month
    df['Month_Name'] = df['Date'].dt.strftime('%B')
    df['Day_of_Week'] = df['Date'].dt.day_name()
    df['Daily_Return'] = df['Close'].pct_change() * 100
    df['Price_Range'] = df['High'] - df['Low']
    df['MA_30'] = df['Close'].rolling(window=30).mean()
    df['MA_90'] = df['Close'].rolling(window=90).mean()
    df['MA_365'] = df['Close'].rolling(window=365).mean()
    return df

# Load the data
df = load_data()

# Title and Header
st.title("🚗 Toyota Stock Price Dashboard (1980-2026)")
st.markdown("---")

# Sidebar filters
st.sidebar.header("📊 Filters")
years = sorted(df['Year'].unique())
start_year = st.sidebar.selectbox("Start Year", years, index=0)
end_year = st.sidebar.selectbox("End Year", years, index=len(years)-1)

# Filter data based on year selection
filtered_df = df[(df['Year'] >= start_year) & (df['Year'] <= end_year)]

# Key Metrics
st.header("📈 Key Metrics")
col1, col2, col3, col4, col5 = st.columns(5)

with col1:
    st.metric(
        "Current Price",
        f"${filtered_df['Close'].iloc[-1]:.2f}",
        f"{filtered_df['Daily_Return'].iloc[-1]:.2f}%"
    )

with col2:
    st.metric(
        "Highest Price",
        f"${filtered_df['High'].max():.2f}",
        filtered_df[filtered_df['High'] == filtered_df['High'].max()]['Date'].dt.strftime('%Y-%m-%d').values[0]
    )

with col3:
    st.metric(
        "Lowest Price",
        f"${filtered_df['Low'].min():.2f}",
        filtered_df[filtered_df['Low'] == filtered_df['Low'].min()]['Date'].dt.strftime('%Y-%m-%d').values[0]
    )

with col4:
    st.metric(
        "Total Volume",
        f"{filtered_df['Volume'].sum():,.0f}",
        "shares traded"
    )

with col5:
    avg_return = filtered_df['Daily_Return'].mean()
    st.metric(
        "Avg Daily Return",
        f"{avg_return:.2f}%",
        "daily"
    )

st.markdown("---")

# Main Chart - Stock Price Over Time
st.header("📊 Stock Price Analysis")

chart_type = st.radio(
    "Select Chart Type",
    ["Line Chart", "Candlestick Chart", "Area Chart"],
    horizontal=True
)

if chart_type == "Line Chart":
    fig = go.Figure()
    fig.add_trace(go.Scatter(
        x=filtered_df['Date'],
        y=filtered_df['Close'],
        mode='lines',
        name='Close Price',
        line=dict(color='#1f77b4', width=2)
    ))
    fig.add_trace(go.Scatter(
        x=filtered_df['Date'],
        y=filtered_df['MA_30'],
        mode='lines',
        name='30-Day MA',
        line=dict(color='orange', width=1.5, dash='dash')
    ))
    fig.add_trace(go.Scatter(
        x=filtered_df['Date'],
        y=filtered_df['MA_90'],
        mode='lines',
        name='90-Day MA',
        line=dict(color='green', width=1.5, dash='dash')
    ))
    fig.update_layout(
        title="Toyota Stock Price with Moving Averages",
        xaxis_title="Date",
        yaxis_title="Price ($)",
        hovermode='x unified',
        height=500
    )
    st.plotly_chart(fig, use_container_width=True)

elif chart_type == "Candlestick Chart":
    fig = go.Figure(data=[go.Candlestick(
        x=filtered_df['Date'],
        open=filtered_df['Open'],
        high=filtered_df['High'],
        low=filtered_df['Low'],
        close=filtered_df['Close'],
        name='OHLC'
    )])
    fig.update_layout(
        title="Toyota Stock Price - Candlestick Chart",
        xaxis_title="Date",
        yaxis_title="Price ($)",
        height=500
    )
    st.plotly_chart(fig, use_container_width=True)

else:  # Area Chart
    fig = go.Figure()
    fig.add_trace(go.Scatter(
        x=filtered_df['Date'],
        y=filtered_df['Close'],
        fill='tozeroy',
        mode='lines',
        name='Close Price',
        line=dict(color='#1f77b4')
    ))
    fig.update_layout(
        title="Toyota Stock Price - Area Chart",
        xaxis_title="Date",
        yaxis_title="Price ($)",
        height=500
    )
    st.plotly_chart(fig, use_container_width=True)

st.markdown("---")

# Two column layout for additional charts
col1, col2 = st.columns(2)

with col1:
    st.subheader("📊 Trading Volume Over Time")
    fig_volume = px.bar(
        filtered_df,
        x='Date',
        y='Volume',
        title="Daily Trading Volume",
        color='Volume',
        color_continuous_scale='Blues'
    )
    fig_volume.update_layout(height=400)
    st.plotly_chart(fig_volume, use_container_width=True)

with col2:
    st.subheader("📈 Daily Returns Distribution")
    fig_returns = px.histogram(
        filtered_df.dropna(),
        x='Daily_Return',
        nbins=50,
        title="Distribution of Daily Returns (%)",
        color_discrete_sequence=['#1f77b4']
    )
    fig_returns.update_layout(
        xaxis_title="Daily Return (%)",
        yaxis_title="Frequency",
        height=400
    )
    st.plotly_chart(fig_returns, use_container_width=True)

st.markdown("---")

# Yearly Analysis
st.header("📅 Yearly Analysis")

yearly_stats = filtered_df.groupby('Year').agg({
    'Close': ['mean', 'min', 'max'],
    'Volume': 'sum',
    'Daily_Return': 'mean'
}).reset_index()
yearly_stats.columns = ['Year', 'Avg Close', 'Min Close', 'Max Close', 'Total Volume', 'Avg Daily Return']

col1, col2 = st.columns(2)

with col1:
    fig_yearly = px.bar(
        yearly_stats,
        x='Year',
        y='Avg Close',
        title="Average Closing Price by Year",
        color='Avg Close',
        color_continuous_scale='Viridis'
    )
    fig_yearly.update_layout(height=400)
    st.plotly_chart(fig_yearly, use_container_width=True)

with col2:
    fig_volume_yearly = px.line(
        yearly_stats,
        x='Year',
        y='Total Volume',
        title="Total Trading Volume by Year",
        markers=True
    )
    fig_volume_yearly.update_layout(height=400)
    st.plotly_chart(fig_volume_yearly, use_container_width=True)

st.markdown("---")

# Monthly Analysis
st.header("📆 Monthly Patterns")

monthly_avg = filtered_df.groupby('Month_Name')['Close'].mean().reindex([
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
])

fig_monthly = px.bar(
    x=monthly_avg.index,
    y=monthly_avg.values,
    title="Average Stock Price by Month",
    labels={'x': 'Month', 'y': 'Average Close Price ($)'},
    color=monthly_avg.values,
    color_continuous_scale='RdYlGn'
)
fig_monthly.update_layout(height=400)
st.plotly_chart(fig_monthly, use_container_width=True)

st.markdown("---")

# Volatility Analysis
st.header("📉 Volatility Analysis")

col1, col2 = st.columns(2)

with col1:
    fig_price_range = px.line(
        filtered_df,
        x='Date',
        y='Price_Range',
        title="Daily Price Range (High - Low)",
        color_discrete_sequence=['red']
    )
    fig_price_range.update_layout(height=400)
    st.plotly_chart(fig_price_range, use_container_width=True)

with col2:
    # Rolling volatility (30-day standard deviation of returns)
    filtered_df['Volatility'] = filtered_df['Daily_Return'].rolling(window=30).std()
    fig_volatility = px.line(
        filtered_df.dropna(),
        x='Date',
        y='Volatility',
        title="30-Day Rolling Volatility",
        color_discrete_sequence=['purple']
    )
    fig_volatility.update_layout(height=400)
    st.plotly_chart(fig_volatility, use_container_width=True)

st.markdown("---")

# Data Table
st.header("📋 Raw Data")
show_data = st.checkbox("Show raw data table")

if show_data:
    st.dataframe(
        filtered_df[['Date', 'Open', 'High', 'Low', 'Close', 'Volume', 'Daily_Return']].sort_values('Date', ascending=False),
        use_container_width=True,
        height=400
    )

# Footer
st.markdown("---")
st.markdown("""
    <div style='text-align: center; color: gray;'>
        <p>Toyota Stock Price Dashboard | Data: 1980-2026 | Built with Streamlit</p>
    </div>
    """, unsafe_allow_html=True)
