# WINDOWS SETUP GUIDE - SupplyNet SCMS

## ⚠️ Important: Windows uses different commands than Linux/Mac

---

## Step 1: Clear node_modules (Windows Commands)

### Delete node_modules and package-lock.json:
```cmd
:: For Frontend
cd frontend-project
rmdir /s /q node_modules
del package-lock.json

:: For Backend  
cd ..\backend-project
rmdir /s /q node_modules
del package-lock.json
```

Or use PowerShell:
```powershell
# Frontend
Remove-Item -Recurse -Force frontend-project\node_modules
Remove-Item frontend-project\package-lock.json

# Backend
Remove-Item -Recurse -Force backend-project\node_modules
Remove-Item backend-project\package-lock.json
```

---

## Step 2: Install Dependencies (Windows)

### Backend:
```cmd
cd backend-project
npm install
```

### Frontend:
```cmd
cd frontend-project
npm install
```

---

## Step 3: Setup MySQL on Windows

### Check if MySQL is installed:
```cmd
mysql --version
```

### If MySQL is NOT installed:
1. Download from: https://dev.mysql.com/downloads/installer/
2. Run installer → Choose "Server only" or "Full"
3. Remember the **root password** you set!

### Start MySQL Service:
```cmd
:: Method 1: Services panel
services.msc
:: Find "MySQL80" → Right-click → Start

:: Method 2: Command line
net start MySQL80
```

---

## Step 4: Configure Database Password

Open `backend-project/.env` in Notepad or VS Code:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE    <-- CHANGE THIS!
DB_NAME=SCMS
DB_PORT=3306

PORT=5000
NODE_ENV=development

JWT_SECRET=SupplyNet_SCMS_Secret_Key_2026
JWT_EXPIRES_IN=24h
```

Replace `YOUR_MYSQL_PASSWORD_HERE` with your actual MySQL root password.

---

## Step 5: Initialize Database

```cmd
cd backend-project
npm run init-db
```

You should see:
```
✅ Database SCMS created or already exists
✅ Supplier table created
✅ Shipment table created
✅ Delivery table created
✅ Users table created
✅ Default users created
   - Username: admin, Password: admin123
   - Username: officer, Password: officer123
🎉 Database initialization completed successfully!
```

---

## Step 6: Start Backend Server

```cmd
cd backend-project
npm start
```

Keep this **Command Prompt window OPEN**.

You should see:
```
🚀 SupplyNet SCMS Server running on port 5000
📡 API URL: http://localhost:5000/api
✨ Server ready for connections!
```

---

## Step 7: Start Frontend (NEW Command Prompt)

Open a **NEW** Command Prompt window (don't close the backend one!):

```cmd
cd frontend-project
npm start
```

This will open `http://localhost:3000` in your browser automatically.

---

## Step 8: Login

| Username | Password |
|----------|----------|
| admin | admin123 |
| officer | officer123 |

---

## 🔴 Common Windows Errors & Fixes

### Error: "'npm' is not recognized"
**Fix:** Install Node.js from https://nodejs.org/ (LTS version)

### Error: "mysql command not found"
**Fix:** Add MySQL to PATH or use full path:
```cmd
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql" --version
```

### Error: "Port 5000 already in use"
**Fix:** Find and kill process:
```cmd
netstat -ano | findstr :5000
taskkill /PID <PID_NUMBER> /F
```

### Error: "Access denied for user 'root'@'localhost'"
**Fix:** Wrong password in `.env` file. Update it with correct MySQL password.

### Error: "Cannot find module 'cors'"
**Fix:** Run `npm install` again in backend folder.

---

## 📝 Windows Command Reference

| Linux/Mac | Windows CMD | Windows PowerShell |
|-----------|-------------|-------------------|
| `rm -rf node_modules` | `rmdir /s /q node_modules` | `Remove-Item -Recurse -Force node_modules` |
| `rm package-lock.json` | `del package-lock.json` | `Remove-Item package-lock.json` |
| `cd backend-project` | `cd backend-project` | `cd backend-project` |
| `npm start` | `npm start` | `npm start` |
| `ls` | `dir` | `Get-ChildItem` |
| `cat .env` | `type .env` | `Get-Content .env` |

---

## ✅ Quick Checklist

- [ ] Node.js installed (check: `node --version`)
- [ ] MySQL installed and running (check: `services.msc`)
- [ ] `.env` file has correct MySQL password
- [ ] `npm install` ran in BOTH backend and frontend folders
- [ ] `npm run init-db` ran successfully in backend
- [ ] Backend server running (`npm start` in backend-project)
- [ ] Frontend running (`npm start` in frontend-project)
- [ ] Browser open at `http://localhost:3000`

---

**SupplyNet Ltd - Musanze District, Rwanda**
