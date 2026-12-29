'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import PasswordInput from '@/components/PasswordInput';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    loading: 'Loading…',
    loginPrompt: 'Log in to manage your account.',
    login: 'Log in',
    back: '← My Account',
    title: 'Account Settings',
    profile: 'Profile',
    fullName: 'Full name',
    phone: 'Phone',
    phonePlaceholder: 'e.g. 0712 345 678',
    saving: 'Saving…',
    saveProfile: 'Save profile',
    saved: 'Saved.',
    saveFailed: 'Could not save changes.',
    emailTitle: 'Email address',
    current: 'Current:',
    newEmail: 'New email',
    confirmPw: 'Current password (to confirm)',
    updateEmail: 'Update email',
    emailUpdated: 'Email updated. Use your new email next time you log in.',
    emailFailed: 'Could not update email.',
    changePassword: 'Change password',
    setPassword: 'Set a password',
    googleOnly: 'Your account currently signs in with Google only. Set a password to also log in with your email.',
    currentPassword: 'Current password',
    newPassword: 'New password',
    confirmNew: 'Confirm new password',
    updatePassword: 'Update password',
    setPasswordBtn: 'Set password',
    mismatch: 'New passwords do not match.',
    passwordUpdated: 'Password updated.',
    passwordSet: 'Password set. You can now log in with email and password too.',
    passwordFailed: 'Could not update password.',
    deleteAccount: 'Delete my account',
  },
  sw: {
    loading: 'Inapakia…',
    loginPrompt: 'Ingia ili kusimamia akaunti yako.',
    login: 'Ingia',
    back: '← Akaunti Yangu',
    title: 'Mipangilio ya Akaunti',
    profile: 'Wasifu',
    fullName: 'Jina kamili',
    phone: 'Simu',
    phonePlaceholder: 'mf. 0712 345 678',
    saving: 'Inahifadhi…',
    saveProfile: 'Hifadhi wasifu',
    saved: 'Imehifadhiwa.',
    saveFailed: 'Imeshindwa kuhifadhi mabadiliko.',
    emailTitle: 'Barua pepe',
    current: 'Ya sasa:',
    newEmail: 'Barua pepe mpya',
    confirmPw: 'Nenosiri la sasa (kuthibitisha)',
    updateEmail: 'Badilisha barua pepe',
    emailUpdated: 'Barua pepe imebadilishwa. Tumia barua pepe mpya utakapoingia tena.',
    emailFailed: 'Imeshindwa kubadilisha barua pepe.',
    changePassword: 'Badilisha nenosiri',
    setPassword: 'Weka nenosiri',
    googleOnly: 'Akaunti yako kwa sasa inaingia kwa Google tu. Weka nenosiri ili uweze kuingia pia kwa barua pepe yako.',
    currentPassword: 'Nenosiri la sasa',
    newPassword: 'Nenosiri jipya',
    confirmNew: 'Thibitisha nenosiri jipya',
    updatePassword: 'Badilisha nenosiri',
    setPasswordBtn: 'Weka nenosiri',
    mismatch: 'Manenosiri mapya hayalingani.',
    passwordUpdated: 'Nenosiri limebadilishwa.',
    passwordSet: 'Nenosiri limewekwa. Sasa unaweza kuingia pia kwa barua pepe na nenosiri.',
    passwordFailed: 'Imeshindwa kubadilisha nenosiri.',
    deleteAccount: 'Futa akaunti yangu',
  },
};

