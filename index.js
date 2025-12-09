// JSON -> PDF Invoice Generator
const express = require('express');
const app = express();
const port = 3000;
const PDFDocument = require('pdfkit');
const fs = require('fs');

app.use( express.json() );

app.listen(
    port,
    () => console.log(`Server is running on http://localhost:${port}`)
)

app.post('/invoice', (req, res) => {
    const { invoiceId, items, date } = req.body;

    if(!invoiceId || !items || !date) {
        return res.status(400).send({ error: 'All invoice fields are required' });
    };

    const doc = new PDFDocument();
    const filePath = `invoices/invoice_${invoiceId}.pdf`;
    doc.pipe( fs.createWriteStream(filePath));

    doc
        .fontSize(25)
        .font('Helvetica-Bold')
        .text('Invoice')
        .moveDown()
        .fontSize(16)
        .text(`Invoice ID: ${invoiceId}`, {continued: true})
        .text(`Date: ${date}`, {align: 'right'})
        .moveDown()
        .fontSize(12)
        items.forEach( (item) => {
            doc
                .text(`${item.name} (${item.quantity})`, {continued: true})
                .text(`$${item.price.toFixed(2)}`, {align: 'right'});
        },)

    doc.end();

    res.send({
        message: `Invoice ${invoiceId}  has been generated! PDF saved as ${filePath} in the server.`
    });
});