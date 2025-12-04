const axios = require('axios');
const FormData = require('form-data');

const sendSmsHandlerAsync = async (reciever_phone_number, message) => {
    const INTOUCHSMS_USERNAME ='muhirwa.clement';
    const INTOUCHSMS_PASSWORD ='muhirwa.clement1';
    const INTOUCHSMS_SENDER_NAME = 'Amalitech';
    const IN_TOUCH_SMS_URL = 'https://www.intouchsms.co.rw/api/sendsms/.json';
  
    try {
      // setting data as formaData and appending them
      const content = new FormData();
      content.append('recipients', reciever_phone_number.split('/')[0]);
      content.append('message', message);
      content.append('sender', INTOUCHSMS_SENDER_NAME);
  
      // get content Length size
      const ContentLength = await content.getLength((err, length) => {
        if (err) {
          console.error('Error getting content length:', err);
          throw new Error(err);
        }
        return length;
      });
  
      // converting Credential to base64
      const credential = Buffer.from(INTOUCHSMS_USERNAME+':'+INTOUCHSMS_PASSWORD,'utf8').toString('base64');
  
      // Setting header content
      const headerContet = {
        'Content-Type': 'multipart/form-data',
        'Content-Length': ContentLength,
        Authorization: "Basic " +credential,
        ...content.getHeaders(),
      };
  
      // setting axios object to send data
      const response = await axios.post(IN_TOUCH_SMS_URL, content, {
        headers: headerContet,
      });
  
      const data = response.data;
      return data;
    } catch (error) {
      throw new Error(error);
    }
  };
  
  module.exports = sendSmsHandlerAsync;