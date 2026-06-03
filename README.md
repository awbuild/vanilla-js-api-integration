# Stock Tracker

A vanilla JavaScript app that lets you search for stocks, track your portfolio, and save a watchlist.

## Tech Stack

- HTML
- CSS
- JavaScript
- Alpha Vantage API
- localStorage

## Features

- Search stocks by symbol
- View current price and daily change
- Track shares owned and total position value
- Save stocks to a watchlist
- Portfolio total updates automatically
- Data persists on page refresh

## Setup

1. Clone the repository
2. Get a free API key from https://www.alphavantage.co/support/#api-key
3. Create a `config.js` file in the project folder
4. Add your key: `const API_KEY = "your-key-here";`
5. Open `index.html` in your browser

## Environment Variables

`config.js` is not included in the repo for security. You must create it yourself with your own API key.

## Known Issues

- Alpha Vantage free tier is limited to 25 requests per day