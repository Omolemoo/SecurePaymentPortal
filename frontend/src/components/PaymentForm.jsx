import { useState } from 'react';
import './PaymentForm.css';

export default function PaymentForm({ token }) {
  const [formData, setFormData] = useState({ recipientIBAN: '', swift: '', amount: '', currency: 'USD' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [showGuide, setShowGuide] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      const res = await fetch('http://localhost:3000/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ ...formData, amount: parseFloat(formData.amount) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus('Transaction ID: ' + data.txId + ' - Status: ' + data.status);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className='payment-container'>
      <h2>International Payment</h2>
      
      <form onSubmit={handleSubmit}>
        <div className='form-group'>
          <label>Recipient IBAN *</label>
          <input 
            name='recipientIBAN' 
            placeholder='DE89 3704 0044 0532 0130 00' 
            value={formData.recipientIBAN} 
            onChange={handleChange} 
            required 
          />
          <small className='hint'>Example: DE89 3704 0044 0532 0130 00</small>
        </div>

        <div className='form-group'>
          <label>SWIFT/BIC Code *</label>
          <input 
            name='swift' 
            placeholder='DEUTDEFF' 
            value={formData.swift} 
            onChange={handleChange} 
            required 
          />
          <small className='hint'>Example: DEUTDEFF (Germany), CHASUS33 (USA), GB82WEST12345698765432 (UK)</small>
        </div>

        <div className='form-group'>
          <label>Amount *</label>
          <input 
            name='amount' 
            type='number' 
            placeholder='100.00' 
            value={formData.amount} 
            onChange={handleChange} 
            required 
            min='0.01'
            step='0.01'
          />
        </div>

        <div className='form-group'>
          <label>Currency *</label>
          <select name='currency' value={formData.currency} onChange={handleChange}>
            <option value='USD'>USD - US Dollar</option>
            <option value='EUR'>EUR - Euro</option>
            <option value='GBP'>GBP - British Pound</option>
            <option value='JPY'>JPY - Japanese Yen</option>
            <option value='CHF'>CHF - Swiss Franc</option>
            <option value='CAD'>CAD - Canadian Dollar</option>
            <option value='AUD'>AUD - Australian Dollar</option>
          </select>
        </div>

        <button type='submit'>Send Payment</button>
      </form>

      {status && <p className='success'>{status}</p>}
      {error && <p className='error'>{error}</p>}

      <button className='guide-btn' onClick={() => setShowGuide(!showGuide)}>
        {showGuide ? 'Hide' : 'Show'} IBAN/SWIFT Guide
      </button>

      {showGuide && (
        <div className='guide'>
          <h3>📋 IBAN & SWIFT Code Guide</h3>
          
          <div className='guide-section'>
            <h4>What is an IBAN?</h4>
            <p>IBAN (International Bank Account Number) identifies bank accounts internationally.</p>
            <ul>
              <li>Up to 34 alphanumeric characters</li>
              <li>Starts with 2-letter country code (e.g., DE=Germany, GB=UK, US=USA)</li>
              <li>Followed by 2 check digits</li>
              <li>Then basic bank code and account number</li>
            </ul>
          </div>

          <div className='guide-section'>
            <h4>What is a SWIFT/BIC?</h4>
            <p>SWIFT/BIC (Society for Worldwide Interbank Financial Telecommunication / Bank Identifier Code) identifies banks globally.</p>
            <ul>
              <li>8 or 11 alphanumeric characters</li>
              <li>First 4 letters: Bank code</li>
              <li>Next 2 letters: Country code</li>
              <li>Next 2 characters: Location code</li>
              <li>Optional last 3 characters: Branch code</li>
            </ul>
          </div>

          <div className='guide-section'>
            <h4>Country Code Examples</h4>
            <table>
              <thead>
                <tr><th>Country</th><th>IBAN Example</th><th>SWIFT Example</th></tr>
              </thead>
              <tbody>
                <tr><td>Germany</td><td>DE89 3704 0044 0532 0130 00</td><td>DEUTDEFF</td></tr>
                <tr><td>United Kingdom</td><td>GB82 WEST 1234 5698 7654 32</td><td>WEST1234</td></tr>
                <tr><td>United States</td><td>US12 3456 7890 1234 5678 90</td><td>CHASUS33</td></tr>
                <tr><td>France</td><td>FR76 3000 6000 0112 3456 7890 19</td><td>BNPAFRPP</td></tr>
                <tr><td>Switzerland</td><td>CH93 0076 2011 6238 5295 7</td><td>UBSWCHZH</td></tr>
                <tr><td>Japan</td><td>JP12 3456 7890 1234 5678 90</td><td>MIZUJPJT</td></tr>
              </tbody>
            </table>
          </div>

          <div className='guide-section'>
            <h4>💡 Tips</h4>
            <ul>
              <li>Always double-check IBAN and SWIFT codes before sending</li>
              <li>IBANs often have spaces every 4 characters for readability</li>
              <li>SWIFT codes for branches end with XXX, WMW, etc.</li>
              <li>International transfers can take 1-5 business days</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
