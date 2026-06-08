# TROUBLESHOOTING GUIDE - SupplyNet SCMS

## Problem: "Cannot login" / "ERR_CONNECTION_REFUSED"

This means the frontend cannot connect to the backend. Here's how to fix it:

---

## STEP 1: Check if Backend is Running

Open your browser and go to:
```
http://localhost:5000/api/health
```

If you see JSON like `{"success": true, ...}` → Backend is RUNNING ✅
If you see "This site can't be reached" → Backend is NOT running ❌

---

## STEP 2: Start the Backend (if not running)

Open a terminal/command prompt:

```bash
cd backend-project
npm install          # Only first time
npm run init-db      # Creates database and default users
npm start            # Starts the server
```

You should see:
```
🚀 SupplyNet SCMS Server running on port 5000
📡 API URL: http://localhost:5000/api
✨ Server ready for connections!
```

**KEEP THIS TERMINAL OPEN!**

---

## STEP 3: Start the Frontend

Open a NEW terminal (don't close the backend one):

```bash
cd frontend-project
npm install          # Only first time
npm start            # Starts React app
```

---

## STEP 4: Check MySQL is Running

If the backend shows "Database connection failed":

### Windows:
1. Press `Win + R`, type `services.msc`
2. Find "MySQL80" or "MySQL"
3. Right-click → Start

### Mac:
```bash
brew services start mysql
```

### Linux:
```bash
sudo systemctl start mysql
```

---

## STEP 5: Update MySQL Password in .env

1. Open `backend-project/.env`
2. Change:
   ```
   DB_PASSWORD=your_mysql_password_here
   ```
   to your actual MySQL root password.
3. Save and restart backend: `npm start`

---

## STEP 6: If Backend Runs on Different Port

If port 5000 is taken, the backend might run on 5001, 3001, etc.

1. Check what port the backend actually uses (look at terminal output)
2. Open `frontend-project/src/apiConfig.js`
3. Change:
   ```js
   const API_BASE_URL = 'http://localhost:5000';
   ```
   to the actual port, e.g.:
   ```js
   const API_BASE_URL = 'http://localhost:5001';
   ```

---

## Common Errors & Fixes

| Error | Fix |
|-------|-----|
| "Cannot GET /api/auth/login" | Normal - this endpoint needs POST, not GET |
| "Access denied for user 'root'@'localhost'" | Wrong MySQL password in .env |
| "Database SCMS does not exist" | Run `npm run init-db` in backend folder |
| "Port 5000 already in use" | Change PORT in .env or kill the other process |
| "Module not found" | Run `npm install` in both folders |

---

## Default Login Credentials

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Administrator |
| officer | officer123 | Procurement Officer |

These are created automatically when you run `npm run init-db`.

---

## Still Not Working?

1. Make sure you're using Node.js v16 or higher:
   ```bash
   node --version
   ```

2. Clear npm cache:
   ```bash
   npm cache clean --force
   ```

3. Delete `node_modules` and reinstall:
   ```bash
   cd backend-project
   rm -rf node_modules package-lock.json
   npm install
   ```

4. Check firewall isn't blocking port 5000

5. Try accessing backend directly:
   ```bash
   curl http://localhost:5000/api/health
   ```

---

**SupplyNet Ltd - Musanze District, Rwanda**
