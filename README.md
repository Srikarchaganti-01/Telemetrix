# TelemetriX

> **Explore Formula 1 beyond the finish line. A modern F1 analytics platform for championship standings, race results, driver statistics, and in-depth race analysis.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.x-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)
![Appwrite](https://img.shields.io/badge/Appwrite-Backend-FD366E?logo=appwrite&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs&logoColor=white)

---

## 🌐 Live Demo

Website: https://telemetrix-srikarchaganti-01s-projects.vercel.app/


---

## 📖 About

TelemetriX is a Formula 1 analytics platform designed to give motorsport enthusiasts a comprehensive way to explore the sport beyond race weekends.

From championship standings and race results to driver statistics and detailed race analysis, TelemetriX brings different aspects of Formula 1 together in one platform.

The platform combines a React-based frontend, Appwrite-powered data management, and a dedicated Python analytics backend to provide both historical F1 information and deeper race insights.

With the introduction of **RaceTrace**, TelemetriX goes beyond displaying statistics by enabling users to explore race performance and analytical data through dedicated visualizations.

---

## ✨ Features

### 🏁 Race Weekend & Calendar

- Formula 1 race calendar
- Upcoming and completed race schedules
- Detailed Grand Prix information
- Race weekend information

### 📊 Championship Standings

- Driver Championship standings
- Constructor Championship standings
- Dynamic points tables
- Driver rankings


### 👤 Driver & Team Profiles

- Driver profiles
- Team profiles
- Career statistics
- Championship information


### 📰 F1 News

- Latest Formula 1 news
- FIA updates
- Breaking announcements

### 🔬 RaceTrace – Advanced Race Analytics

RaceTrace is a dedicated analytics module that extends TelemetriX with a separate Python-powered backend.

Instead of simply displaying race results, RaceTrace focuses on exploring the underlying race data and understanding driver and team performance.

**Technology behind RaceTrace:**

- Python for analytics and data processing
- FastAPI for building the analytics API
- FastF1 for accessing Formula 1 session data
- Pandas and NumPy for data manipulation and numerical analysis
- React for the analytics interface
- Chart.js for interactive data visualization

The RaceTrace service runs independently of the existing Appwrite backend, allowing analytics functionality to evolve without disrupting the main platform.

### 🔐 Admin Dashboard

Authorized administrators can manage:

- Race schedules
- Driver standings
- Constructor standings
- Race results
- Driver information
- Team information
- F1 news
- Championship statistics

### 💻 User Experience

- Modern and clean interface
- Responsive layouts
- Fast navigation
- Interactive data visualizations
- Dedicated analytics experience

---

## 🛠️ Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- JavaScript
- Redux

### Main Backend & Database

- Appwrite
- Appwrite Database
- Appwrite Authentication

### RaceTrace Analytics Backend

- Python
- FastAPI
- FastF1
- Pandas
- NumPy

### Data Visualization

- Chart.js
- React Chart.js 2

### Deployment

- Vercel – Frontend
- Render – RaceTrace API
- Appwrite – Database and authentication

---

## 🏗️ Architecture

TelemetriX uses separate services for its core platform and advanced analytics.

**Main Platform:**

React Frontend → Appwrite → Database

**RaceTrace:**

React Frontend → FastAPI → Python Analytics → F1 Session Data

This separation keeps the existing application architecture intact while allowing RaceTrace to handle computationally intensive analytics independently.

---

## 📂 Project Structure

```text
Telemetrix/
│
├── public/
├── src/
│   ├── Assets/
│   ├── Components/
│   ├── Pages/
│   ├── Redux/
│   ├── Services/
│   ├── lib/
│   └── App.jsx
│
├── analytics/
│   ├── api/
│   ├── utils/
│   ├── main.py
│   └── requirements.txt
│
├── package.json
├── vite.config.js
└── README.md
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Srikarchaganti-01/Telemetrix.git
```

### 2. Navigate into the project

```bash
cd Telemetrix
```

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_APPWRITE_ENDPOINT=
VITE_APPWRITE_PROJECT_ID=
VITE_APPWRITE_DATABASE_ID=
VITE_APPWRITE_API_KEY=
```

### 5. Start the frontend

```bash
npm run dev
```

### 6. Run the RaceTrace backend

Navigate to the analytics directory:

```bash
cd analytics
```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

The API documentation will be available at:

```text
http://localhost:8000/docs
```

---

## 📊 Data Sources

TelemetriX uses Formula 1 datasets and session information to populate race schedules, championship standings, results, and statistics.

RaceTrace extends the data capabilities through Python-based F1 session data processing and analytics.

---

## 🗺️ Roadmap

### Future Development

- [ ] Complete Formula 1 weekend coverage
  - [ ] Practice 1, 2 and 3
  - [ ] Sprint Qualifying
  - [ ] Sprint Race
  - [ ] Qualifying
  - [ ] Grand Prix
- [ ] Dedicated session result pages
- [ ] Advanced lap and telemetry analysis
- [ ] Driver season progression graphs
- [ ] Team performance analytics
- [ ] Circuit information pages
- [ ] Championship simulator
- [ ] Advanced search
- [ ] Multi-season support
- [ ] Further UI/UX refinements
- [ ] Performance optimization

---

## 🤝 Contributing

Contributions, feature requests, and suggestions are welcome!

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/your-feature
```

3. Commit your changes.

```bash
git commit -m "Add new feature"
```

4. Push your branch.

```bash
git push origin feature/your-feature
```

5. Open a Pull Request.

---

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

## 👨‍💻 Developer

**Srikar Chaganti**

- GitHub: https://github.com/Srikarchaganti-01
- Portfolio: https://srikar-portfolio-opal.vercel.app/
- LinkedIn: https://linkedin.com/in/srikar-chaganti-57ba17319

---

## ⭐ Support

If you find TelemetriX interesting, consider giving the repository a ⭐ star!

Every star helps support the project and motivates further development.
