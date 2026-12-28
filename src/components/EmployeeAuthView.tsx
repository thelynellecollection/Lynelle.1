import { useState, type FormEvent } from 'react';
import { Briefcase, Check, Clock, Lock, LogOut, ShieldAlert, UserCheck } from 'lucide-react';
import type {
  EmployeeAccessTier,
  EmployeeAccountRecord,
  EmployeeDepartment,
  ViewRoute,
} from '../types';

interface EmployeeAuthViewProps {
  brandName: string;
  isSignedIn: boolean;
  userEmail: string;
  userDisplayName: string;
  employeeRecord: EmployeeAccountRecord | null;
  authBusy: boolean;
  authError: string;
  onGoogleEmployeeSignUp: (input: {
    department: EmployeeDepartment;
    requestedRole: string;
    shiftNote: string;
    accessTier: EmployeeAccessTier;
  }) => Promise<void>;
  onGoogleEmployeeSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
}

const EMPLOYEE_PASSES: Array<{
  id: EmployeeAccessTier;
  title: string;
  priceLabel: string;
  summary: string;
}> = [
  {
    id: 'associate_pass',
    title: 'Associate Team Pass',
    priceLabel: 'Internal · Owner-Approved',
    summary: 'Access order fulfillment queue, shipping status updates, and approved client care notes.',
  },
  {
    id: 'lead_pass',
    title: 'Lead Associate Seat',
    priceLabel: 'Internal · Owner-Approved',
    summary: 'All Associate Pass access plus draft FAQ and training submissions for Owner review.',
  },
  {
    id: 'training_pass',
    title: 'Training & SOP Pass',
    priceLabel: 'Internal · Onboarding',
    summary: 'Read-only access to onboarding SOPs, care guides, and team checklists while training.',
  },
];

const DEPARTMENTS: EmployeeDepartment[] = [
  'Concierge',
  'Fulfillment',
  'Inventory',
  'Editorial',
  'Operations',
];

