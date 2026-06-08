# SupplyNet SCMS - Supply Chain Management System

## QUICK START (Windows)

### Step 1: Start Backend
```cmd
cd backend-project
npm install
npm run init-db
npm start
```
Keep this window OPEN. You should see "Server running on port 5000".

### Step 2: Start Frontend (NEW window)
```cmd
cd frontend-project
npm install
npm start
```

### Step 3: Open Browser
Go to http://localhost:3000

Login with:
- admin / admin123
- officer / officer123

---

## IF LOGIN STILL FAILS

### Check 1: Is Backend Running?
Open browser tab: http://localhost:5000/api/health
- If you see JSON → Backend is running ✅
- If "Cannot reach" → Backend is NOT running ❌

### Check 2: MySQL Running?
Press Win+R, type `services.msc`, find MySQL80, right-click Start.

### Check 3: Correct Password in .env
Open `backend-project/.env` and set your MySQL password:
```
DB_PASSWORD=your_actual_mysql_password
```

### Check 4: Port 5000 Not Blocked
If another app uses port 5000, change in `backend-project/.env`:
```
PORT=5001
```
Then update `frontend-project/src/setupProxy.js`:
```js
target: 'http://localhost:5001'
```

### Check 5: Clear Everything and Restart
```cmd
:: Backend
cd backend-project
rmdir /s /q node_modules
del package-lock.json
npm install
npm start

:: Frontend (NEW window)
cd frontend-project
rmdir /s /q node_modules
del package-lock.json
npm install
npm start
```

---

## PROJECT STRUCTURE

```
SupplyNet_SCMS_Project/
├── backend-project/          ← Node.js + Express + MySQL
│   ├── server.js
│   ├── config/database.js
│   ├── middleware/auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── supplier.js
│   │   ├── shipment.js
│   │   ├── delivery.js
│   │   └── reports.js
│   ├── scripts/initDatabase.js
│   └── .env
│
└── frontend-project/         ← React + Tailwind CSS
    ├── src/
    │   ├── index.jsx
    │   ├── index.css
    │   ├── App.jsx
    │   ├── apiConfig.jsx
    │   ├── setupProxy.js
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── components/
    │   │   └── Layout.jsx
    │   └── pages/
    │       ├── Login.jsx
    │       ├── Dashboard.jsx
    │       ├── Supplier.jsx
    │       ├── Shipment.jsx
    │       ├── Delivery.jsx
    │       └── Reports.jsx
    ├── package.json
    ├── tailwind.config.js
    └── postcss.config.js
```

---

## TECHNOLOGIES
- Backend: Node.js, Express.js, MySQL
- Frontend: React.js, Tailwind CSS, Lucide React icons
- Auth: JWT tokens
- API: RESTful with fetch API

---

## FEATURES
✅ Login/Logout with JWT
✅ Supplier Management (Insert only)
✅ Shipment CRUD (Insert, Update, Delete, Retrieve)
✅ Delivery CRUD (Insert, Update, Delete, Retrieve)
✅ Daily, Weekly, Monthly Reports
✅ Dashboard with Statistics
✅ Responsive Design
✅ Print Reports

---

**SupplyNet Ltd - Musanze District, Rwanda**
**National Practical Examination 2026**
