import React, { useState } from 'react';
import * as Yup from 'yup';
import loginBg from 'assets/images/Login.svg';
import { Checkbox } from 'antd';
import GlobalCard from 'components/Card';
import PrimaryButton from 'components/Buttons/PrimaryButton.jsx';
import GlobalForm from 'components/Form';
import GlobalField from 'components/Form/Field';
import GlobalPasswordField from 'components/Form/Password';
import { ReactComponent as TheLogo } from 'assets/images/image 145.svg';
import { Link, useNavigate } from 'react-router-dom';
import { loginRequest } from 'services/requests/loginRequest';
import { useDispatch } from 'react-redux';
import { loginSuccess } from 'features/authentication/authSlice';
import { toast } from 'react-toastify';

// Its the view of the login page where user can login by inputting his own credentilas.
export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const loginSchema = Yup.object().shape({
    email: Yup.string()
      .required('Email is required'),
    password: Yup.string()
      .required('Password is required'),
  })

  const renderButton = () => (
    <PrimaryButton
      type="submit"
      text={loading ? 'Logging in...' : 'Log in'}
      className="w-full h-10 mt-2 bg-deepTeal"
      disabled={loading}
    />
  );

  const onSubmit = async (values, { setSubmitting, setErrors }) => {
    setLoading(true);
    try {
      const data = await loginRequest(values.email, values.password);
      if (data.status === 'success') {
        dispatch(loginSuccess(data));
        const role = data.user.role;
        const roleRoutes = {
          ceo: '/dashboard',
          fronter: '/sales-department/fronter',
          saleManager: '/sales-department/fronter',
          closer: '/sales-department/closer',
          saleDirector: '/sales-department/fronter',
          qaExecutive: '/qa-department/qa-exective',
          qaManager: '/qa-department/qa-manager',
          qaDirector: '/qa-department/qa-manager',
          cstExecutive: '/cst-department/cst-exective',
          cstManager: '/cst-department/cst-manager',
          cstDirector: '/cst-department/cst-manager',
          hr: '/employee',
          operationsManager: '/sales-department/fronter',
          coordinationManager: '/coordination-department/clients'
        };

        if (role in roleRoutes) {
          navigate(roleRoutes[role]);
        } else {
          console.warn('No matching route for role:', role);
          navigate('/login');
        }
      }
    } catch (error) {
      const message = error?.response?.data?.message || 'Login failed';
      toast.error(message);
      console.error(error);
      setErrors({ email: message });
    } finally {
      setLoading(false);
      setSubmitting(false);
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
        {/* Left Text */}
        <div className="text-center md:text-left max-w-sm md:max-w-md">
          <h1 className="text-white text-3xl md:text-5xl font-semibold">
            Login into your account
          </h1>
          <h3 className="text-gray-200 text-base md:text-2xl mt-2">
            Enter your email and password to log in
          </h3>
        </div>

        {/* Login Card */}
        <GlobalCard
          className="w-full max-w-sm md:max-w-md shadow-xl rounded-2xl"
          bordered={false}
        >
          <div className="mb-6 text-center">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Log in</h2>
            <p className="text-gray-600 text-sm mt-1 dakr:text-white">
              Enter your email and password to log in
            </p>
          </div>
          <GlobalForm renderButton={renderButton} initialValues={{ email: '', password: '' }} onSubmit={onSubmit} validationSchema={loginSchema}>
            <GlobalField
              name="email"
              placeHolder="Enter your email..."
              labelName="Enter Email"
              className="mb-4"
            />
            <GlobalPasswordField
              name="password"
              placeHolder="Enter your password..."
              labelName="Enter Password"
              className="mb-4"
            />

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-2">
              <Checkbox className="text-gray-600 text-sm">Remember me</Checkbox>
              <Link to="/forgot-password" className="text-primary text-sm font-medium">
                Forgot Password?
              </Link>
            </div>
          </GlobalForm>
        </GlobalCard>
      </div>
    </div>
  );
}
