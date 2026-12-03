'use client';
import { PasswordResetForm } from '@niledatabase/react';
import { useState } from 'react';

// Need the email in order to reset
export default function ResetPasswordClientSide({ email }: { email: string }) {
  const [success, setSuccess] = useState(false);
  return (
    <div className="w-2xl mx-auto p-10">
      <PasswordResetForm
        mode="forgot"
        defaultValues={{ email }}
        onSuccess={() => {
          setSuccess(true);
          setTimeout(() => {
            window.location.reload();
          }, 3000);
        }}
      />
      <div
        className={`text-2xl text-green-500 ${
          success ? 'opacity-100' : 'opacity-0'
        } transition-opacity`}
      >
        Password updated
      </div>
    </div>
  );
}
