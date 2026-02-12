# 🚀 Deployment Guide

## Free Hosting Options

### Option 1: Railway + Vercel (Recommended)

#### Backend on Railway (Free Tier)

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Deploy Backend**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Railway will auto-detect Node.js

3. **Add PostgreSQL**
   - In your project, click "New"
   - Select "Database" → "PostgreSQL"
   - Railway automatically sets `DATABASE_URL`

4. **Set Environment Variables**
   - Go to your backend service
   - Click "Variables" tab
   - Add:
     ```
     NODE_ENV=production
     FRONTEND_URL=https://your-app.vercel.app
     EMAIL_USER=your-email@gmail.com
     EMAIL_PASSWORD=your-app-password
     ```

5. **Deploy**
   - Railway auto-deploys on push
   - Copy your backend URL (e.g., `https://your-app.railway.app`)

#### Frontend on Vercel (Free)

1. **Create Vercel Account**
   - Go to [vercel.com](https://vercel.com)
   - Sign up with GitHub

2. **Import Project**
   - Click "New Project"
   - Import from GitHub
   - Select your repository

3. **Configure**
   - Framework Preset: Create React App
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `build`

4. **Add Environment Variable**
   - In project settings
   - Add variable:
     ```
     REACT_APP_API_URL=https://your-backend.railway.app
     ```

5. **Deploy**
   - Click "Deploy"
   - Your app will be live at `https://your-app.vercel.app`

6. **Update Backend**
   - Go back to Railway
   - Update `FRONTEND_URL` to your Vercel URL
   - Redeploy

### Option 2: Render (All-in-One)

#### Backend + Database

1. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub

2. **Create PostgreSQL Database**
   - Dashboard → "New +"
   - Select "PostgreSQL"
   - Name: `padel-tracker-db`
   - Choose free tier
   - Create Database
   - Copy "Internal Database URL"

3. **Create Web Service (Backend)**
   - Dashboard → "New +"
   - Select "Web Service"
   - Connect GitHub repository
   - Settings:
     ```
     Name: padel-tracker-backend
     Root Directory: backend
     Environment: Node
     Build Command: npm install
     Start Command: npm start
     ```
   - Add Environment Variables:
     ```
     DATABASE_URL=[paste internal database URL]
     NODE_ENV=production
     FRONTEND_URL=https://your-frontend.onrender.com
     EMAIL_USER=your-email@gmail.com
     EMAIL_PASSWORD=your-app-password
     ```
   - Create Web Service

#### Frontend

1. **Create Static Site**
   - Dashboard → "New +"
   - Select "Static Site"
   - Connect same repository
   - Settings:
     ```
     Name: padel-tracker-frontend
     Root Directory: frontend
     Build Command: npm install && npm run build
     Publish Directory: build
     ```
   - Add Environment Variable:
     ```
     REACT_APP_API_URL=https://your-backend.onrender.com
     ```
   - Create Static Site

2. **Update Backend FRONTEND_URL**
   - Go to backend service
   - Update `FRONTEND_URL` environment variable
   - Trigger manual deploy

### Option 3: Local Network (Free, No Internet Required)

Perfect for playing at your local club!

1. **Find Your IP Address**
   ```bash
   # On Mac/Linux
   ifconfig | grep "inet "
   
   # On Windows
   ipconfig
   ```

2. **Update Frontend .env**
   ```
   REACT_APP_API_URL=http://YOUR_IP_ADDRESS:5000
   ```

3. **Update Backend .env**
   ```
   FRONTEND_URL=http://YOUR_IP_ADDRESS:3000
   ```

4. **Run Both Servers**
   ```bash
   # Terminal 1
   cd backend && npm start
   
   # Terminal 2
   cd frontend && npm start
   ```

5. **Access from Any Device on Same Network**
   - Open browser on phone/tablet
   - Go to: `http://YOUR_IP_ADDRESS:3000`

## 📧 Email Setup for Production

### Gmail App Password

1. Enable 2FA on Google account
2. Go to: https://myaccount.google.com/apppasswords
3. Select "Mail" and your device
4. Copy the 16-character password
5. Use in environment variables

### Alternative: SendGrid (More reliable for production)

1. Create account at [sendgrid.com](https://sendgrid.com) (free tier: 100 emails/day)
2. Create API key
3. Update `backend/emailService.js`:
   ```javascript
   const transporter = nodemailer.createTransport({
     host: 'smtp.sendgrid.net',
     port: 587,
     auth: {
       user: 'apikey',
       pass: process.env.SENDGRID_API_KEY
     }
   });
   ```

## 🔒 Security Best Practices

1. **Never commit .env files**
   - Already in .gitignore
   - Always use environment variables

2. **Use App Passwords for Gmail**
   - Never use your actual password
   - Revoke if compromised

3. **CORS Configuration**
   - Backend only allows your frontend URL
   - Update `FRONTEND_URL` in production

4. **Database Security**
   - Railway/Render handle this automatically
   - Use internal URLs when possible

## 🔧 Troubleshooting

### WebSocket Connection Issues

If real-time updates don't work:

1. Check CORS settings in backend
2. Ensure `FRONTEND_URL` matches exactly (no trailing slash)
3. Some hosting providers require WebSocket support - both Railway and Render support it

### Email Not Sending

1. Verify Gmail app password is correct (16 chars, no spaces)
2. Check spam folder
3. Try SendGrid instead of Gmail

### Database Connection Errors

1. Verify `DATABASE_URL` is set correctly
2. Railway/Render auto-set this - don't manually override
3. Check database service is running

### Build Failures

Frontend:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

Backend:
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

## 📊 Cost Breakdown

### Completely Free Setup
- Railway: 500 hours/month (enough for 24/7 with optimization)
- Vercel: Unlimited bandwidth for personal projects
- PostgreSQL: 1GB on Railway (plenty for padel tracking)
- **Total: $0/month**

### Upgrade Options (If Needed)
- Railway Pro: $5/month (unlimited hours)
- Render Pro: $7/month (better performance)
- Still cheaper than most cloud hosting!

## 🎯 Next Steps After Deployment

1. Test all features on mobile
2. Add your friends as players
3. Schedule your first game
4. Share the URL with your group!

## 🆘 Need Help?

- Check Railway/Vercel logs for errors
- Ensure all environment variables are set
- Test locally first
- Open an issue on GitHub

Happy playing! 🎾
