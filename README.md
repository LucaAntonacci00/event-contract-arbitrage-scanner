# Event Contract Arbitrage Scanner

A real-time arbitrage scanner that identifies pricing discrepancies for matched event contracts across **Polymarket** and **Kalshi** — two of the largest regulated prediction market platforms in the US.

## Overview

Prediction markets price the same real-world events independently, which can create temporary arbitrage windows where the combined cost of taking both sides of a contract across platforms is less than $1.00. This tool automates the detection of those opportunities.

Built as a research and portfolio project to explore market microstructure in decentralized prediction markets and the practical limits of cross-platform arbitrage.

## Features

- **Live price scanning** across matched Polymarket and Kalshi markets
- **Spread calculation** with net profit estimation after platform fees
- **Configurable threshold** — filter opportunities by minimum spread size
- **Opportunity log** — auto-records all opportunities above threshold with timestamp, prices, spread, and estimated net
- **Auto-refresh** every 3 minutes
- Category filtering across market types (politics, economics, sports, crypto, etc.)

## Tech Stack

- **React** (frontend UI)
- **Polymarket API** — event contract price feeds
- **Kalshi API** — event contract price feeds
- **JavaScript** — spread logic and fee modeling

## How It Works

1. Fetches current YES prices for matched contracts on both platforms
2. Calculates the raw spread: `spread = |polymarket_price - kalshi_price|`
3. Estimates net profit after accounting for platform fees on both sides
4. Surfaces opportunities above the user-defined threshold in real time
5. Logs all flagged opportunities for review

## Key Finding

While genuine spread opportunities exist, **live arbitrage is largely impractical** due to:

- **Execution latency** — by the time a trade is placed on both platforms, prices often converge
- **Liquidity constraints** — thin order books on one or both sides limit position size
- **Withdrawal friction** — fund movement between platforms introduces timing risk
- **Fee drag** — combined platform fees erode most sub-5pt spreads

The project ultimately demonstrates more value as a **market microstructure research tool** than a live trading system — useful for analyzing how quickly prices converge across platforms and which event categories show the most persistent mispricings.

## Project Structure

```
event-contract-arb-scanner/
├── arb-scanner.jsx      # Main React component
├── README.md
└── requirements.txt
```

## Setup

```bash
# Clone the repo
git clone https://github.com/LucaAntonacci00/event-contract-arb-scanner.git
cd event-contract-arb-scanner

# Install dependencies
npm install

# Run
npm start
```

## Author

**Luca Antonacci**  
MEng Financial Technology, Duke University  
[GitHub](https://github.com/LucaAntonacci00) | [LinkedIn](https://linkedin.com/in/luca-antonacci)
