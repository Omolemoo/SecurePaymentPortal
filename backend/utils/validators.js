const patterns = {
  // Only allow alphanumeric + hyphen, 3-30 chars
  username: /^[a-zA-Z0-9\-]{3,30}$/,
  // International IBAN (basic generic pattern)
  iban: /^[A-Z]{2}[0-9]{2}[A-Z0-9]{4}[0-9]{7}([A-Z0-9]?){0,16}$/,
  // SWIFT/BIC (8 or 11 alphanumerics)
  swift: /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/,
  // Email - simplified RFC-5322
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  // Currency code ISO-4217
  currency: /^[A-Z]{3}$/
};

module.exports = {
  patterns,
  isValid(fieldName, value) {
    const re = patterns[fieldName];
    return re ? re.test(value) : false;
  }
};
