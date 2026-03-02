# Training Tracker

A full-stack web application for tracking fitness workouts and monitoring training progress with weekly statistics.

## Features

- **User Authentication**
  - User registration with email verification
  - JWT-based login/logout
  - Secure password management
  - Profile menu with user dropdown

- **Training Management**
  - Log new training sessions with details
  - Edit and delete existing trainings
  - Support for multiple exercise types (Cardio, Strength, Flexibility)
  - Track duration, calories, difficulty, and fatigue

- **Progress Tracking**
  - Weekly progress statistics
  - Monthly progress view with custom date filters
  - Visual progress bars for difficulty and fatigue metrics
  - Summary cards for total metrics

---

## Tech Stack

### Backend
- **.NET** with ASP.NET Core
- **Entity Framework Core** for database
- **SQL Server** for data persistence
- **JWT** for authentication
- **SMTP** for email verification

### Frontend
- **Angular ** with standalone components
- **TypeScript** for type safety

---

## Prerequisites

- **.NET 10 SDK** - [Download](https://dotnet.microsoft.com/download)
- **Node.js 20+** - [Download](https://nodejs.org/)
- **SQL Server LocalDB** 
- **Visual Studio ** 

---

## Setup Instructions

### Backend Setup

1. **Navigate to backend directory**
2. **Create local configuration file** `appsettings.json`:
 {
  "ConnectionStrings": {
    "Default": "Server=(localdb)\\mssqllocaldb;Database=TrainingAppDb;Trusted_Connection=True;TrustServerCertificate=True"
  },
  "Jwt": {
    "Issuer": "TrainingApp",
    "Audience": "TrainingAppClient",
    "Key": "YOUR_SUPER_SECRET_KEY_MIN_32_CHARS" 
  },
  "EmailSettings": {
    "SmtpHost": "smtp.gmail.com",
    "SmtpPort": 587,
    "FromEmail": "your-email@gmail.com",
    "FromName": "Training App",
    "FrontendUrl": "http://localhost:4200",
    "SmtpPassword": "YOUR_GMAIL_APP_PASSWORD"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}

3. **Run database migrations**
4. **Start backend** -> dotnet run

### Frontend Setup

1. **Navigate to frontend directory**
2. **Install dependencies** -> npm install
3. **Start fronted** -> npm start 

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/confirm-email` - Verify email
- `POST /api/auth/resend-confirmation` - Resend verification email

### Training
- `POST /api/training` - Create training session
- `GET /api/training/user` - Get user's trainings
- `GET /api/training/{id}` - Get training by ID
- `PUT /api/training/{id}` - Update training
- `DELETE /api/training/{id}` - Delete training
- `GET /api/training/progress/monthly` - Get monthly progress
- `GET /api/training/progress/available-dates` - Get available dates
