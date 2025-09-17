import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as Yup from 'yup';
import loginBg from 'assets/images/Login.svg';
import GlobalCard from 'components/Card';
import PrimaryButton from 'components/Buttons/PrimaryButton.jsx';
import GlobalForm from 'components/Form';
import GlobalPasswordField from 'components/Form/Password';
import { ReactComponent as TheLogo } from 'assets/images/image 145.svg';
import { useNavigate } from 'react-router-dom';
import { resetPasswordRequest } from 'services/requests/loginRequest';
import { useDispatch } from 'react-redux';
import { loginSuccess } from 'features/authentication/authSlice';
import { toast } from 'react-toastify';

// Its the view of the login page where user can login by inputting his own credentilas.
export default function ResetPassword() {
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const resetPasswordSchema = Yup.object().shape({
    password: Yup.string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters'),

    confirmPassword: Yup.string()
      .required('Please confirm your password')
      .oneOf([Yup.ref('password'), null], 'Passwords must match'),
  })

  const renderButton = () => (
    <PrimaryButton
      type="submit"
      text={loading ? 'Logging in...' : 'Log in'}
      className="w-full h-10 mt-2 bg-deepTeal"
      disabled={loading}
    />
  );

  const onSubmit = async ({ password }) => {
    setLoading(true);
    try {
      const data = await resetPasswordRequest(token, password);
      if (data.status === 'success') {
        toast.success("Password reset successfully go to login screen and logg in")
      }
    } catch (error) {
      console.error('Login error:', error);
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
            <h2 className="text-lg font-semibold text-gray-800">Password</h2>
            <p className="text-gray-600 text-sm mt-1">
              Enter Password and confirmation password
            </p>
          </div>
          <GlobalForm renderButton={renderButton} initialValues={{ password: '', confirmPassword: '' }} onSubmit={onSubmit} validationSchema={resetPasswordSchema}>
            <GlobalPasswordField
              name="password"
              placeHolder="Enter new password..."
              labelName="Enter Password"
              className="mb-4"
            />
            <GlobalPasswordField
              name="confirmPassword"
              placeHolder="Confirm your password..."
              labelName="Confirm Password"
              className="mb-4"
            />
          </GlobalForm>
        </GlobalCard>
      </div>
    </div>
  );
}
