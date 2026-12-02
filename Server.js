const express = require('express');
const port = 4000;
const app = express();
const axios = require('axios');
const { error } = require('node:console');
require('dotenv').config();
app.use(express.json());


app.post('/pay' , async(req , res)=>{
    const item = {id : 1 , name : 'banana' , price : 5 , quantity : 2}
    const phoneNumber = process.env.PHONE_NUMBER;
    const totalAmount = item.price * item.quantity;
    try {
        const auth = await axios.get(
            'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
            {
                auth : {
                    username: process.env.CONSUMER_KEY,
                    password : process.env.CONSUMER_SECRET
                },
            }
        );

        const token = auth.data.access_token;
        console.log(token);

        const TimeStamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0 , 14);

        const password = Buffer.from(
            `${process.env.BUSINESS_SHORTCODE}${process.env.PASSKEY}${TimeStamp}`
        ).toString('base64');

        const STK_push = await axios.post(
            'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
            {
                "BusinessShortCode": process.env.BUSINESS_SHORTCODE,
                "Password": password,
                "Timestamp": TimeStamp,
                "TransactionType": "CustomerPayBillOnline",
                "Amount": totalAmount,
                "PartyA": phoneNumber,
                "PartyB": "174379",
                "PhoneNumber": phoneNumber,
                "CallBackURL": process.env.CALLBACK_URL,
                "AccountReference": "accountref",
                "TransactionDesc": "txndesc"
            },
            {
                headers : {
                    Authorization : `Bearer ${token}`
                }
            }
        );

        res.send(STK_push);

   } catch (error) {
  console.error('Error at /pay:', error);
}


});


const server = app.listen(port , ()=>{
    console.log('Server running');
});

server.on(error , (err)=>{
    if(err.message === 'EADDRINUSE'){
        console.error('Error port in use');
    }
    console.error('Error at port' , port)
})