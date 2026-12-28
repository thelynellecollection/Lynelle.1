import { useMemo, useState, type FormEvent } from 'react';
import {
  Calendar,
  Check,
  DollarSign,
  Download,
  FileSpreadsheet,
  HeartPulse,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  EmployeeAccountRecord,
  PayrollEntryRecord,
  ShiftApprovalStatus,
  ShiftType,
  StaffShiftRecord,
} from '../../types';
import { formatCurrency } from '../../utils/commerce';

interface StaffSchedulePayrollPanelProps {
  employees: EmployeeAccountRecord[];
  shifts: StaffShiftRecord[];
  payrollEntries: PayrollEntryRecord[];
  onCreateShift: (
    shift: Omit<StaffShiftRecord, 'id' | 'createdAtLabel'>
  ) => Promise<void>;
  onUpdateShiftStatus: (
    shiftId: string,
    approvalStatus: ShiftApprovalStatus
  ) => Promise<void>;
  onDeleteShift: (shiftId: string) => Promise<void>;
  onCreatePayrollEntry: (entry: Omit<PayrollEntryRecord, 'id'>) => Promise<void>;
  onMarkPayrollPaid: (payId: string) => Promise<void>;
}

const SHIFT_TYPE_LABELS: Record<ShiftType, string> = {
  scheduled: 'Scheduled Work Shift',
  sick_day: 'Sick / Medical Day',
  pto_day_off: 'Personal / Day Off',
  holiday: 'Store Holiday',
};

const APPROVAL_LABELS: Record<ShiftApprovalStatus, string> = {
  scheduled: 'Confirmed on Calendar',
  pending_request: 'Pending Owner Approval',
  approved: 'Approved Time Off',
  declined: 'Declined',
};

