<h1 align="center">Event Manager Pro</h1>

<p align="center">
A full-stack Event Management application built using modern JavaScript technologies.
The system allows users to create, manage, and organize events efficiently with secure authentication and backend integration.
</p>

<hr>

<h2>📌 Features</h2>
<ul>
  <li>Create, update, and delete events</li>
  <li>User authentication using JWT</li>
  <li>Secure API integration</li>
  <li>Email functionality support</li>
  <li>MongoDB database integration</li>
  <li>Structured and scalable project architecture</li>
</ul>

<hr>

<h2>🛠 Tech Stack</h2>

<h3>Frontend</h3>
<ul>
  <li>React</li>
  <li>Vite</li>
  <li>JavaScript / TypeScript</li>
  <li>CSS</li>
</ul>

<h3>Backend</h3>
<ul>
  <li>Node.js</li>
  <li>Express.js</li>
  <li>JWT Authentication</li>
</ul>

<h3>Database</h3>
<ul>
  <li>MongoDB</li>
</ul>

<hr>

<h2>📂 Project Structure</h2>

<pre>
Event_Manager_Pro/
│
├── frontend/
│   ├── src/
│   ├── components/
│   └── assets/
│
└── backend/
    ├── routes/
    ├── controllers/
    ├── models/
    └── server configuration
</pre>

<hr>

<h2>⚙ Installation & Setup</h2>

<ol>
  <li>Clone the repository
    <pre>git clone https://github.com/your-username/Event_Manager_Pro.git</pre>
  </li>

  <li>Navigate into project folder
    <pre>cd Event_Manager_Pro</pre>
  </li>

  <li>Install dependencies
    <pre>npm install</pre>
  </li>

  <li>Start backend server
    <pre>npm run server</pre>
  </li>

  <li>Start frontend development server
    <pre>npm run dev</pre>
  </li>
</ol>

<hr>

<h2>🔐 Environment Variables</h2>

<p>Create a <strong>.env</strong> file inside the backend folder and add:</p>

<pre>
PORT=5000
MONGO_URI=your_mongodb_connection_string
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
JWT_SECRET=your_jwt_secret_key
</pre>

<p>
Replace the placeholder values with your actual credentials. 
Do not commit your .env file to GitHub.
</p>

<hr>

<h2>🗄 Database Setup</h2>

<p>
This project uses MongoDB. You can use MongoDB Atlas (cloud) or a local MongoDB instance.
Update the <strong>MONGO_URI</strong> inside the .env file accordingly.
</p>

<hr>

<h2>📧 Email Configuration</h2>

<p>
If using Gmail, enable App Password in your Google account and use it as <strong>EMAIL_PASS</strong>.
Regular Gmail password will not work for authentication.
</p>

<hr>

<h2>🎯 Purpose</h2>

<p>
This project was developed to gain hands-on experience in full-stack development,
JWT-based authentication, REST API integration, MongoDB database handling,
and structured application architecture using the modern JavaScript ecosystem.
</p>
