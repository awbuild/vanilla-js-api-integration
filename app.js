console.log("app.js loaded");

const searchInput = document.querySelector("#search-input");
const searchButton = document.querySelector("#search-button");
const stockDetailsContent = document.querySelector("#stock-details-content");

function showError(message) {
  console.log("showing error:", message);
  const errorDiv = document.querySelector("#error-message");
  errorDiv.textContent = message;
  errorDiv.style.display = "block";
}

function hideError() {
  const errorDiv = document.querySelector("#error-message");
  errorDiv.style.display = "none";
}

async function searchStock() {
  const stockSymbol = searchInput.value.trim().toUpperCase();
  console.log("searchStock called with:", stockSymbol);

  hideError();

  if (stockSymbol === "") {
    console.log("empty input, stopping");
    showError("Please enter a stock symbol.");
    return;
  }

  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${stockSymbol}&apikey=${API_KEY}`;
  console.log("fetching:", url);

  try {
    const response = await fetch(url);
    console.log("response status:", response.status);

    if (!response.ok) {
      showError("API error. Try again later.");
      return;
    }

    const data = await response.json();
    console.log("data received:", data);

    const stockInfo = data["Global Quote"];
    console.log("stockInfo:", stockInfo);

    if (!stockInfo || !stockInfo["05. price"]) {
      console.log("no stock found");
      showError("Stock not found. Try a valid symbol like CEVA.");
      return;
    }

    const symbol = stockInfo["01. symbol"];
    const price = parseFloat(stockInfo["05. price"]).toFixed(2);
    const change = parseFloat(stockInfo["09. change"]).toFixed(2);
    const changePercent = stockInfo["10. change percent"];
    console.log("symbol:", symbol, "price:", price, "change:", change);

    const changeColor = change >= 0 ? "green" : "red";

    // load saved shares for this stock
    const savedPortfolio = JSON.parse(localStorage.getItem("portfolio")) || {};
    const savedShares = savedPortfolio[symbol]
      ? savedPortfolio[symbol].shares
      : 0;
    const totalValue = (savedShares * price).toFixed(2);
    console.log("saved shares:", savedShares);

    stockDetailsContent.innerHTML = `
      <h3>${symbol}</h3>
      <p>Price: $${price}</p>
      <p style="color: ${changeColor}">Change: ${change} (${changePercent})</p>
      <br>
      <p id="shares-owned">Shares owned: ${savedShares}</p>
      <p id="position-value">Total value: $${totalValue}</p>
      <br>
      <input type="number" id="shares-input" placeholder="Enter shares" value="${savedShares}" />
      <button id="save-shares-button">Save Shares</button>
      <button id="add-to-watchlist-button">Add to Watchlist</button>
    `;

    // attach save shares button event after it's added to the page
    const saveSharesButton = document.querySelector("#save-shares-button");
    saveSharesButton.addEventListener("click", function () {
      saveShares(symbol, price);
    });

    // attach watchlist button event after it's added to the page
    const addToWatchlistButton = document.querySelector(
      "#add-to-watchlist-button",
    );
    addToWatchlistButton.addEventListener("click", function () {
      addToWatchlist(symbol);
    });
  } catch (error) {
    console.log("something went wrong:", error);
    showError("Network error. Check your connection and try again.");
  }
}

function saveShares(symbol, price) {
  const sharesInput = document.querySelector("#shares-input");
  const numberOfShares = parseFloat(sharesInput.value);
  console.log("saving shares for", symbol, ":", numberOfShares);

  const savedPortfolio = JSON.parse(localStorage.getItem("portfolio")) || {};

  savedPortfolio[symbol] = {
    shares: numberOfShares,
    price: price,
  };

  // save updated portfolio to localStorage
  localStorage.setItem("portfolio", JSON.stringify(savedPortfolio));
  console.log("portfolio saved:", savedPortfolio);

  const totalValue = (numberOfShares * price).toFixed(2);
  document.querySelector("#shares-owned").textContent =
    "Shares owned: " + numberOfShares;
  document.querySelector("#position-value").textContent =
    "Total value: $" + totalValue;

  updatePortfolioTotal();
}

function updatePortfolioTotal() {
  const savedPortfolio = JSON.parse(localStorage.getItem("portfolio")) || {};
  console.log("calculating portfolio total:", savedPortfolio);

  let total = 0;

  for (const symbol in savedPortfolio) {
    const shares = savedPortfolio[symbol].shares;
    const price = savedPortfolio[symbol].price;
    total += shares * price;
  }

  console.log("total:", total);
  document.querySelector("#total-portfolio-value").textContent =
    "Portfolio Value: $" + total.toFixed(2);
}

function addToWatchlist(symbol) {
  console.log("addToWatchlist called with:", symbol);

  const watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];

  if (watchlist.includes(symbol)) {
    console.log(symbol, "already in watchlist");
    return;
  }

  watchlist.push(symbol);
  localStorage.setItem("watchlist", JSON.stringify(watchlist));
  console.log("watchlist saved:", watchlist);

  renderWatchlist();
}

function removeFromWatchlist(symbol) {
  console.log("removeFromWatchlist called with:", symbol);

  let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];

  watchlist = watchlist.filter(function (item) {
    return item !== symbol;
  });

  localStorage.setItem("watchlist", JSON.stringify(watchlist));
  console.log("watchlist after remove:", watchlist);

  renderWatchlist();
}

function renderWatchlist() {
  const watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
  console.log("rendering watchlist:", watchlist);

  const watchlistItems = document.querySelector("#watchlist-items");

  if (watchlist.length === 0) {
    watchlistItems.innerHTML = "<p>No stocks in watchlist.</p>";
    return;
  }

  watchlistItems.innerHTML = "";

  watchlist.forEach(function (symbol) {
    const item = document.createElement("div");
    item.innerHTML = `
      <span>${symbol}</span>
      <button onclick="removeFromWatchlist('${symbol}')">Remove</button>
    `;
    watchlistItems.appendChild(item);
  });
}

searchButton.addEventListener("click", searchStock);

// run on page load
updatePortfolioTotal();
renderWatchlist();
