import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { UpdateEmployeeDto } from './dto/employee.dto';
import { MarkAttendanceDto } from './dto/attendance.dto';

@Injectable()
export class HrisService {
  constructor(private readonly prisma: PrismaService) {}

  async findEmployees(tenantId: string, search?: string) {
    const whereClause: any = {
      tenantId,
      deletedAt: null,
    };

    if (search) {
      whereClause.OR = [
        { employeeCode: { contains: search, mode: 'insensitive' } },
        { designation: { contains: search, mode: 'insensitive' } },
        { department: { contains: search, mode: 'insensitive' } },
        {
          user: {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    return this.prisma.employee.findMany({
      where: whereClause,
      include: {
        user: true,
        branch: true,
      },
      orderBy: { employeeCode: 'asc' },
    });
  }

  async findEmployee(tenantId: string, id: string) {
    const employee = await this.prisma.employee.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        user: true,
        branch: true,
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }

  async updateEmployee(tenantId: string, id: string, dto: UpdateEmployeeDto) {
    await this.findEmployee(tenantId, id);

    return this.prisma.employee.update({
      where: { id },
      data: {
        designation: dto.designation,
        department: dto.department,
        hourlyBillingRate: dto.hourlyBillingRate,
        panNumber: dto.panNumber,
        aadhaarHash: dto.aadhaarHash,
        bankAccountDetails: dto.bankAccountDetails || undefined,
        ctc: dto.ctc,
        status: dto.status,
      },
    });
  }

  async markAttendance(tenantId: string, dto: MarkAttendanceDto) {
    const targetDate = new Date(dto.date);
    const updatedLogs = [];

    // Process all marking entries inside a secure transaction
    await this.prisma.$transaction(async (tx: any) => {
      for (const empId of dto.employeeIds) {
        // Confirm employee belongs to tenant
        const emp = await tx.employee.findFirst({
          where: { id: empId, tenantId, deletedAt: null },
        });

        if (emp) {
          const checkIn = dto.status === 'PRESENT' ? new Date(`${dto.date}T09:00:00.000Z`) : null;
          const checkOut = dto.status === 'PRESENT' ? new Date(`${dto.date}T18:00:00.000Z`) : null;

          const log = await tx.attendance.upsert({
            where: {
              tenantId_employeeId_date: {
                tenantId,
                employeeId: empId,
                date: targetDate,
              },
            },
            update: {
              status: dto.status,
              checkInTime: checkIn,
              checkOutTime: checkOut,
            },
            create: {
              tenantId,
              employeeId: empId,
              date: targetDate,
              status: dto.status,
              checkInTime: checkIn,
              checkOutTime: checkOut,
            },
          });
          updatedLogs.push(log);
        }
      }
    });

    return {
      message: `Successfully marked attendance status logs.`,
      count: updatedLogs.length,
    };
  }

  async getAttendanceList(tenantId: string, dateStr: string) {
    const targetDate = new Date(dateStr);
    return this.prisma.attendance.findMany({
      where: {
        tenantId,
        date: targetDate,
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async getPayrollSummary(tenantId: string, department: string, monthStr: string) {
    // Parse year/month (format: YYYY-MM)
    if (!monthStr || !monthStr.includes('-')) {
      throw new BadRequestException('Month must be in format YYYY-MM');
    }

    const [yearPart, monthPart] = monthStr.split('-');
    const year = parseInt(yearPart, 10);
    const month = parseInt(monthPart, 10) - 1; // 0-indexed

    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0);

    const employees = await this.prisma.employee.findMany({
      where: {
        tenantId,
        department,
        deletedAt: null,
      },
      include: {
        user: true,
      },
    });

    let totalCtcEstimate = 0;
    let totalTdsDeduction = 0;
    let totalPenaltyDeduction = 0;
    let totalNetDisbursal = 0;

    const listItems = [];

    for (const emp of employees) {
      // Annual CTC divided by 12, fallback to base 60,000 INR
      const annualCtc = emp.ctc ? Number(emp.ctc) : 720000;
      const baseMonthlyRate = annualCtc / 12;

      // Count attendance anomalies
      const attendances = await this.prisma.attendance.findMany({
        where: {
          tenantId,
          employeeId: emp.id,
          date: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      });

      const absentCount = attendances.filter((a: any) => a.status === 'ABSENT').length;
      const halfDayCount = attendances.filter((a: any) => a.status === 'HALF_DAY').length;

      // Penalty logic: 1 day absent = 1/30 deduction, 1 half day = 0.5/30 deduction
      const dailyRate = baseMonthlyRate / 30;
      const penalty = absentCount * dailyRate + halfDayCount * dailyRate * 0.5;

      // TDS estimation: flat 10% deduction
      const tds = baseMonthlyRate * 0.1;
      const netPay = baseMonthlyRate - tds - penalty;

      totalCtcEstimate += baseMonthlyRate;
      totalTdsDeduction += tds;
      totalPenaltyDeduction += penalty;
      totalNetDisbursal += netPay;

      listItems.push({
        employeeId: emp.id,
        employeeCode: emp.employeeCode,
        fullName: `${emp.user.firstName} ${emp.user.lastName}`,
        baseMonthlySalary: Math.round(baseMonthlyRate),
        absentCount,
        halfDayCount,
        tdsDeduction: Math.round(tds),
        attendancePenalty: Math.round(penalty),
        netPayout: Math.round(netPay),
      });
    }

    return {
      department,
      filingPeriod: monthStr,
      aggregates: {
        totalCtcPayout: Math.round(totalCtcEstimate),
        totalTdsDeductions: Math.round(totalTdsDeduction),
        totalPenaltyDeductions: Math.round(totalPenaltyDeduction),
        totalNetDisbursal: Math.round(totalNetDisbursal),
        employeeCount: employees.length,
      },
      lineItems: listItems,
    };
  }
}
