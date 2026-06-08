import { useState } from 'react';

export default function PaymentForm({ token }) {
  const [formData, setFormData] = useState({ recipientIBAN: '', swift: '', amount: '', currency: 'USD' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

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
    <div style={{ padding: '20px' }}>
      <h2>International Payment</h2>
      <form onSubmit={handleSubmit}>
        <div><input name='recipientIBAN' placeholder='Recipient IBAN' value={formData.recipientIBAN} onChange={handleChange} required /></div>
        <div><input name='swift' placeholder='SWIFT/BIC Code' value={formData.swift} onChange={handleChange} required /></div>
        <div><input name='amount' type='number' placeholder='Amount' value={formData.amount} onChange={handleChange} required /></div>
        <div>
          <select name='currency' value={formData.currency} onChange={handleChange}>
            <option value='USD'>USD</option>
            <option value='EUR'>EUR</option>
            <option value='GBP'>GBP</option>
          </select>
        </div>
        <button type='submit'>Send Payment</button>
      </form>
      {status && <p style={{ color: 'green' }}>{status}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}
