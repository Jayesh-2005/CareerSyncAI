import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiLock,
  FiEye,
  FiEyeOff,
  FiShield,
  FiTrash2,
  FiCheckCircle,
  FiAlertCircle
} from 'react-icons/fi'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import Toast from '../components/UI/Toast'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'

export default function Settings() {
  const { logout } = useAuth()

  // Password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)
  const [pwToast, setPwToast] = useState(null)

  // Delete account confirmation and popup state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteToast, setDeleteToast] = useState(null)
  const [showDeleteSuccessModal, setShowDeleteSuccessModal] = useState(false)

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPwToast(null)

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPwToast({ message: 'Please fill in all password fields.', tone: 'error' })
      return
    }

    if (newPassword.length < 6) {
      setPwToast({ message: 'New password must be at least 6 characters long.', tone: 'error' })
      return
    }

    if (newPassword !== confirmPassword) {
      setPwToast({ message: 'New passwords do not match.', tone: 'error' })
      return
    }

    setPwLoading(true)
    try {
      const res = await api.put('/api/auth/change-password', {
        currentPassword,
        newPassword,
        confirmPassword,
      })
      setPwToast({ message: res.data?.message || 'Password changed successfully!', tone: 'success' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      console.error('Password change error:', err)
      setPwToast({
        message: err.response?.data?.message || 'Failed to update password. Please check your current password.',
        tone: 'error',
      })
    } finally {
      setPwLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    setDeleteLoading(true)
    setDeleteToast(null)
    try {
      const res = await api.delete('/api/auth/delete-account')
      if (res.data?.success) {
        setShowDeleteConfirm(false)
        setShowDeleteSuccessModal(true)
      } else {
        setDeleteToast({
          message: res.data?.message || 'Failed to delete account. Please try again.',
          tone: 'error',
        })
      }
    } catch (err) {
      console.error('Delete account error:', err)
      setDeleteToast({
        message: err.response?.data?.message || 'Failed to delete account. Please try again.',
        tone: 'error',
      })
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Page Header */}
      <div className="rounded-3xl border border-white/10 bg-gradient-to-r from-slate-900 via-slate-900/90 to-indigo-950/40 p-6 sm:p-8 backdrop-blur-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
          <FiShield className="h-3.5 w-3.5" /> Account Center
        </div>
        <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Account Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your login password and account credentials.
        </p>
      </div>

      {/* Security & Password Card */}
      <Card hover={false}>
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="rounded-2xl bg-cyan-500/10 p-2.5 text-cyan-400">
            <FiLock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Change Password</h3>
            <p className="text-xs text-slate-400">Update your account login password</p>
          </div>
        </div>

        {pwToast && (
          <div className="mt-4">
            <Toast message={pwToast.message} tone={pwToast.tone} />
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="mt-6 space-y-5 max-w-xl">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrentPw ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 pr-11 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw(!showCurrentPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                {showCurrentPw ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNewPw ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 pr-11 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowNewPw(!showNewPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                {showNewPw ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPw ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 pr-11 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw(!showConfirmPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                {showConfirmPw ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={pwLoading} className="py-3 px-8 cursor-pointer">
              {pwLoading ? 'Updating Password...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Account Deletion */}
      <Card hover={false} className="border-red-500/20 bg-red-950/10">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-red-300 flex items-center gap-2">
                <FiTrash2 className="h-4 w-4" /> Delete Account
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Permanently delete your profile, assessment results, and account data.
              </p>
            </div>
            {!showDeleteConfirm && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="rounded-full border border-red-500/40 bg-red-500/10 px-5 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 transition cursor-pointer self-start sm:self-auto"
              >
                Delete Account
              </button>
            )}
          </div>

          {deleteToast && (
            <div className="mt-2">
              <Toast message={deleteToast.message} tone={deleteToast.tone} />
            </div>
          )}

          {showDeleteConfirm && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="rounded-2xl border border-red-500/30 bg-red-950/40 p-4 space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-red-500/20 p-2 text-red-400 shrink-0 mt-0.5">
                  <FiAlertCircle className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">Confirm Permanent Account Deletion</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Are you sure you want to permanently delete your account? All your aptitude assessment scores, verified academic marks, saved recommendations, and login credentials will be immediately wiped. This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={deleteLoading}
                  onClick={() => setShowDeleteConfirm(false)}
                  className="rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteLoading}
                  onClick={handleDeleteAccount}
                  className="rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-500 transition cursor-pointer flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-red-600/30"
                >
                  {deleteLoading ? (
                    <>
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Deleting Account...
                    </>
                  ) : (
                    'Confirm Deletion'
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </Card>

      {/* Account Deleted Successfully Popup Modal */}
      <AnimatePresence>
        {showDeleteSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-md rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-6 sm:p-8 text-center shadow-2xl shadow-emerald-500/10 z-10 space-y-4"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/20">
                <FiCheckCircle className="h-8 w-8" />
              </div>

              <h3 className="text-xl font-bold text-white sm:text-2xl">
                Account Deleted Successfully
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Your account and all associated data have been permanently removed from CareerSync AI.
              </p>

              <div className="pt-2">
                <Button
                  onClick={() => {
                    setShowDeleteSuccessModal(false)
                    logout()
                  }}
                  className="w-full py-3.5 text-sm font-semibold cursor-pointer"
                >
                  OK, Return to Login
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