export default function AccountSettingsPage() {
  const { data: session, status, update } = useSession();
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [profile, setProfile] = useState<any>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [emailMsg, setEmailMsg] = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordErr, setPasswordErr] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (status !== 'authenticated') return;
    fetch('/api/account')
      .then((r) => r.json())
      .then((data) => {
        setProfile(data);
        setName(data.name || '');
        setPhone(data.phone || '');
        setNewEmail(data.email || '');
      });
  }, [status]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileErr('');
    setProfileMsg('');
    setSavingProfile(true);
    const res = await fetch('/api/account', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone }),
    });
    const data = await res.json();
    setSavingProfile(false);
    if (!res.ok) {
      setProfileErr(data.error || x.saveFailed);
      return;
    }
    setProfileMsg(x.saved);
    update({ name });
  }

  async function saveEmail(e: React.FormEvent) {
    e.preventDefault();
    setEmailErr('');
    setEmailMsg('');
    setSavingEmail(true);
    const res = await fetch('/api/account/email', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newEmail, currentPassword: emailPassword }),
    });
    const data = await res.json();
    setSavingEmail(false);
    if (!res.ok) {
      setEmailErr(data.error || x.emailFailed);
      return;
    }
    setEmailMsg(x.emailUpdated);
    setEmailPassword('');
    setProfile((p: any) => ({ ...p, email: newEmail }));
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordErr('');
    setPasswordMsg('');
    if (newPassword !== confirmPassword) {
      setPasswordErr(x.mismatch);
      return;
    }
    setSavingPassword(true);
    const res = await fetch('/api/account/password', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    setSavingPassword(false);
    if (!res.ok) {
      setPasswordErr(data.error || x.passwordFailed);
      return;
    }
    setPasswordMsg(profile?.hasPassword ? x.passwordUpdated : x.passwordSet);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setProfile((p: any) => ({ ...p, hasPassword: true }));
  }

  if (status === 'loading' || (status === 'authenticated' && !profile)) {
    return <div className="max-w-md mx-auto px-4 py-16 text-night/50">{x.loading}</div>;
  }

  if (status === 'unauthenticated') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p className="text-night/60 mb-4">{x.loginPrompt}</p>
        <Link href="/login?callbackUrl=/account/settings&return=/account/settings" className="btn btn-primary">
          {x.login}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10 space-y-6">
      <div>
        <Link href="/account" className="text-sm text-teal-600 font-semibold">
          {x.back}
        </Link>
        <h1 className="font-display text-2xl font-bold mt-2">{x.title}</h1>
      </div>

      {/* Profile info */}
      <form onSubmit={saveProfile} className="card p-5 space-y-4">
        <h2 className="font-semibold">{x.profile}</h2>
        {profileErr && <div className="text-sm bg-clay/10 text-clay px-3 py-2 rounded-card">{profileErr}</div>}
        {profileMsg && <div className="text-sm bg-teal-50 text-teal-600 px-3 py-2 rounded-card">{profileMsg}</div>}
        <div>
          <label className="label">{x.fullName}</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label className="label">{x.phone}</label>
          <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={x.phonePlaceholder} />
        </div>
        <button className="btn btn-primary w-full" disabled={savingProfile}>
          {savingProfile ? x.saving : x.saveProfile}
        </button>
      </form>

      {/* Email */}
      <form onSubmit={saveEmail} className="card p-5 space-y-4">
        <h2 className="font-semibold">{x.emailTitle}</h2>
        <p className="text-xs text-night/50">{x.current} {profile.email}</p>
        {emailErr && <div className="text-sm bg-clay/10 text-clay px-3 py-2 rounded-card">{emailErr}</div>}
        {emailMsg && <div className="text-sm bg-teal-50 text-teal-600 px-3 py-2 rounded-card">{emailMsg}</div>}
        <div>
          <label className="label">{x.newEmail}</label>
          <input
            type="email"
            className="input"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            required
          />
        </div>
        {profile.hasPassword && (
          <div>
            <label className="label">{x.confirmPw}</label>
            <PasswordInput
              value={emailPassword}
              onChange={(e) => setEmailPassword(e.target.value)}
              required
            />
          </div>
        )}
        <button className="btn btn-primary w-full" disabled={savingEmail}>
          {savingEmail ? x.saving : x.updateEmail}
        </button>
      </form>

      {/* Password */}
      <form onSubmit={savePassword} className="card p-5 space-y-4">
        <h2 className="font-semibold">{profile.hasPassword ? x.changePassword : x.setPassword}</h2>
        {!profile.hasPassword && <p className="text-xs text-night/50">{x.googleOnly}</p>}
        {passwordErr && <div className="text-sm bg-clay/10 text-clay px-3 py-2 rounded-card">{passwordErr}</div>}
        {passwordMsg && <div className="text-sm bg-teal-50 text-teal-600 px-3 py-2 rounded-card">{passwordMsg}</div>}
        {profile.hasPassword && (
          <div>
            <label className="label">{x.currentPassword}</label>
            <PasswordInput
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
        )}
        <div>
          <label className="label">{x.newPassword}</label>
          <PasswordInput
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            required
          />
        </div>
        <div>
          <label className="label">{x.confirmNew}</label>
          <PasswordInput
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            required
          />
        </div>
        <button className="btn btn-primary w-full" disabled={savingPassword}>
          {savingPassword ? x.saving : profile.hasPassword ? x.updatePassword : x.setPasswordBtn}
        </button>
      </form>

      {/* Delete account */}
      <Link href="/delete-account" className="block text-center text-sm text-clay underline">
        {x.deleteAccount}
      </Link>
    </div>
  );
}