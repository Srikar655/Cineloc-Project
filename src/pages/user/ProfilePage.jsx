import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { User, Mail, Phone, Camera, Save, Lock } from 'lucide-react';
import { updateUserProfile } from '../../store/slices/authSlice';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user, isLoading } = useSelector(state => state.auth);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      phone: user?.phone || '',
    },
  });

  const { register: registerPwd, handleSubmit: handlePwdSubmit, reset: resetPwd, formState: { errors: pwdErrors } } = useForm();

  const onUpdateProfile = async (data) => {
    const result = await dispatch(updateUserProfile(data));
    if (updateUserProfile.fulfilled.match(result)) {
      toast.success('Profile updated successfully');
    } else {
      toast.error('Failed to update profile');
    }
  };

  const onChangePassword = async (data) => {
    try {
      await api.post('/auth/change-password/', data);
      toast.success('Password changed successfully');
      resetPwd();
      setIsChangingPassword(false);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to change password');
    }
  };

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8 max-w-2xl">
        <h1 className="text-3xl font-bold text-white font-display mb-8">Profile Settings</h1>

        {/* Profile Card */}
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <div className="w-20 h-20 bg-primary-500 rounded-2xl flex items-center justify-center text-white text-3xl font-bold">
                {user?.first_name?.[0]?.toUpperCase()}
              </div>
              <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-dark-700 border border-dark-600 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                <Camera className="w-3 h-3" />
              </button>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user?.full_name}</h2>
              <p className="text-gray-400">{user?.email}</p>
              <span className={`badge mt-1 ${user?.role === 'admin' ? 'badge-primary' : 'badge-info'}`}>
                {user?.role?.toUpperCase()}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onUpdateProfile)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">First Name</label>
                <input {...register('first_name', { required: true })} className="input-field" />
              </div>
              <div>
                <label className="input-label">Last Name</label>
                <input {...register('last_name', { required: true })} className="input-field" />
              </div>
            </div>

            <div>
              <label className="input-label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input value={user?.email} disabled className="input-field pl-10 opacity-50 cursor-not-allowed" />
              </div>
            </div>

            <div>
              <label className="input-label">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input {...register('phone')} placeholder="+91 XXXXX XXXXX" className="input-field pl-10" />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary flex items-center gap-2">
              <Save className="w-4 h-4" />
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">Change Password</h3>
            <button
              onClick={() => setIsChangingPassword(!isChangingPassword)}
              className="btn-ghost text-sm"
            >
              {isChangingPassword ? 'Cancel' : 'Change'}
            </button>
          </div>

          {isChangingPassword && (
            <form onSubmit={handlePwdSubmit(onChangePassword)} className="space-y-4">
              <div>
                <label className="input-label">Current Password</label>
                <input {...registerPwd('old_password', { required: true })} type="password" className="input-field" />
              </div>
              <div>
                <label className="input-label">New Password</label>
                <input {...registerPwd('new_password', { required: true, minLength: 8 })} type="password" className="input-field" />
              </div>
              <div>
                <label className="input-label">Confirm New Password</label>
                <input {...registerPwd('confirm_password', { required: true })} type="password" className="input-field" />
              </div>
              <button type="submit" className="btn-primary flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Update Password
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