export function StaffSchedulePayrollPanel({
  employees,
  shifts,
  payrollEntries,
  onCreateShift,
  onUpdateShiftStatus,
  onDeleteShift,
  onCreatePayrollEntry,
  onMarkPayrollPaid,
}: StaffSchedulePayrollPanelProps) {
  const [subTab, setSubTab] = useState<'calendar' | 'payroll' | 'compliance'>('calendar');
  const [shiftFilter, setShiftFilter] = useState<'all' | 'pending_request' | 'scheduled' | 'leave'>('all');
  const [notice, setNotice] = useState('');

  // Shift scheduler form state
  const activeEmployees = employees.filter((e) => e.status === 'active');
  const [selectedEmpUid, setSelectedEmpUid] = useState<string>(
    activeEmployees[0]?.uid || 'staff-sample-1'
  );
  const [manualEmpName, setManualEmpName] = useState('Jordan Vance');
  const [dateIso, setDateIso] = useState('2027-01-05');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [roleTitle, setRoleTitle] = useState('Order Fulfillment & Gift Packing');
  const [shiftType, setShiftType] = useState<ShiftType>('scheduled');
  const [hoursPlanned, setHoursPlanned] = useState(8);
  const [reasonNote, setReasonNote] = useState('');

  // Payroll form state
  const [payPeriod, setPayPeriod] = useState('Dec 16 – Dec 31, 2026');
  const [payDate, setPayDate] = useState('2027-01-02');
  const [payEmpUid, setPayEmpUid] = useState<string>(activeEmployees[0]?.uid || 'staff-sample-1');
  const [payEmpName, setPayEmpName] = useState('Jordan Vance');
  const [hoursWorked, setHoursWorked] = useState(40);
  const [hourlyRate, setHourlyRate] = useState(21);
  const [withholdingRatePct, setWithholdingRatePct] = useState(14.6);
  const [paymentMethod, setPaymentMethod] = useState<PayrollEntryRecord['paymentMethod']>('Direct Deposit');
  const [payNotes, setPayNotes] = useState('Bi-weekly store fulfillment payroll');

  const pendingLeaveCount = shifts.filter((s) => s.approvalStatus === 'pending_request').length;

  const sortedShifts = useMemo(() => {
    const filtered = shifts.filter((s) => {
      if (shiftFilter === 'pending_request') return s.approvalStatus === 'pending_request';
      if (shiftFilter === 'scheduled') return s.shiftType === 'scheduled';
      if (shiftFilter === 'leave') {
        return s.shiftType === 'sick_day' || s.shiftType === 'pto_day_off';
      }
      return true;
    });
    return [...filtered].sort((a, b) => a.dateIso.localeCompare(b.dateIso));
  }, [shifts, shiftFilter]);

  const grossCalc = Math.round(hoursWorked * hourlyRate * 100) / 100;
  const employeeTaxCalc = Math.round(grossCalc * (withholdingRatePct / 100) * 100) / 100;
  // Standard Employer FICA (6.2% SS + 1.45% Medicare = 7.65%) + Est FUTA/MO SUTA (~2.0%)
  const employerTaxCalc = Math.round(grossCalc * 0.0965 * 100) / 100;
  const netPayCalc = Math.max(0, Math.round((grossCalc - employeeTaxCalc) * 100) / 100);

  const totalPayrollPaid = payrollEntries
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.grossPay, 0);
  const totalEmployerTaxes = payrollEntries.reduce(
    (sum, p) => sum + p.employerTaxEstimate,
    0
  );

  const handleAssignShift = async (e: FormEvent) => {
    e.preventDefault();
    setNotice('');
    const matchedEmp = activeEmployees.find((emp) => emp.uid === selectedEmpUid);
    const empName = matchedEmp?.displayName || manualEmpName.trim() || 'Boutique Staff';
    await onCreateShift({
      employeeUid: matchedEmp?.uid || selectedEmpUid || 'staff-sample-1',
      employeeName: empName,
      dateIso,
      startTime,
      endTime,
      roleTitle: roleTitle.trim() || 'Store Operations Shift',
      shiftType,
      approvalStatus: shiftType === 'scheduled' ? 'scheduled' : 'approved',
      reasonNote: reasonNote.trim(),
      hoursPlanned: Math.max(0, Math.min(24, Number(hoursPlanned) || 8)),
    });
    setReasonNote('');
    setNotice(`Added ${SHIFT_TYPE_LABELS[shiftType]} for ${empName} on ${dateIso}.`);
  };

  const handleRunPayroll = async (e: FormEvent) => {
    e.preventDefault();
    setNotice('');
    const matchedEmp = activeEmployees.find((emp) => emp.uid === payEmpUid);
    const empName = matchedEmp?.displayName || payEmpName.trim() || 'Boutique Staff';
    await onCreatePayrollEntry({
      employeeUid: matchedEmp?.uid || payEmpUid || 'staff-sample-1',
      employeeName: empName,
      periodLabel: payPeriod.trim() || 'Current Pay Period',
      hoursWorked: Math.max(0, hoursWorked),
      hourlyRate: Math.max(0, hourlyRate),
      grossPay: grossCalc,
      taxWithholding: employeeTaxCalc,
      employerTaxEstimate: employerTaxCalc,
      netPay: netPayCalc,
      paymentMethod,
      status: 'paid',
      payDate,
      notes: payNotes.trim(),
    });
    setNotice(
      `Recorded payroll (${formatCurrency(netPayCalc)} net · ${formatCurrency(grossCalc)} gross) for ${empName} and logged wage expense in Business Books.`
    );
  };

  const handleExportPayrollCsv = () => {
    const headers = [
      'Employee',
      'Period',
      'Pay_Date',
      'Hours',
      'Rate_USD',
      'Gross_USD',
      'Employee_Withholding_USD',
      'Employer_Tax_Est_USD',
      'Net_Pay_USD',
      'Method',
      'Status',
    ];
    const rows = payrollEntries.map((p) => [
      p.employeeName,
      p.periodLabel,
      p.payDate,
      p.hoursWorked,
      p.hourlyRate.toFixed(2),
      p.grossPay.toFixed(2),
      p.taxWithholding.toFixed(2),
      p.employerTaxEstimate.toFixed(2),
      p.netPay.toFixed(2),
      p.paymentMethod,
      p.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((cell) => {
            let s = String(cell);
            if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
            return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
          })
          .join(',')
      )
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SS-Whitmins-Payroll-Tax-Report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* KPI Header */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#D4D8E2] rounded-sm p-4">
          <p className="text-xs text-[#4A576B]">Calendar Shifts</p>
          <p className="font-mono text-2xl font-medium text-[#0D1829] mt-1 tabular-nums">
            {shifts.filter((s) => s.shiftType === 'scheduled').length}
          </p>
        </div>
        <div className="bg-white border border-[#D4D8E2] rounded-sm p-4">
          <p className="text-xs text-[#4A576B]">Sick / Day-Off Requests</p>
          <p className="font-mono text-2xl font-medium text-[#846427] mt-1 tabular-nums">
            {pendingLeaveCount} pending
          </p>
        </div>
        <div className="bg-white border border-[#D4D8E2] rounded-sm p-4">
          <p className="text-xs text-[#4A576B]">Gross Payroll Issued</p>
          <p className="font-mono text-2xl font-medium text-[#1D5C4B] mt-1 tabular-nums">
            {formatCurrency(totalPayrollPaid)}
          </p>
        </div>
        <div className="bg-white border border-[#D4D8E2] rounded-sm p-4">
          <p className="text-xs text-[#4A576B]">Employer Tax Reserve</p>
          <p className="font-mono text-2xl font-medium text-[#0D1829] mt-1 tabular-nums">
            {formatCurrency(totalEmployerTaxes)}
          </p>
        </div>
      </div>

      {notice && (
        <p role="status" className="text-xs text-[#1D5C4B] bg-white border border-[#D4D8E2] px-4 py-2.5 rounded-sm">
          {notice}
        </p>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[#D4D8E2] pb-3">
        {(
          [
            ['calendar', `Work Calendar & Sick / Days Off (${shifts.length})`, Calendar],
            ['payroll', `Payroll Runner & Pay Stubs (${payrollEntries.length})`, DollarSign],
            ['compliance', 'Missouri & Federal Payroll Tax Guide', FileSpreadsheet],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-sm border cursor-pointer ${
              subTab === id
                ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {subTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Assign Shift or Time Off Form */}
          <form
            onSubmit={handleAssignShift}
            className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4 h-fit"
          >
            <h3 className="font-display text-2xl font-medium text-[#0D1829]">
              Add Work Shift or Leave Entry
            </h3>
            <p className="text-xs text-[#4A576B]">
              Assign store shifts, fulfillment blocks, sick coverage, or approved paid days off on the shared team calendar.
            </p>

            {activeEmployees.length > 0 ? (
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Approved Employee
                <select
                  value={selectedEmpUid}
                  onChange={(e) => setSelectedEmpUid(e.target.value)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-normal"
                >
                  {activeEmployees.map((emp) => (
                    <option key={emp.uid} value={emp.uid}>
                      {emp.displayName} ({emp.department})
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Employee Name
                <input
                  type="text"
                  value={manualEmpName}
                  onChange={(e) => setManualEmpName(e.target.value)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-normal"
                />
              </label>
            )}

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Calendar Date
                <input
                  type="date"
                  value={dateIso}
                  onChange={(e) => setDateIso(e.target.value)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-normal"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Entry Type
                <select
                  value={shiftType}
                  onChange={(e) => setShiftType(e.target.value as ShiftType)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-normal"
                >
                  {(Object.keys(SHIFT_TYPE_LABELS) as ShiftType[]).map((t) => (
                    <option key={t} value={t}>
                      {SHIFT_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Start Time
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-2 text-xs font-normal"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                End Time
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-2 text-xs font-normal"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Hours
                <input
                  type="number"
                  min={0}
                  max={24}
                  step="0.5"
                  value={hoursPlanned}
                  onChange={(e) => setHoursPlanned(Number(e.target.value) || 0)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-2 text-xs font-mono tabular-nums"
                />
              </label>
            </div>

            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="Shift duties (e.g., Order Packing & Wholesale Restock)"
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={reasonNote}
              onChange={(e) => setReasonNote(e.target.value)}
              placeholder="Optional instructions or sick/time-off note..."
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs"
            />

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Save to Calendar
            </button>
          </form>

          {/* Schedule & Leave Approval Feed */}
          <div className="lg:col-span-7 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                Calendar Schedule & Leave Requests
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'All'],
                    ['pending_request', `Pending (${pendingLeaveCount})`],
                    ['scheduled', 'Work Shifts'],
                    ['leave', 'Sick / Days Off'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setShiftFilter(key)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-sm border cursor-pointer ${
                      shiftFilter === key
                        ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                        : 'bg-[#F7F7F9] text-[#4A576B] border-[#D4D8E2]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {sortedShifts.length === 0 ? (
              <p className="text-sm text-[#4A576B]">No shifts or leave entries match this filter.</p>
            ) : (
              <div className="divide-y divide-[#ECEEF2]">
                {sortedShifts.map((shift) => (
                  <div
                    key={shift.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-[#4A576B]">
                        <span className="font-mono font-medium text-[#0D1829]">
                          {shift.dateIso}
                        </span>
                        {' · '}
                        {shift.startTime}–{shift.endTime} ({shift.hoursPlanned}h)
                        {' · '}
                        <span className="text-[#846427] font-medium">
                          {SHIFT_TYPE_LABELS[shift.shiftType]}
                        </span>
                      </p>
                      <p className="text-sm font-medium text-[#0D1829]">
                        {shift.employeeName} — {shift.roleTitle}
                      </p>
                      <p className="text-xs text-[#4A576B]">
                        Status:{' '}
                        <strong
                          className={
                            shift.approvalStatus === 'pending_request'
                              ? 'text-[#846427]'
                              : shift.approvalStatus === 'declined'
                              ? 'text-[#9B2C2C]'
                              : 'text-[#1D5C4B]'
                          }
                        >
                          {APPROVAL_LABELS[shift.approvalStatus]}
                        </strong>
                        {shift.reasonNote ? ` · ${shift.reasonNote}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {shift.approvalStatus === 'pending_request' && (
                        <>
                          <button
                            type="button"
                            onClick={() => void onUpdateShiftStatus(shift.id, 'approved')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-[#1D5C4B] text-white rounded-sm hover:opacity-90 cursor-pointer"
                          >
                            <Check className="w-3 h-3" aria-hidden="true" />
                            Approve Off
                          </button>
                          <button
                            type="button"
                            onClick={() => void onUpdateShiftStatus(shift.id, 'declined')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#D4D8E2] text-[#9B2C2C] rounded-sm hover:bg-[#FFF5F5] cursor-pointer"
                          >
                            <X className="w-3 h-3" aria-hidden="true" />
                            Decline
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove calendar entry for ${shift.employeeName}`}
                        onClick={() => void onDeleteShift(shift.id)}
                        className="p-1.5 text-[#4A576B] hover:text-[#9B2C2C] border border-[#D4D8E2] rounded-sm cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'payroll' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleRunPayroll}
            className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4 h-fit"
          >
            <h3 className="font-display text-2xl font-medium text-[#0D1829]">
              Calculate & Run Employee Payroll
            </h3>
            <p className="text-xs text-[#4A576B]">
              Automatically computes employee withholding, employer FICA/SUTA tax reserve, sends the pay stub to the employee portal, and logs payroll into Business Books.
            </p>

            {activeEmployees.length > 0 ? (
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Employee
                <select
                  value={payEmpUid}
                  onChange={(e) => setPayEmpUid(e.target.value)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-normal"
                >
                  {activeEmployees.map((emp) => (
                    <option key={emp.uid} value={emp.uid}>
                      {emp.displayName} ({emp.department})
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Employee Name
                <input
                  type="text"
                  value={payEmpName}
                  onChange={(e) => setPayEmpName(e.target.value)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-normal"
                />
              </label>
            )}

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Pay Period Label
                <input
                  type="text"
                  value={payPeriod}
                  onChange={(e) => setPayPeriod(e.target.value)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-normal"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Pay Date
                <input
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-normal"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Hours
                <input
                  type="number"
                  min={0}
                  max={400}
                  step="0.5"
                  value={hoursWorked}
                  onChange={(e) => setHoursWorked(Number(e.target.value) || 0)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-2 text-xs font-mono tabular-nums"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Hourly Rate ($)
                <input
                  type="number"
                  min={0}
                  max={1000}
                  step="0.5"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value) || 0)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-2 text-xs font-mono tabular-nums"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
                Tax Withholding (%)
                <input
                  type="number"
                  min={0}
                  max={50}
                  step="0.1"
                  value={withholdingRatePct}
                  onChange={(e) => setWithholdingRatePct(Number(e.target.value) || 0)}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-2 text-xs font-mono tabular-nums"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
              Payment Method
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as PayrollEntryRecord['paymentMethod'])
                }
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-normal"
              >
                <option value="Direct Deposit">Direct Deposit (ACH)</option>
                <option value="Business Check">Business Check</option>
                <option value="Zelle / Instant">Zelle / Instant Business Transfer</option>
              </select>
            </label>

            <input
              type="text"
              value={payNotes}
              onChange={(e) => setPayNotes(e.target.value)}
              placeholder="Pay stub note (e.g., includes holiday hours)"
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs"
            />

            {/* Live Pay Preview */}
            <dl className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#4A576B]">Gross Pay</dt>
                <dd className="font-mono font-medium text-[#0D1829] tabular-nums">
                  {formatCurrency(grossCalc)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4A576B]">Employee Tax Withholding ({withholdingRatePct}%)</dt>
                <dd className="font-mono text-[#846427] tabular-nums">
                  -{formatCurrency(employeeTaxCalc)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4A576B]">Est. Employer Tax (FICA 7.65% + SUTA ~2%)</dt>
                <dd className="font-mono text-[#4A576B] tabular-nums">
                  {formatCurrency(employerTaxCalc)}
                </dd>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#D4D8E2]">
                <dt className="font-semibold text-[#0D1829]">Net Employee Pay</dt>
                <dd className="font-mono font-semibold text-[#1D5C4B] tabular-nums">
                  {formatCurrency(netPayCalc)}
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
            >
              Run Payroll & Record Tax Expense
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                Recorded Pay Stubs & Wage Ledger
              </h3>
              <button
                type="button"
                onClick={handleExportPayrollCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#F7F7F9] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Export Payroll CSV
              </button>
            </div>

            {payrollEntries.length === 0 ? (
              <p className="text-sm text-[#4A576B]">No payroll periods recorded yet.</p>
            ) : (
              <div className="divide-y divide-[#ECEEF2]">
                {payrollEntries.map((pay) => (
                  <div
                    key={pay.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-[#4A576B]">
                        {pay.periodLabel} · Pay Date {pay.payDate} · {pay.paymentMethod}
                      </p>
                      <p className="text-sm font-medium text-[#0D1829]">
                        {pay.employeeName} — {pay.hoursWorked} hrs @ {formatCurrency(pay.hourlyRate)}/hr
                      </p>
                      <p className="text-xs text-[#4A576B] tabular-nums">
                        Gross {formatCurrency(pay.grossPay)} · Withholding{' '}
                        {formatCurrency(pay.taxWithholding)} · Net Pay{' '}
                        <strong className="text-[#1D5C4B]">{formatCurrency(pay.netPay)}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono uppercase text-[#1D5C4B]">
                        {pay.status}
                      </span>
                      {pay.status === 'scheduled' && (
                        <button
                          type="button"
                          onClick={() => void onMarkPayrollPaid(pay.id)}
                          className="px-3 py-1.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'compliance' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-3">
            <p className="text-xs font-medium text-[#846427] inline-flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5" aria-hidden="true" />
              Sick Days, PTO & Employee Onboarding Steps
            </p>
            <h3 className="font-display text-2xl font-medium text-[#0D1829]">
              Every Step Before Paying Staff
            </h3>
            <ol className="space-y-2 text-xs text-[#4A576B] leading-relaxed list-decimal list-inside">
              <li>Collect signed Federal <strong>Form W-4</strong> and <strong>Missouri Form MO W-4</strong> withholding certificates.</li>
              <li>Complete Federal <strong>Form I-9</strong> employment eligibility verification within 3 business days of start date.</li>
              <li>Register as a Missouri Employer on <strong>UInteract (labor.mo.gov)</strong> & <strong>MyTax Missouri</strong> for Withholding & Unemployment accounts.</li>
              <li>Report every new hire within 20 days to the <strong>Missouri New Hire Reporting Center</strong>.</li>
              <li>Maintain Missouri Minimum Wage & Missouri Earned Paid Sick Time / time-off policies clearly in the Employee Portal.</li>
            </ol>
          </div>

          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-3">
            <p className="text-xs font-medium text-[#846427] inline-flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              Recurring Payroll & Tax Filing Calendar
            </p>
            <h3 className="font-display text-2xl font-medium text-[#0D1829]">
              Tax Remittance Schedule
            </h3>
            <ul className="space-y-2 text-xs text-[#4A576B] leading-relaxed">
              <li>
                <strong className="text-[#0D1829]">Each Pay Period:</strong> Run payroll in this tab, hold aside Employee Withholding + 7.65% Employer FICA matching in your tax reserve bank account.
              </li>
              <li>
                <strong className="text-[#0D1829]">Monthly / Quarterly:</strong> Remit Federal Payroll Taxes via EFTPS (IRS Form 941) and Missouri State Withholding via MyTax Missouri (Form MO-941).
              </li>
              <li>
                <strong className="text-[#0D1829]">Quarterly:</strong> File Missouri Unemployment Wage Report (UInteract) and Sales Tax return.
              </li>
              <li>
                <strong className="text-[#0D1829]">Every January (Jan 31):</strong> Issue Employee W-2 forms (or 1099-NEC for independent contractors) using your exported CSV totals.
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
