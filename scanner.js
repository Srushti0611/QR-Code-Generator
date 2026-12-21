
const { Jimp } = require('jimp');
const QRCodeReader = require('qrcode-reader');
const path = require('path');

async function scanQR() {
    try {
        const fileName = process.argv[2];

        if (!fileName) {
            console.log('Please provide QR image filename');
            return;
        }

        const image = await Jimp.read(
            path.join(__dirname, 'uploads', fileName)
        );

        const qr = new QRCodeReader();

        qr.callback = (error, result) => {
            if (error || !result) {
                console.log('QR Code not found');
                return;
            }

            console.log('Decoded Text:', result.result);
        };

        qr.decode(image.bitmap);

    } catch (error) {
        console.log('Unable to read QR image');
    }
}

scanQR();
