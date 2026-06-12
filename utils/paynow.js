const { Paynow } = require('paynow');

const paynow = new Paynow(
    process.env.PAYNOW_INTEGRATION_ID,
    process.env.PAYNOW_INTEGRATION_KEY,
    process.env.PAYNOW_RESULT_URL,
    process.env.PAYNOW_RETURN_URL
);

module.exports = paynow;
