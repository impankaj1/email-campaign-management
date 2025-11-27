import React from 'react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { SignupForm } from '../components/auth/SignupForm';

export const SignupPage: React.FC = () => {
  return (
    <AuthLayout
      title='Create an account'
      description='Get started with your email campaigns'
    >
      <SignupForm />
    </AuthLayout>
  );
};
