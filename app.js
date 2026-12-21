const express = require('express');
const QRCode = require('qrcode');
const { Jimp } = require('jimp');
const QRCodeReader = require('qrcode-reader');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(express.json());

const dataFile = path.join(__dirname, 'data', 'qrData.json');
const uploadFolder = path.join(__dirname, 'uploads');

// Check folders and JSON file
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

if (!fs.existsSync(path.dirname(dataFile))) {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
}

if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, '[]');
}

// Read QR data
function getQRData() {
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

    if (!Array.isArray(data)) {
        throw new Error('QR data must be an array');
    }

    return data;
}

// Save QR data
function saveQR(data) {
    const qrData = getQRData();
    qrData.push(data);

    fs.writeFileSync(dataFile, JSON.stringify(qrData, null, 2));
}

// Home API
app.get('/', (req, res) => {
    res.send('QR Code Generator API is running!');
});

// Generate QR Code
app.post('/generate', async (req, res) => {
    const { text, expiry, customExpiry } = req.body;

    if (typeof text !== 'string' || !text.trim()) {
        return res.status(400).json({
            message: 'Please enter text or URL'
        });
    }

    try {
        const createdAt = new Date();
        let expiresAt;

        if (expiry === '5 minutes') {
            expiresAt = new Date(createdAt.getTime() + 5 * 60000);
        } else if (expiry === '1 hour') {
            expiresAt = new Date(createdAt.getTime() + 60 * 60000);
        } else if (expiry === '1 day') {
            expiresAt = new Date(createdAt.getTime() + 24 * 60 * 60000);
        } else if (expiry === 'custom') {
            expiresAt = new Date(customExpiry);
        } else {
            return res.status(400).json({
                message: 'Invalid expiry option'
            });
        }

        if (
            !customExpiry && expiry === 'custom' ||
            isNaN(expiresAt.getTime()) ||
            expiresAt <= createdAt
        ) {
            return res.status(400).json({
                message: 'Invalid expiry date'
            });
        }

        const fileName = `qr_${Date.now()}.png`;
        const imagePath = path.join(uploadFolder, fileName);

        await QRCode.toFile(imagePath, text.trim());

        saveQR({
            fileName,
            text: text.trim(),
            createdAt: createdAt.toISOString(),
            expiresAt: expiresAt.toISOString()
        });

        res.status(201).json({
            message: 'QR generated successfully',
            file: fileName,
            expiresAt: expiresAt.toISOString()
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: 'QR generation failed'
        });
    }
});

// Scan QR Code
app.post('/scan', async (req, res) => {
    const { fileName } = req.body;

    if (typeof fileName !== 'string' || !fileName.trim()) {
        return res.status(400).json({
            message: 'Please provide QR filename'
        });
    }

    try {
        const qrData = getQRData();

        const savedQR = qrData.find(
            qr => qr.fileName === fileName
        );

        if (!savedQR) {
            return res.status(404).json({
                message: 'QR details not found'
            });
        }

        const currentTime = new Date();
        const expiryTime = new Date(savedQR.expiresAt);

        if (
            isNaN(expiryTime.getTime()) ||
            currentTime >= expiryTime
        ) {
            return res.status(410).json({
                message: 'QR Code Expired'
            });
        }

        const imagePath = path.join(uploadFolder, fileName);

        if (!fs.existsSync(imagePath)) {
            return res.status(404).json({
                message: 'QR image not found'
            });
        }

        const image = await Jimp.read(imagePath);
        const qr = new QRCodeReader();

        qr.callback = (error, result) => {
            if (error || !result) {
                return res.status(400).json({
                    message: 'QR Code not found'
                });
            }

            res.json({
                message: 'QR Code is Valid',
                decodedText: result.result
            });
        };

        qr.decode(image.bitmap);

    } catch (error) {
        console.log(error);

        if (!res.headersSent) {
            res.status(500).json({
                message: 'Unable to scan QR Code'
            });
        }
    }
});

// Get All QR Codes
app.get('/list', (req, res) => {
    try {
        res.json(getQRData());

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: 'Unable to fetch QR codes'
        });
    }
});

// Delete QR Code
app.delete('/qr/:filename', (req, res) => {
    try {
        const fileName = req.params.filename;

        // Allow only generated PNG filenames
        if (!/^qr_\d+\.png$/.test(fileName)) {
            return res.status(400).json({
                message: 'Invalid QR filename'
            });
        }

        let qrData = getQRData();

        const savedQR = qrData.find(
            qr => qr.fileName === fileName
        );

        if (!savedQR) {
            return res.status(404).json({
                message: 'QR Code not found'
            });
        }

        const imagePath = path.join(uploadFolder, fileName);

        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        qrData = qrData.filter(
            qr => qr.fileName !== fileName
        );

        fs.writeFileSync(
            dataFile,
            JSON.stringify(qrData, null, 2)
        );

        res.json({
            message: 'QR Code deleted successfully'
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: 'Unable to delete QR Code'
        });
    }
});

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        message: 'API route not found'
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});