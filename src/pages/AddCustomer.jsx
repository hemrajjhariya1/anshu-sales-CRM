import React from 'react';
import Layout from '../components/Layout.jsx';
import CustomerForm from '../components/CustomerForm.jsx';

export default function AddCustomer() {
  return (
    <Layout title="Add Customer" showBack>
      <CustomerForm />
    </Layout>
  );
}
