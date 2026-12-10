# SuryaUrja ☀️

**Predict the sun. Plan the power.**

SuryaUrja is an AI-powered solar forecasting platform. Choose a location and a time horizon, and it shows an hourly solar generation forecast on a live dashboard, with plain-language AI explanations of what is driving the forecast.

## The Problem

Solar power is clean and abundant, but it is unpredictable. Clouds, haze, and heat change generation hour by hour, which makes it hard to know when clean energy will be available. As India works toward 500 GW of non-fossil capacity by 2030, this uncertainty leads to missed solar windows, wasted potential, and grid imbalance.

## Our Solution

SuryaUrja turns location and weather signals into an easy, AI-assisted forecast:

1. **Input:** choose a location and time horizon.
2. **Forecast:** combine solar and weather signals into an hourly forecast.
3. **AI insights:** the Gemini API explains the meaningful changes in plain language.
4. **Dashboard:** act on the forecast in one clear view.

## Features

- Hourly solar generation forecast across the day
- Weather-aware predictions that adapt to changing conditions
- AI insights that explain what is driving the forecast
- Live dashboard with charts of hourly output and trends
- Visible cost and carbon benefits for any location

## Who It Helps

| Audience | How SuryaUrja helps |
|---|---|
| Households | Run appliances and charge EVs when solar is strongest |
| Farmers | Plan irrigation around expected generation |
| Businesses | Align demand with renewable supply |
| Utilities | Reduce imbalance through better visibility |

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Node.js
- **AI:** Gemini API
- **Visualization:** Charts for hourly output and trends
- **Launcher:** Python script for simple local startup

## Getting Started

### Prerequisites

- Node.js (v18 or later recommended)
- npm
- Python 3 (only if you use the launcher)
- A Gemini API key

### Installation

```bash
git clone https://github.com/ayushsaini781808-lab/<your-repo-name>.git
cd <your-repo-name>
npm install
```

### Environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

> Never commit your `.env` file or API keys to GitHub.

### Run the app

```bash
# Development
npm run dev

# Production build
npm run build

# Start the production server
npm start
```

Or use the Python launcher:

```bash
python <launcher-file>.py
```

Then open the local URL shown in your terminal (usually `http://localhost:5173`).

## Project Structure

```
.
├── src/            # React frontend
├── server/         # Node.js backend
├── package.json    # Root-level npm scripts (dev, build, start)
└── README.md
```

> Update this section to match your actual folders.

## Sustainable Development Goals

- **SDG 7:** Affordable and Clean Energy
- **SDG 13:** Climate Action

## Roadmap

- Validate forecasts against real generation data
- Rooftop-specific inputs such as panel size, tilt, and orientation
- Scheduling suggestions for appliances, EVs, and irrigation
- Utility-facing views for regional supply visibility
- Support for more Indian languages

## Author

**Ayush Saini**
B.Tech CSE, ABES Engineering College
GitHub: [ayushsaini781808-lab](https://github.com/ayushsaini781808-lab)

## License

Add a license of your choice (for example MIT) and update this section.
