import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { X } from 'lucide-react';
import { UK_REGIONS } from '../data/courses';
import { UkRegion, UserProfile } from '../types/training';

interface ProfileModalProps {
  open: boolean;
  user: User | null;
  profile: UserProfile | null;
  onClose: () => void;
  onSave: (input: {
    fullName: string;
    roleTitle: string;
    nmcPinOrStaffId?: string;
    organisation?: string;
    ukRegion: UkRegion;
  }) => Promise<void>;
}

const COMMON_ROLES = [
  'Registered Nurse (RGN / RMN)',
  'Senior Healthcare Assistant',
  'Domiciliary Care Worker',
  'Registered Care Home Manager',
  'Support Worker',
  'Clinical Governance Lead',
];

export function ProfileModal({
  open,
  user,
  profile,
  onClose,
  onSave,
}: ProfileModalProps) {
  const [fullName, setFullName] = useState('');
  const [roleTitle, setRoleTitle] = useState(COMMON_ROLES[0]);
  const [nmcPinOrStaffId, setNmcPinOrStaffId] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [ukRegion, setUkRegion] = useState<UkRegion>('London');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFullName(profile?.fullName || user?.displayName || '');
    setRoleTitle(profile?.roleTitle || COMMON_ROLES[0]);
    setNmcPinOrStaffId(profile?.nmcPinOrStaffId || '');
    setOrganisation(profile?.organisation || '');
    setUkRegion(profile?.ukRegion || 'London');
  }, [open, profile, user]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) return;
    setSaving(true);
    try {
      await onSave({
        fullName,
        roleTitle,
        nmcPinOrStaffId,
        organisation,
        ukRegion,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Healthcare Professional Profile"
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <h2 className="font-display text-lg font-semibold text-slate-950">
            Healthcare Professional Profile
          </h2>
          <button
            type="button"
            aria-label="Close profile modal"
            onClick={onClose}
            className="p-1 text-slate-500 hover:text-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
              Full Name (Printed on Certificates)
            </label>
            <input
              id="prof-name"
              type="text"
              required
              maxLength={100}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
            />
          </div>

          <div>
            <label htmlFor="prof-role" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
              Clinical Role
            </label>
            <select
              id="prof-role"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#b84316]"
            >
              {COMMON_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prof-pin" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                NMC PIN / Staff ID
              </label>
              <input
                id="prof-pin"
                type="text"
                maxLength={32}
                value={nmcPinOrStaffId}
                onChange={(e) => setNmcPinOrStaffId(e.target.value)}
                placeholder="e.g. 19G1428E"
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
              />
            </div>

            <div>
              <label htmlFor="prof-region" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                UK Region
              </label>
              <select
                id="prof-region"
                value={ukRegion}
                onChange={(e) => setUkRegion(e.target.value as UkRegion)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#b84316]"
              >
                {UK_REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prof-org" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
              Primary Employer / Care Group
            </label>
            <input
              id="prof-org"
              type="text"
              maxLength={120}
              value={organisation}
              onChange={(e) => setOrganisation(e.target.value)}
              placeholder="e.g. Oakfield Residential Care"
              className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#eee9e2]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#6b6661] hover:text-[#171514]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-[#b84316] hover:bg-[#9a3510] disabled:opacity-60 text-white text-xs font-medium rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
