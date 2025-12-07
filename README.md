# Secure Authentication & API Key Management System

## Overview

This project provides a robust backend solution for managing user authentication via JSON Web Tokens (JWT) and service authentication using API keys. Built with Node.js and Express, it leverages PostgreSQL for data persistence and implements secure password hashing with bcryptjs.

## Features

- **Node.js**: The backend runtime environment.
- **Express.js**: A fast, unopinionated, minimalist web framework for building APIs.
- **PostgreSQL**: A powerful, open-source relational database for storing user and API key data.
- **`bcryptjs`**: For secure, one-way hashing of user passwords to prevent data breaches.
- **`jsonwebtoken`**: Implements JSON Web Token (JWT) based authentication for users.
- **`uuid`**: Generates unique, cryptographically strong API keys for service authentication.
- **`dotenv`**: Manages environment variables for secure configuration.
- **Dual Authentication Middleware**: Supports both JWT (for users) and API Key (for services) authentication dynamically based on the `Authorization` header.
- **API Key Management**: Functionality to create and manage time-limited API keys for external services.

## Getting Started

### Installation

To get this project up and running locally, follow these steps:

1.  **Clone the Repository**:

    ```bash
    git clone https://github.com/onahchibueze/mini-auth-system.git
    cd mini-auth-system
    ```

2.  **Install Dependencies**:

    ```bash
    npm install
    ```

3.  **Database Setup**:
    Ensure you have a PostgreSQL database accessible. This project expects the following tables:

    - `users` table:
      ```sql
      CREATE TABLE users (
          id SERIAL PRIMARY KEY,
          username VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      ```
    - `api_keys` table:
      ```sql
      CREATE TABLE api_keys (
          id SERIAL PRIMARY KEY,
          service_name VARCHAR(255) NOT NULL,
          api_key VARCHAR(255) UNIQUE NOT NULL,
          expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      ```

### Environment Variables

Create a `.env` file in the root directory of the project with the following variables:

```dotenv
PORT=5000
SUPABASE_DB_URL="postgresql://[user]:[password]@[host]:[port]/[database]"
JWT_SECRET="your_jwt_secret_key"
API_KEY_EXPIRATION_DAYS=30
```

- `PORT`: The port on which the server will run (e.g., `5000`).
- `SUPABASE_DB_URL`: Your PostgreSQL connection string. Replace with your actual database URL.
- `JWT_SECRET`: A strong, secret key used to sign and verify JWTs.
- `API_KEY_EXPIRATION_DAYS`: The number of days until a generated API key expires (e.g., `30`).

## API Documentation

### Base URL

`http://localhost:5000` (or the `PORT` specified in your `.env` file)

### Endpoints

#### `POST /auth/signup`

Registers a new user with a unique username and a hashed password.

**Request**:

```json
{
  "username": "newuser",
  "password": "strongpassword123"
}
```

**Response**:

```json
{
  "message": "Signup successful"
}
```

**Errors**:

- `400 Bad Request`: User already exists.
  ```json
  {
    "message": "User already exists"
  }
  ```
- `500 Internal Server Error`: Generic server error.

#### `POST /auth/login`

Authenticates a user and returns a JSON Web Token.

**Request**:

```json
{
  "username": "existinguser",
  "password": "strongpassword123"
}
```

**Response**:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJleGlzdGluZ3VzZXIiLCJpYXQiOjE2NzgzMTQ4OTMsImV4cCI6MTY3ODM0OTI5M30.example-jwt-token"
}
```

**Errors**:

- `400 Bad Request`: Invalid credentials (username or password).
  ```json
  {
    "message": "Invalid credentials"
  }
  ```
- `500 Internal Server Error`: Generic server error.

#### `POST /keys/create`

Generates a new API key for a specified service. The key has a configurable expiration.

**Request**:

```json
{
  "serviceName": "MyExternalService"
}
```

**Response**:

```json
{
  "apiKey": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "expiresAt": "2024-05-15T10:00:00.000Z"
}
```

**Errors**:

- `500 Internal Server Error`: Generic server error.

#### `GET /protected`

An example route demonstrating dual authentication using either a JWT (for users) or an API Key (for services).

**Request**:
Requires an `Authorization` header.

- **For User Authentication (JWT)**:
  `Authorization: Bearer <your_jwt_token>`

- **For Service Authentication (API Key)**:
  `Authorization: Api-Key <your_api_key>`

**Response**:

- **With User JWT**:
  ```json
  {
    "message": "Hello <username>"
  }
  ```
- **With Service API Key**:
  ```json
  {
    "message": " service: <service_name>"
  }
  ```

**Errors**:

- `401 Unauthorized`: No authorization header provided.
  ```json
  {
    "message": "No authorization header"
  }
  ```
- `401 Unauthorized`: Invalid or expired JWT.
  ```json
  {
    "message": "Invalid token"
  }
  ```
- `401 Unauthorized`: Invalid or expired API Key.
  ```json
  {
    "message": "Invalid API Key"
  }
  ```
- `401 Unauthorized`: API Key expired.
  ```json
  {
    "message": "API Key expired"
  }
  ```
- `401 Unauthorized`: Unknown authentication type in header.
  ```json
  {
    "message": "Unknown auth type"
  }
  ```

## Usage

After installation and setting up environment variables:

1.  **Start the Server**:

    ```bash
    npm run dev
    ```

    The server will start on the port specified in your `.env` file (defaulting to 5000).

2.  **Interact with the API**:
    You can use tools like `curl`, Postman, or Insomnia to send requests to the API.

    - **Register a User**:

      ```bash
      curl -X POST -H "Content-Type: application/json" -d '{"username": "testuser", "password": "securepassword"}' http://localhost:5000/auth/signup
      ```

    - **Log In a User (and get a JWT)**:

      ```bash
      curl -X POST -H "Content-Type: application/json" -d '{"username": "testuser", "password": "securepassword"}' http://localhost:5000/auth/login
      ```

      (Copy the `token` from the response)

    - **Create an API Key**:

      ```bash
      curl -X POST -H "Content-Type: application/json" -d '{"serviceName": "MyDataService"}' http://localhost:5000/keys/create
      ```

      (Copy the `apiKey` from the response)

    - **Access a Protected Route (with JWT)**:

      ```bash
      curl -H "Authorization: Bearer <your_jwt_token>" http://localhost:5000/protected
      ```

    - **Access a Protected Route (with API Key)**:
      ```bash
      curl -H "Authorization: Api-Key <your_api_key>" http://localhost:5000/protected
      ```

## Technologies Used

| Technology     | Description                                    |
| :------------- | :--------------------------------------------- |
| Node.js        | JavaScript runtime environment                 |
| Express.js     | Web framework for Node.js                      |
| PostgreSQL     | Robust open-source relational database         |
| `bcryptjs`     | Library for hashing passwords                  |
| `jsonwebtoken` | Implementation of JSON Web Tokens              |
| `pg`           | PostgreSQL client for Node.js                  |
| `uuid`         | Generates unique identifiers                   |
| `dotenv`       | Loads environment variables from a `.env` file |

## Contributing

We welcome contributions to enhance this project. Please follow these guidelines:

- **Fork the repository**.
- **Create a new branch** for your feature or bug fix.
- **Write clear, concise commit messages**.
- **Ensure your code adheres to existing style**.
- **Test your changes thoroughly**.
- **Submit a pull request** with a detailed description of your changes.

## License

This project is licensed under the ISC License.

---
