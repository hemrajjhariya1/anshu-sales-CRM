import React from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import CustomerForm from '../components/CustomerForm.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function EditCustomer() {
  const { id } = useParams();
  const { customers, loading } = useApp();
  const customer = customers.find((c) => c.id === id);

  return (
    <Layout title="Edit Customer" showBack>
      {loading ? (
        <div className="text-center py-10 text-gray-400 text-sm">Loading…</div>
      ) : customer ? (
        <CustomerForm existing={customer} />
      ) : (
        <div className="text-center py-16 text-gray-400 text-sm">Customer not found.</div>
      )}
    </Layout>
  );
}