export function EmployeeAuthView({
  brandName,
  isSignedIn,
  userEmail,
  userDisplayName,
  employeeRecord,
  authBusy,
  authError,
  onGoogleEmployeeSignUp,
  onGoogleEmployeeSignIn,
  onSignOut,
  onNavigate,
}: EmployeeAuthViewProps) {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [department, setDepartment] = useState<EmployeeDepartment>('Fulfillment');
  const [requestedRole, setRequestedRole] = useState('Boutique Associate');
  const [shiftNote, setShiftNote] = useState('');
  const [accessTier, setAccessTier] = useState<EmployeeAccessTier>('associate_pass');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (requestedRole.trim().length < 2) {
      setFormError('Please enter your requested role or title.');
      return;
    }
    await onGoogleEmployeeSignUp({
      department,
      requestedRole: requestedRole.trim().slice(0, 60),
      shiftNote: shiftNote.trim().slice(0, 200),
      accessTier,
    });
  };

  return (
    <section className="max-w-[1120px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-8">
      <div className="bg-[#0B1628] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-7 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#DFC28B] inline-flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
            Separate Staff Portal · Google Account Required
          </p>
          <h1 className="font-display text-3xl md:text-5xl font-medium">
            Employee Sign Up & Team Access
          </h1>
          <p className="text-sm text-[#CBD3DF] leading-relaxed">
            This portal is strictly for {brandName} team members and is completely separate from both the Customer store and the private Owner Studio. All new staff sign-ups start as <strong>Pending</strong> until approved by the Owner.
          </p>
        </div>
        <div className="text-xs text-[#DFC28B] space-y-1.5 shrink-0">
          <p className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Zero access to Owner finances or taxes
          </p>
          {isSignedIn && (
            <p className="text-[#CBD3DF] break-all">Google: {userEmail || userDisplayName}</p>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#D4D8E2] rounded-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#4A576B]">
          New applicant or checking store policies before signing in?
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('careers')}
            className="px-3.5 py-2 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
          >
            Apply &amp; Take AI Interview →
          </button>
          <button
            type="button"
            onClick={() => onNavigate('policies')}
            className="px-3.5 py-2 text-xs font-semibold border border-[#C9A96E] bg-[#FDF9F0] text-[#0D1829] rounded-sm hover:bg-[#F3E9D2] cursor-pointer"
          >
            Safety Guidelines &amp; Employee Rules
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-3.5 py-2 text-xs font-medium border border-[#D4D8E2] bg-[#F7F7F9] text-[#0D1829] rounded-sm hover:border-[#10233F] cursor-pointer"
          >
            Contact HR / Store Office
          </button>
        </div>
      </div>

      {authError && (
        <div
          role="alert"
          className="bg-[#FDF2F2] border border-[#E6B8B8] rounded-sm px-5 py-3.5 text-sm text-[#9B2C2C]"
        >
          {authError}
        </div>
      )}

      {employeeRecord?.status === 'active' ? (
        <div className="bg-white border border-[#B7DBC9] rounded-sm p-8 space-y-5 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1D5C4B] inline-flex items-center gap-1.5">
            <UserCheck className="w-4 h-4" aria-hidden="true" />
            Approved Team Member
          </p>
          <h2 className="font-display text-2xl font-medium text-[#0D1829]">
            Welcome, {employeeRecord.displayName}
          </h2>
          <p className="text-sm text-[#4A576B]">
            Department: <strong>{employeeRecord.department}</strong> · Pass:{' '}
            <strong>{employeeRecord.accessTier.replace('_', ' ')}</strong>
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('employee-portal')}
              className="px-6 py-3 text-sm font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
            >
              Open Employee Workspace
            </button>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-1.5 px-4 py-3 text-xs font-medium border border-[#D4D8E2] text-[#4A576B] rounded-sm hover:text-[#0D1829] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      ) : employeeRecord?.status === 'pending' ? (
        <div className="bg-[#FFF9EC] border border-[#C9A96E] rounded-sm p-8 space-y-4 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#846427] inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4" aria-hidden="true" />
            Pending Owner Approval
          </p>
          <h2 className="font-display text-2xl font-medium text-[#0D1829]">
            Your Employee Request Is Under Review
          </h2>
          <p className="text-sm text-[#4A576B] leading-relaxed">
            Your Google account (<strong>{employeeRecord.email}</strong>) is registered for{' '}
            <strong>{employeeRecord.department}</strong> as{' '}
            <strong>{employeeRecord.requestedRole}</strong>. For security, employee workspace tools remain locked until the Owner approves your Team Access Pass.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-5 py-2.5 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
            >
              Return to Storefront
            </button>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="px-4 py-2.5 text-xs font-medium border border-[#D4D8E2] bg-white text-[#4A576B] rounded-sm cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      ) : employeeRecord?.status === 'suspended' ? (
        <div className="bg-[#FDF2F2] border border-[#E6B8B8] rounded-sm p-8 space-y-4 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9B2C2C] inline-flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            Access Suspended
          </p>
          <h2 className="font-display text-2xl font-medium text-[#0D1829]">
            Staff Access Is Currently Paused
          </h2>
          <p className="text-sm text-[#4A576B]">
            Please contact the store Owner to restore your employee access pass.
            {employeeRecord.ownerNote ? ` Note: ${employeeRecord.ownerNote}` : ''}
          </p>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="px-4 py-2.5 text-xs font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="inline-flex p-1 bg-[#ECEEF2] rounded-sm">
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`px-5 py-2 text-xs font-semibold rounded-sm cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#10233F] text-[#F7F7F9]'
                  : 'text-[#4A576B] hover:text-[#0D1829]'
              }`}
            >
              Employee Sign Up & Team Pass
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`px-5 py-2 text-xs font-semibold rounded-sm cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#10233F] text-[#F7F7F9]'
                  : 'text-[#4A576B] hover:text-[#0D1829]'
              }`}
            >
              Existing Staff Log In
            </button>
          </div>

          {mode === 'login' ? (
            <div className="bg-white border border-[#D4D8E2] rounded-sm p-8 max-w-xl space-y-4">
              <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                Staff Google Log In
              </h2>
              <p className="text-sm text-[#4A576B] leading-relaxed">
                Approved team members sign in with their verified Google account to open the Order Fulfillment & Client Care workspace.
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void onGoogleEmployeeSignIn()}
                className="px-6 py-3 text-sm font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer"
              >
                {authBusy ? 'Signing in...' : 'Employee Log In with Google'}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {EMPLOYEE_PASSES.map((pass) => {
                  const selected = accessTier === pass.id;
                  return (
                    <button
                      key={pass.id}
                      type="button"
                      onClick={() => setAccessTier(pass.id)}
                      className={`text-left p-5 rounded-sm border cursor-pointer space-y-2 ${
                        selected
                          ? 'bg-[#080E17] text-[#F7F2E7] border-[#C9A96E]'
                          : 'bg-[#F7F7F9] text-[#0D1829] border-[#D4D8E2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{pass.title}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />}
                      </div>
                      <p
                        className={`text-[11px] font-medium ${
                          selected ? 'text-[#DFC28B]' : 'text-[#846427]'
                        }`}
                      >
                        {pass.priceLabel}
                      </p>
                      <p
                        className={`text-xs leading-relaxed ${
                          selected ? 'text-[#CBD3DF]' : 'text-[#4A576B]'
                        }`}
                      >
                        {pass.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs font-medium text-[#0D1829]">
                  Department
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as EmployeeDepartment)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2.5 text-sm font-normal"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 text-xs font-medium text-[#0D1829]">
                  Requested Role / Title
                  <input
                    type="text"
                    maxLength={60}
                    value={requestedRole}
                    onChange={(e) => setRequestedRole(e.target.value)}
                    placeholder="e.g., Packing Associate"
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2.5 text-sm font-normal"
                  />
                </label>
              </div>

              <label className="block space-y-1.5 text-xs font-medium text-[#0D1829]">
                Shift / Availability Note (optional)
                <input
                  type="text"
                  maxLength={200}
                  value={shiftNote}
                  onChange={(e) => setShiftNote(e.target.value)}
                  placeholder="Mon–Fri mornings, St. Louis fulfillment"
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2.5 text-sm font-normal"
                />
              </label>

              {formError && (
                <p role="alert" className="text-xs text-[#9B2C2C]">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={authBusy}
                  className="px-6 py-3 text-sm font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-60 cursor-pointer"
                >
                  {authBusy
                    ? 'Submitting Request...'
                    : 'Request Employee Access with Google'}
                </button>
                <span className="text-xs text-[#4A576B]">
                  Your request stays Pending until the Owner approves it.
                </span>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
