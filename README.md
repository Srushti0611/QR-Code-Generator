# QR Code Generator & Scanner

A Node.js and Express.js based application that allows users to generate QR codes from text or URLs, scan QR code images, validate their expiry, and manage generated QR codes.

## Features

- Generate QR codes from text or URLs.
- Scan QR code images and decode their content.
- Set QR code expiry options:
  - 5 minutes
  - 1 hour
  - 1 day
  - Custom expiry date
- Store QR code details in a JSON file.
- Validate QR codes before scanning.
- Display an expired message when a QR code is no longer valid.
- View all generated QR codes.
- Delete QR codes.
- Handle invalid requests and errors.

## Technologies Used

- Node.js
- Express.js
- JavaScript
- QRCode
- Jimp
- QRCode Reader
- File System (fs)
- JSON

## Project Structure

```text
QR-Code-Generator/
│
├── data/
│   └── qrData.json
│
├── uploads/
│   └── .gitkeep
│
├── app.js
├── scanner.js
├── test.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Srushti0611/QR-Code-Generator.git
```

### 2. Navigate to the project folder

```bash
cd QR-Code-Generator
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the server

```bash
node app.js
```

The application will run on:

`http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check application status |
| POST | `/generate` | Generate a QR code |
| POST | `/scan` | Scan and validate a QR code |
| GET | `/list` | Display all QR codes |
| DELETE | `/qr/:filename` | Delete a QR code |

## QR Code Expiry

The application supports four expiry options:

1. 5 minutes
2. 1 hour
3. 1 day
4. Custom expiry date

When a QR code expires, the scan API returns:

```json
{
  "message": "QR Code Expired"
}
```

For a valid QR code, the application returns a success message along with the decoded text.

## Data Storage

QR code information is stored in `data/qrData.json`, including:

- `fileName`
- `text`
- `createdAt`
- `expiresAt`

Generated QR code images are stored in the `uploads` folder.

## Author

**Srushti Sagare**

GitHub: [Srushti0611](https://github.com/Srushti0611)

---

*This project was developed as part of my Node.js and Express.js learning and practical assignment.*
