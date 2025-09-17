import React, { useState } from 'react';
import * as Yup from 'yup';
import loginBg from 'assets/images/Login.svg';
import GlobalCard from 'components/Card';
import PrimaryButton from 'components/Buttons/PrimaryButton.jsx';
import GlobalForm from 'components/Form';
import GlobalField from 'components/Form/Field';
import { ReactComponent as TheLogo } from 'assets/images/image 145.svg';
import { useNavigate } from 'react-router-dom';
import { forgotPassword } from 'services/requests/loginRequest';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';

// Its the view of the login page where user can login by inputting his own credentilas.
export default function ForgotPassword() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const loginSchema = Yup.object().shape({
    email: Yup.string()
      .required('Email is required'),
  })

  const renderButton = () => (
    <PrimaryButton
      type="submit"
      text={loading ? 'Searching...' : 'Search'}
      className="w-full h-10 mt-2 bg-deepTeal"
      disabled={loading}
    />
  );

  const onSubmit = async ({ email }) => {
    setLoading(true);
    try {
      const data = await forgotPassword(email);
      if (data.status === 'success') {
        toast.info("Check the email to reset the password")
      }
    } catch (error) {
      toast.error("Email not Found")
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black">
      {/* Background Image */}
      <img
        src={loginBg}
        alt="Login Background"
        className="absolute inset-0 w-full h-full object-cover z-0"
      />

      {/* Logo (top-left, no overlap) */}
      <div className="relative z-10 p-4 md:p-8">
        <div className="w-32 md:w-48">
          <TheLogo className="w-full h-auto" />
        </div>
      </div>

      {/* Content Area */}
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-center px-4 pt-10 md:pt-0 gap-10 md:gap-32">
        {/* Login Card */}
        <GlobalCard
          className="w-full max-w-sm md:max-w-md shadow-xl rounded-2xl"
          bordered={false}
        >
          <div className="mb-6 text-center">
            <h2 className="text-lg font-semibold text-gray-800">Find Your Account</h2>
            <p className="text-gray-600 text-sm mt-1">
              Please enter your email address or mobile number to search for your account.
            </p>
          </div>
          <GlobalForm renderButton={renderButton} initialValues={{ email: '' }} onSubmit={onSubmit} validationSchema={loginSchema}>
            <GlobalField
              name="email"
              placeHolder="Enter your email..."
              labelName="Enter Email"
              className="mb-4"
            />
          </GlobalForm>
        </GlobalCard>
      </div>
    </div>
  );
}
