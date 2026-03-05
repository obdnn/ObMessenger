# ObMessenger 🚀

A full-stack real-time messenger application built with React and Django. This project utilizes a hybrid architecture, combining a robust RESTful API for standard operations with WebSockets for instant, real-time communication.

## ✨ Features

* **Hybrid Communication Architecture:**
  * **REST API (HTTP):** Handles heavy lifting such as user authentication, fetching chat history, searching users, and managing the friends list.
  * **WebSockets (ws://):** Dedicated to real-time features like instant message delivery, live typing indicators, and global new-message notifications without page reloads.
* **Secure Authentication:** User authentication using JWT (JSON Web Tokens) with automatic token refresh logic, plus Google OAuth integration.
* **Friend Management System:** Search for users globally, add/remove friends, and manage your contact list.
* **Profile Management:** Customizable user profiles with avatars and easy copy-to-clipboard contact info.
* **Read Receipts:** Track unread messages and automatically mark chats as read upon opening.

## 🛠 Tech Stack

### Frontend
* **React** (Vite)
* **Axios** for HTTP requests (configured with interceptors for automatic JWT refresh)
* **Native WebSockets API** for real-time bidirectional communication
* **React Router** for seamless SPA navigation
* **Custom CSS** for responsive UI, modals, and dropdowns

### Backend
* **Python / Django**
* **Django REST Framework (DRF)** for building RESTful API endpoints
* **Django Channels** for handling async WebSocket connections
* **SimpleJWT** for secure token-based authentication
* **Google OAuth API** for secure third-party login integration
* **MySQL** database for reliable and relational data storage

## ⚙️ Local Setup & Installation

Follow these steps to run the project locally.

### Prerequisites
* Node.js & npm
* Python 3.x
* MySQL Server

### 1. Clone the repository
```bash
git clone https://github.com/obdnn/ObMessenger
cd ObMessenger
```

### 2. Backend Setup
Navigate to the backend directory, create a virtual environment, and install dependencies.
```bash
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the backend directory and configure your database and secret keys:
```env
SECRET_KEY=your_django_secret_key
DB_NAME=your_mysql_db_name
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_HOST=your
DB_PORT=your
```

Run migrations and start the server:
```bash
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```

### 3. Frontend Setup
Navigate to the frontend directory and install dependencies.
```bash
npm install
```

Create a `.env` file in the frontend root to connect to the backend APIs and WebSockets:
```env
VITE_API_URL=http://your
VITE_WS_URL=ws://your
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Start the development server:
```bash
npm run dev
```

## 👤 Author
**Mykyta Obydennyi** (obdnn)
