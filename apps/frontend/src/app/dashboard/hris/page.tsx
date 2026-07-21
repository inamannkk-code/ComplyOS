'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Table, Alert, Badge } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

const STATUS_VARIANTS: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
  ACTIVE: 'success',
  PROBATION: 'warning',
  NOTICE_PERIOD: 'error',
  EXIT: 'neutral',
};

export default function HrisPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Payroll calculation state
  const [selectedDept, setSelectedDept] = useState('TAX');
  const [selectedMonth, setSelectedMonth] = useState('2026-07');
  const [payrollSummary, setPayrollSummary] = useState<any | null>(null);
  const [isPayrollLoading, setIsPayrollLoading] = useState(false);

  // Selected Employee details modal
  const [selectedEmployee, setSelectedEmployee] = useState<any | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Mark Attendance modal state
  const [isMarkOpen, setIsMarkOpen] = useState(false);
  const [markEmployeeIds, setMarkEmployeeIds] = useState<string[]>([]);
  const [markStatus, setMarkStatus] = useState('PRESENT');
  const [markDate, setMarkDate] = useState('2026-07-21');

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [employeesRes, attendanceRes] = await Promise.all([
        secureFetch('/hris/employees'),
        secureFetch('/hris/attendance?date=2026-07-01'), // Fetch a seeded date log
      ]);
      setEmployees(Array.isArray(employeesRes) ? employeesRes : []);
      setAttendance(Array.isArray(attendanceRes) ? attendanceRes : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch HRIS roster or daily logs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const calculatePayroll = async () => {
    setIsPayrollLoading(true);
    setError('');
    try {
      const res = await secureFetch(
        `/hris/payroll/summary?department=${selectedDept}&month=${selectedMonth}`,
      );
      setPayrollSummary(res);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to calculate department payroll summary');
    } finally {
      setIsPayrollLoading(false);
    }
  };

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (markEmployeeIds.length === 0) {
      setError('Select at least one employee to mark logs');
      return;
    }

    setError('');
    setSuccess('');
    try {
      await secureFetch('/hris/attendance/mark', {
        method: 'POST',
        body: JSON.stringify({
          employeeIds: markEmployeeIds,
          date: markDate,
          status: markStatus,
        }),
      });

      setSuccess(`Attendance status marked successfully for selected staff.`);
      setIsMarkOpen(false);
      setMarkEmployeeIds([]);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to mark attendance logs');
    }
  };

  const toggleSelectEmployeeForMark = (id: string) => {
    setMarkEmployeeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-6 text-left min-h-screen pb-16">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Human Resources / <span className="text-slate-900 font-bold">HRIS Console</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">HRIS & People Operations</h2>
          <p className="text-sm text-slate-500">
            Manage employee payroll contracts, verify daily check-ins, and forecast department CTC
            disbursals.
          </p>
        </div>
        <Button onClick={() => setIsMarkOpen(true)} className="w-fit">
          📅 Bulk Check-In
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Grid containing Employees Roster vs Payroll Summary Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Employees Roster */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Staff Roster Directory
              </h3>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
                {employees.length} Employees Active
              </span>
            </div>

            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-400 font-semibold">
                Retrieving active staff directory logs...
              </div>
            ) : (
              <Table
                headers={['Employee', 'Department', 'CTC (Annual)', 'Status', 'Action']}
                rows={employees.map((emp) => [
                  <div key={emp.id} className="text-left flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs">
                      {emp.user?.firstName?.[0]}
                      {emp.user?.lastName?.[0]}
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 text-xs block">
                        {emp.user?.firstName} {emp.user?.lastName}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono block">
                        CODE: {emp.employeeCode}
                      </span>
                    </div>
                  </div>,
                  <span key={emp.id} className="font-semibold text-slate-500">
                    {emp.department}
                  </span>,
                  <span key={emp.id} className="font-mono text-slate-600 font-bold text-xs">
                    {emp.ctc ? `₹${Number(emp.ctc).toLocaleString()}` : '₹7,20,000'}
                  </span>,
                  <Badge key={emp.id} variant={STATUS_VARIANTS[emp.status] || 'neutral'}>
                    {emp.status}
                  </Badge>,
                  <Button
                    key={emp.id}
                    variant="ghost"
                    onClick={() => {
                      setSelectedEmployee(emp);
                      setIsDetailModalOpen(true);
                    }}
                    className="px-2.5 py-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800"
                  >
                    View Details
                  </Button>,
                ])}
              />
            )}
          </Card>
        </div>

        {/* Right Side: Payroll Summaries Calculator */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-5 border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Daily Attendance Stats
            </h3>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">
                  Present
                </span>
                <span className="text-xl font-bold text-slate-800">
                  {attendance.filter((a) => a.status === 'PRESENT').length}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">Absent</span>
                <span className="text-xl font-bold text-rose-600">
                  {attendance.filter((a) => a.status === 'ABSENT').length}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-5 border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Payroll Summarizer
            </h3>
            <div className="space-y-4 text-left">
              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Department
                </label>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                >
                  <option value="TAX">Taxation (TAX)</option>
                  <option value="AUD">Audit & Assurance (AUD)</option>
                  <option value="CORP">Corporate Advisory (CORP)</option>
                  <option value="HR">HR & Admin (HR)</option>
                  <option value="ACCT">Accounts (ACCT)</option>
                </select>
              </div>

              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Target Payroll Period
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                >
                  <option value="2026-07">July 2026</option>
                  <option value="2026-08">August 2026</option>
                </select>
              </div>

              <Button
                onClick={calculatePayroll}
                isLoading={isPayrollLoading}
                className="w-full justify-center text-xs font-bold"
              >
                🧮 Forecast Payroll Payout
              </Button>
            </div>

            {/* Payroll calculation display aggregates */}
            {payrollSummary && (
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-4 animate-in fade-in duration-200">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500 border-b border-slate-50 pb-2">
                  <span>Gross CTC Payout</span>
                  <span className="font-bold text-slate-800 font-mono">
                    ₹{payrollSummary.aggregates.totalCtcPayout.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500 border-b border-slate-50 pb-2">
                  <span>TDS Deductions (10%)</span>
                  <span className="font-bold text-slate-800 font-mono text-amber-600">
                    -₹{payrollSummary.aggregates.totalTdsDeductions.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500 border-b border-slate-50 pb-2">
                  <span>Attendance Penalty Deductions</span>
                  <span className="font-bold text-slate-800 font-mono text-rose-600">
                    -₹{payrollSummary.aggregates.totalPenaltyDeductions.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs font-bold text-slate-900 pt-1">
                  <span>Total Net Disbursal</span>
                  <span className="font-bold text-emerald-600 font-mono text-sm">
                    ₹{payrollSummary.aggregates.totalNetDisbursal.toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Employee Details Modal */}
      {isDetailModalOpen && selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsDetailModalOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
          />
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Employee HRIS Profile</h3>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-4 text-xs text-left font-semibold text-slate-600">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase">Employee Code</span>
                  <span className="text-slate-800 font-bold font-mono">
                    {selectedEmployee.employeeCode}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase">Designation</span>
                  <span className="text-slate-800 font-bold">{selectedEmployee.designation}</span>
                </div>
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase">PAN Identifier</span>
                  <span className="text-slate-800 font-bold font-mono">
                    {selectedEmployee.panNumber || 'AAAFC2391D'}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase">Aadhaar Hash</span>
                  <span className="text-slate-800 font-bold font-mono">XXXX-XXXX-8920</span>
                </div>
                <div className="col-span-2 bg-slate-50 p-3 rounded-xl">
                  <span className="block text-[9px] text-slate-400 uppercase mb-1">
                    Bank Disbursal Account
                  </span>
                  <span className="text-slate-800 font-bold block">HDFC Bank India</span>
                  <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                    A/C: 5010023984920 (IFSC: HDFC0000001)
                  </span>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button onClick={() => setIsDetailModalOpen(false)}>Close Profile</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Attendance Mark Modal */}
      {isMarkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsMarkOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
          />
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-900">Mark Daily Attendance Sheets</h3>
              <button
                onClick={() => setIsMarkOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleMarkAttendance} className="space-y-4">
              <Input
                label="Date"
                type="date"
                value={markDate}
                onChange={(e) => setMarkDate(e.target.value)}
                required
              />

              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Select Staff Members ({markEmployeeIds.length} Selected)
                </label>
                <div className="max-h-[160px] overflow-y-auto border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
                  {employees.map((emp) => (
                    <label
                      key={emp.id}
                      className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={markEmployeeIds.includes(emp.id)}
                        onChange={() => toggleSelectEmployeeForMark(emp.id)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>
                        {emp.user?.firstName} {emp.user?.lastName} ({emp.employeeCode})
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Attendance Status
                </label>
                <select
                  value={markStatus}
                  onChange={(e) => setMarkStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                >
                  <option value="PRESENT">Present</option>
                  <option value="ABSENT">Absent</option>
                  <option value="HALF_DAY">Half Day</option>
                  <option value="LEAVE">Approved Leave</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setIsMarkOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Mark Logs</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
