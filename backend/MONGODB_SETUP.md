# MongoDB Atlas Setup Guide

## Quick Setup (5 minutes)

### Step 1: Create Account
1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up with Google/Email
3. Choose **FREE** M0 cluster

### Step 2: Create Cluster
1. Click "Build a Database"
2. Select **FREE** tier (M0)
3. Choose cloud provider: **AWS** (recommended)
4. Region: Choose closest to you
5. Cluster Name: `pmt-cluster`
6. Click **Create**

### Step 3: Create Database User
1. Choose **Username and Password**
2. Username: `pmtuser`
3. Password: Click **Autogenerate Secure Password** (COPY IT!)
4. Click **Create User**

### Step 4: Add IP Address
1. Click **Add My Current IP Address**
2. Or add `0.0.0.0/0` (allow from anywhere - for development only)
3. Click **Add Entry**

### Step 5: Get Connection String
1. Click **Connect** on your cluster
2. Choose **Connect your application**
3. Driver: **Node.js**
4. Version: **5.5 or later**
5. Copy the connection string (looks like):
   ```
   mongodb+srv://pmtuser:<password>@pmt-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 6: Update Backend
1. Open `F:\pmt\task-manager\backend\.env`
2. Replace `<password>` with your actual password
3. Add database name before `?`:
   ```
   MONGO_URI=mongodb+srv://pmtuser:YOUR_PASSWORD@pmt-cluster.xxxxx.mongodb.net/pmt_db?retryWrites=true&w=majority
   ```

### Step 7: Start Backend
```bash
cd F:\pmt\task-manager\backend
node server.js
```

You should see: `✅ MongoDB Connected`

## Troubleshooting
- **Authentication failed**: Check password in connection string
- **Network error**: Verify IP whitelist includes your IP or `0.0.0.0/0`
- **Timeout**: Check internet connection

## Alternative: Quick Test Connection String
If you want to test immediately, I can provide a temporary test database connection string (not for production use).
