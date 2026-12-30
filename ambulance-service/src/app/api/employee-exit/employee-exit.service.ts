import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  EmployeeExit,
  EmployeeExitDocument,
  ExitStatus,
  ExitType,
} from 'src/app/schema/employee-exit.schema';
import {
  ApprovalStatus,
  ExitApproval,
  ExitApprovalDocument,
} from 'src/app/schema/exit-approval.schema';
import {
  ClearanceDepartment,
  ExitClearance,
  ExitClearanceDocument,
} from 'src/app/schema/exit-clearance.schema';
import { ExitFNF, ExitFNFDocument } from 'src/app/schema/exit-fnf.schema';
import { ExitInterview, ExitInterviewDocument } from 'src/app/schema/exit-interview.schema';
import { ExitDocuments, ExitDocumentsDocument } from 'src/app/schema/exit-documents.schema';
import {
  ExitActivityLog,
  ExitActivityLogDocument,
} from 'src/app/schema/exit-activity-log.schema';
import { Department, DepartmentDocument } from 'src/app/schema/department.schema';
import {
  EmployeeEmploymentDetails,
  EmployeeEmploymentDetailsDocument,
} from 'src/app/schema/employee-employment-details.schema';
import { EmployeeRole, EmployeeRoleDocument } from 'src/app/schema/employee-role.schema';
import { CreateEmployeeExitDto } from './dto/create-employee-exit.dto';
import { TransitionEmployeeExitDto } from './dto/transition-employee-exit.dto';
import type { ClientSession } from 'mongoose';

const generateId = () => new Types.ObjectId().toString();

type TransitionMap = Record<ExitType, Partial<Record<ExitStatus, ExitStatus[]>>>;

const ALLOWED_TRANSITIONS: TransitionMap = {
  [ExitType.RESIGNATION]: {
    [ExitStatus.INITIATED]: [ExitStatus.APPROVAL_PENDING, ExitStatus.CANCELLED],
    [ExitStatus.APPROVAL_PENDING]: [ExitStatus.APPROVED, ExitStatus.CANCELLED, ExitStatus.REJECTED],
    [ExitStatus.APPROVED]: [ExitStatus.NOTICE_RUNNING],
    [ExitStatus.NOTICE_RUNNING]: [ExitStatus.CLEARANCE_IN_PROGRESS],
    [ExitStatus.CLEARANCE_IN_PROGRESS]: [ExitStatus.FNF_IN_PROGRESS],
    [ExitStatus.FNF_IN_PROGRESS]: [ExitStatus.COMPLETED],
  },
  [ExitType.TERMINATION]: {
    [ExitStatus.INITIATED]: [ExitStatus.APPROVED, ExitStatus.CANCELLED],
    [ExitStatus.APPROVED]: [ExitStatus.NOTICE_RUNNING],
    [ExitStatus.NOTICE_RUNNING]: [ExitStatus.CLEARANCE_IN_PROGRESS],
    [ExitStatus.CLEARANCE_IN_PROGRESS]: [ExitStatus.FNF_IN_PROGRESS],
    [ExitStatus.FNF_IN_PROGRESS]: [ExitStatus.COMPLETED],
  },
  [ExitType.ABSCONDING]: {
    [ExitStatus.INITIATED]: [ExitStatus.CLEARANCE_IN_PROGRESS],
    [ExitStatus.CLEARANCE_IN_PROGRESS]: [ExitStatus.FNF_IN_PROGRESS],
    [ExitStatus.FNF_IN_PROGRESS]: [ExitStatus.COMPLETED],
  },
};

@Injectable()
export class EmployeeExitService {
  constructor(
    @InjectModel(EmployeeExit.name)
    private readonly employeeExitModel: Model<EmployeeExitDocument>,
    @InjectModel(ExitApproval.name)
    private readonly exitApprovalModel: Model<ExitApprovalDocument>,
    @InjectModel(ExitClearance.name)
    private readonly exitClearanceModel: Model<ExitClearanceDocument>,
    @InjectModel(ExitFNF.name)
    private readonly exitFnfModel: Model<ExitFNFDocument>,
    @InjectModel(ExitInterview.name)
    private readonly exitInterviewModel: Model<ExitInterviewDocument>,
    @InjectModel(ExitDocuments.name)
    private readonly exitDocumentsModel: Model<ExitDocumentsDocument>,
    @InjectModel(Department.name)
    private readonly departmentModel: Model<DepartmentDocument>,
    @InjectModel(EmployeeRole.name)
    private readonly employeeRoleModel: Model<EmployeeRoleDocument>,
    @InjectModel(EmployeeEmploymentDetails.name)
    private readonly employeeEmploymentDetailsModel: Model<EmployeeEmploymentDetailsDocument>,
    @InjectModel(ExitActivityLog.name)
    private readonly exitActivityLogModel: Model<ExitActivityLogDocument>,
  ) {}

  async create(
    organizationId: string,
    initiatedBy: string | undefined,
    dto: CreateEmployeeExitDto,
  ): Promise<any> {
    this.validateInitiation(dto);

    const activeExit = await this.employeeExitModel.findOne({
      employeeId: dto.employeeId,
      organizationId,
      status: { $nin: [ExitStatus.COMPLETED, ExitStatus.CANCELLED, ExitStatus.REJECTED] },
      isDeleted: false,
    });
    if (activeExit) {
      throw new BadRequestException('An active exit already exists for this employee');
    }

    const now = new Date();
    const exitId = generateId();
    // Guide: for resignation, backend uses resigning employee's ID as initiatedBy
    const effectiveInitiatedBy =
      dto.exitType === ExitType.RESIGNATION ? dto.employeeId : initiatedBy;
    const session = await this.employeeExitModel.db.startSession();
    session.startTransaction();
    try {
      await this.employeeExitModel.create(
        [
          {
            exitId,
            employeeId: dto.employeeId,
            organizationId,
            exitType: dto.exitType,
            status: ExitStatus.INITIATED,
            reason: dto.reason,
            initiatedBy: effectiveInitiatedBy,
            resignationDate: dto.resignationDate ? new Date(dto.resignationDate) : undefined,
            noticeStartDate: dto.noticeStartDate ? new Date(dto.noticeStartDate) : undefined,
            lastWorkingDate: dto.lastWorkingDate ? new Date(dto.lastWorkingDate) : undefined,
            noticeRequired: dto.noticeRequired ?? dto.exitType === ExitType.RESIGNATION,
            noticeBuyout: dto.noticeBuyout ?? false,
            buyoutAmount: dto.buyoutAmount ?? 0,
            immediateExit: dto.immediateExit ?? dto.exitType === ExitType.ABSCONDING,
            isDeleted: false,
            createdOn: now,
            modifiedOn: now,
          },
        ],
        { session },
      );

      await this.seedApprovals(exitId, dto.exitType, organizationId, session);
      await this.seedClearances(exitId, dto.exitType, organizationId, session);
      await this.seedFnf(exitId, session);

      await session.commitTransaction();
    } catch (e) {
      await session.abortTransaction();
      throw e;
    } finally {
      session.endSession();
    }

    return this.findOne(organizationId, exitId);
  }

  async transition(
    organizationId: string,
    exitId: string,
    changedBy: string | undefined,
    dto: TransitionEmployeeExitDto,
  ): Promise<any> {
    const exit = await this.employeeExitModel.findOne({
      exitId,
      organizationId,
      isDeleted: false,
    });

    if (!exit) {
      throw new NotFoundException(`Exit case not found: ${exitId}`);
    }

    const oldStatus = exit.status;
    const session = await this.employeeExitModel.db.startSession();
    session.startTransaction();
    try {
      await this.applyUpdates(exit, dto, changedBy, session);
      await this.validateExitFlow(exit, dto.nextStatus, session);

      exit.status = dto.nextStatus;
      exit.modifiedOn = new Date();
      await exit.save({ session });

      await this.logExitActivity(
        exitId,
        organizationId,
        oldStatus,
        dto.nextStatus,
        changedBy,
        dto.remarks,
        session,
      );

      switch (dto.nextStatus) {
        case ExitStatus.INITIATED:
          await this.onInitiated(exitId, organizationId, session);
          break;
        case ExitStatus.APPROVAL_PENDING:
          await this.onApprovalPending(exitId, organizationId, session);
          break;
        case ExitStatus.APPROVED:
          await this.onApproved(exitId, organizationId, exit, session);
          break;
        case ExitStatus.REJECTED:
          await this.onRejected(exitId, organizationId, changedBy, session);
          break;
        case ExitStatus.NOTICE_RUNNING:
          await this.onNoticeRunning(exitId, organizationId, exit, session);
          break;
        case ExitStatus.CLEARANCE_IN_PROGRESS:
          await this.onClearanceInProgress(exitId, exit, changedBy, session);
          break;
        case ExitStatus.FNF_IN_PROGRESS:
          await this.onFnfInProgress(exitId, organizationId, session);
          break;
        case ExitStatus.COMPLETED:
          await this.onCompleted(exitId, exit.exitType, changedBy, session);
          break;
        case ExitStatus.CANCELLED:
          await this.onCancelled(exitId, changedBy, session);
          break;
        default:
          break;
      }

      await session.commitTransaction();
    } catch (e) {
      await session.abortTransaction();
      throw e;
    } finally {
      session.endSession();
    }

    return this.findOne(organizationId, exitId);
  }

  async findAll(
    organizationId: string,
    filters?: { employeeId?: string; status?: ExitStatus; exitType?: ExitType },
  ): Promise<any[]> {
    const query: any = { organizationId, isDeleted: false };
    if (filters?.employeeId) query.employeeId = filters.employeeId;
    if (filters?.status) query.status = filters.status;
    if (filters?.exitType) query.exitType = filters.exitType;

    const exits = await this.employeeExitModel.find(query).sort({ createdOn: -1 }).lean();
    if (exits.length === 0) return [];

    const exitIds = exits.map((e: any) => e.exitId);
    const [approvalsList, clearancesList] = await Promise.all([
      this.exitApprovalModel.find({ exitId: { $in: exitIds } }).lean(),
      this.exitClearanceModel.find({ exitId: { $in: exitIds } }).lean(),
    ]);

    const allApprovals = approvalsList as { exitId: string; roleId: string }[];
    const allClearances = clearancesList as { exitId: string; departmentId: string }[];
    const [approvalsWithRole, clearancesWithDept] = await Promise.all([
      this.attachRoleInfo(allApprovals),
      this.attachDepartmentInfo(allClearances),
    ]);

    const approvalsWithRoleByExit = this.groupByExitId(approvalsWithRole);
    const clearancesWithDeptByExit = this.groupByExitId(clearancesWithDept);

    return exits.map((exit: any) => ({
      ...exit,
      approvals: approvalsWithRoleByExit[exit.exitId] ?? [],
      clearances: clearancesWithDeptByExit[exit.exitId] ?? [],
    }));
  }

  async findOne(organizationId: string, exitId: string): Promise<any> {
    const exit = await this.employeeExitModel
      .findOne({ organizationId, exitId, isDeleted: false })
      .lean();

    if (!exit) {
      throw new NotFoundException(`Exit case not found: ${exitId}`);
    }

    const [approvalsRaw, clearancesRaw, fnf, interview, documents] = await Promise.all([
      this.exitApprovalModel.find({ exitId }).lean(),
      this.exitClearanceModel.find({ exitId }).lean(),
      this.exitFnfModel.findOne({ exitId }).lean(),
      this.exitInterviewModel.findOne({ exitId }).lean(),
      this.exitDocumentsModel.findOne({ exitId }).lean(),
    ]);

    const approvals = await this.attachRoleInfo(approvalsRaw as { roleId: string }[]);
    const clearances = await this.attachDepartmentInfo(clearancesRaw as { departmentId: string }[]);

    return {
      ...exit,
      approvals,
      clearances,
      fnf,
      interview,
      documents,
    };
  }

  private groupByExitId<T extends { exitId: string }>(items: T[]): Record<string, T[]> {
    return items.reduce((acc, item) => {
      (acc[item.exitId] = acc[item.exitId] ?? []).push(item);
      return acc;
    }, {} as Record<string, T[]>);
  }

  private async attachRoleInfo<T extends { roleId: string }>(items: T[]): Promise<(T & { roleIdInfo?: any })[]> {
    if (items.length === 0) return [];
    const roleIds = [...new Set(items.map((x) => x.roleId).filter(Boolean))];
    const roles = await this.employeeRoleModel.find({ roleId: { $in: roleIds } }).lean();
    const roleMap = new Map(roles.map((r: any) => [r.roleId, r]));
    return items.map((item) => ({
      ...item,
      roleIdInfo: item.roleId ? roleMap.get(item.roleId) : undefined,
    }));
  }

  private async attachDepartmentInfo<T extends { departmentId: string }>(
    items: T[],
  ): Promise<(T & { departmentIdInfo?: any })[]> {
    if (items.length === 0) return [];
    const departmentIds = [...new Set(items.map((x) => x.departmentId).filter(Boolean))];
    const depts = await this.departmentModel.find({ departmentId: { $in: departmentIds } }).lean();
    const deptMap = new Map(depts.map((d: any) => [d.departmentId, d]));
    return items.map((item) => ({
      ...item,
      departmentIdInfo: item.departmentId ? deptMap.get(item.departmentId) : undefined,
    }));
  }

  private validateInitiation(dto: CreateEmployeeExitDto): void {
    if (!dto.reason?.trim()) {
      throw new BadRequestException('Reason is mandatory');
    }

    if (dto.exitType === ExitType.RESIGNATION && !dto.resignationDate) {
      throw new BadRequestException('Resignation date is mandatory for resignation');
    }

    if (dto.exitType === ExitType.TERMINATION && !dto.lastWorkingDate && !dto.immediateExit) {
      throw new BadRequestException(
        'lastWorkingDate is mandatory for termination unless immediateExit is true',
      );
    }
  }

  private async validateExitFlow(
    exit: EmployeeExitDocument,
    nextStatus: ExitStatus,
    session?: ClientSession,
  ): Promise<void> {
    const allowed = ALLOWED_TRANSITIONS[exit.exitType][exit.status] || [];
    if (!allowed.includes(nextStatus)) {
      throw new BadRequestException(
        `Invalid transition for ${exit.exitType}: ${exit.status} -> ${nextStatus}`,
      );
    }

    if (nextStatus === ExitStatus.APPROVED) {
      const approvalQuery = this.exitApprovalModel.find({ exitId: exit.exitId });
      const approvals = await (session ? approvalQuery.session(session) : approvalQuery).lean();
      const getByRoleName = (name: string) =>
        (approvals as any[]).find((a) => (a.roleName || '').toLowerCase() === name);
      let manager = getByRoleName('manager');
      let hr = getByRoleName('hr');
      if ((!manager || !hr) && (approvals as any[]).some((a) => a.roleId)) {
        const roleIds = [...new Set((approvals as any[]).map((a) => a.roleId).filter(Boolean))];
        const roles = await this.employeeRoleModel.find({ roleId: { $in: roleIds } }).lean();
        const roleMap = new Map((roles as any[]).map((r) => [r.roleId, r.name?.toLowerCase()]));
        manager = manager || (approvals as any[]).find((a) => roleMap.get(a.roleId) === 'manager');
        hr = hr || (approvals as any[]).find((a) => roleMap.get(a.roleId) === 'hr');
      }

      if (exit.exitType === ExitType.RESIGNATION) {
        if (!manager || (manager as any).status !== ApprovalStatus.APPROVED) {
          throw new BadRequestException('Manager approval is mandatory for resignation');
        }
        if (!hr || (hr as any).status !== ApprovalStatus.APPROVED) {
          throw new BadRequestException('HR approval is mandatory for resignation');
        }
      }

      if (exit.exitType === ExitType.TERMINATION) {
        if (!hr || (hr as any).status !== ApprovalStatus.APPROVED) {
          throw new BadRequestException('HR approval is mandatory for termination');
        }
      }
    }

    if (nextStatus === ExitStatus.NOTICE_RUNNING) {
      // Guide: immediate termination / no notice – skip date checks; still move to notice_running.
      if (exit.exitType === ExitType.TERMINATION && exit.immediateExit && !exit.noticeRequired) {
        return;
      }
      // Guide: when notice is required, noticeStartDate and lastWorkingDate must be set.
      if (exit.noticeRequired) {
        if (!exit.noticeStartDate || !exit.lastWorkingDate) {
          throw new BadRequestException(
            'noticeStartDate and lastWorkingDate are mandatory for notice running',
          );
        }
      }
      // When notice not required: allow transition (no date check per guide).
    }

    if (nextStatus === ExitStatus.FNF_IN_PROGRESS) {
      const clearanceQuery = this.exitClearanceModel.find({ exitId: exit.exitId });
      const clearances = await (session ? clearanceQuery.session(session) : clearanceQuery).lean();
      const requiredIds = await this.getMandatoryClearanceDepartmentIds(
        exit.organizationId,
        exit.exitType,
      );
      const pending = requiredIds.filter((deptId) => {
        const row = (clearances as any[]).find((x) => x.departmentId === deptId);
        return !row || !row.cleared;
      });
      if (pending.length) {
        throw new BadRequestException(
          `Mandatory clearances pending for departmentIds: ${pending.join(', ')}`,
        );
      }
    }

    if (nextStatus === ExitStatus.COMPLETED) {
      const fnfQuery = this.exitFnfModel.findOne({ exitId: exit.exitId });
      const fnf = await (session ? fnfQuery.session(session) : fnfQuery).lean();
      if (!fnf?.processedOn) {
        throw new BadRequestException('FNF must be processed before completion');
      }
    }
  }

  private async applyUpdates(
    exit: EmployeeExitDocument,
    dto: TransitionEmployeeExitDto,
    changedBy: string | undefined,
    session?: ClientSession,
  ): Promise<void> {
    const opts = session ? { session, upsert: true } : { upsert: true };

    if (dto.notice) {
      if (dto.notice.noticeStartDate) {
        exit.noticeStartDate = new Date(dto.notice.noticeStartDate);
      }
      if (dto.notice.lastWorkingDate) {
        exit.lastWorkingDate = new Date(dto.notice.lastWorkingDate);
      }
      if (dto.notice.noticeRequired !== undefined) {
        exit.noticeRequired = dto.notice.noticeRequired;
      }
      if (dto.notice.noticeBuyout !== undefined) {
        exit.noticeBuyout = dto.notice.noticeBuyout;
      }
      if (dto.notice.buyoutAmount !== undefined) {
        exit.buyoutAmount = dto.notice.buyoutAmount;
      }
      if (dto.notice.immediateExit !== undefined) {
        exit.immediateExit = dto.notice.immediateExit;
      }
    }

    if (dto.approvalUpdates?.length) {
      for (const approval of dto.approvalUpdates) {
        const roleId = await this.resolveApproverRoleIdAndVerify(
          exit,
          approval.employeeId,
        );
        await this.exitApprovalModel.updateOne(
          { exitId: exit.exitId, roleId },
          {
            $set: {
              status: approval.status,
              approvedBy: approval.employeeId,
              comments: approval.comments,
              approvedOn: new Date(),
            },
          },
          opts,
        );
      }
    }

    if (dto.clearanceUpdates?.length) {
      for (const clearance of dto.clearanceUpdates) {
        await this.exitClearanceModel.updateOne(
          { exitId: exit.exitId, departmentId: clearance.departmentId },
          {
            $set: {
              cleared: clearance.cleared,
              remarks: clearance.remarks,
              clearedBy: changedBy,
              clearedOn: new Date(),
            },
          },
          opts,
        );
      }
    }

    if (dto.fnf) {
      await this.exitFnfModel.updateOne(
        { exitId: exit.exitId },
        {
          $set: {
            ...dto.fnf,
            processedBy: changedBy,
            processedOn: new Date(),
          },
        },
        opts,
      );
    }
  }

  /**
   * Resolves approver employeeId to their roleId and verifies they are allowed to approve
   * (Termination: only HR; Resignation: Manager or HR). Returns roleId for the approval row.
   */
  private async resolveApproverRoleIdAndVerify(
    exit: EmployeeExitDocument,
    employeeId: string,
  ): Promise<string> {
    const employment = await this.employeeEmploymentDetailsModel
      .findOne({
        employeeId,
        organizationId: exit.organizationId,
        isDeleted: false,
      })
      .lean();
    if (!employment?.employeeRoleId) {
      throw new BadRequestException(
        `Employee ${employeeId} not found or has no role in this organization`,
      );
    }

    const role = await this.employeeRoleModel
      .findOne({ roleId: employment.employeeRoleId, isDeleted: false })
      .lean();

    if (!role) {
      throw new BadRequestException(`Role not found for approver employee`);
    }

    const roleName = ((role as any).name || '').toLowerCase();

    if (exit.exitType === ExitType.TERMINATION) {
      if (roleName !== 'hr') {
        throw new BadRequestException(
          'Only an employee with HR role can approve termination',
        );
      }
    } else if (exit.exitType === ExitType.RESIGNATION) {
      if (roleName !== 'hr' && roleName !== 'manager') {
        throw new BadRequestException(
          'Only an employee with HR or Manager role can approve resignation',
        );
      }
    } else {
      throw new BadRequestException('Approval not applicable for this exit type');
    }

    // Allow upsert when no approval row was seeded (e.g. HR role was added after exit creation)
    return (employment as any).employeeRoleId;
  }

  private getMandatoryClearanceNames(exitType: ExitType): string[] {
    if (exitType === ExitType.RESIGNATION) {
      return [
        ClearanceDepartment.IT,
        ClearanceDepartment.ADMIN,
        ClearanceDepartment.FINANCE,
        ClearanceDepartment.MANAGER,
      ];
    }
    return [ClearanceDepartment.IT, ClearanceDepartment.ADMIN, ClearanceDepartment.FINANCE];
  }

  private async getMandatoryClearanceDepartmentIds(
    organizationId: string,
    exitType: ExitType,
  ): Promise<string[]> {
    const names = this.getMandatoryClearanceNames(exitType);
    const depts = await this.departmentModel
      .find({
        organizationId,
        isDeleted: false,
        name: { $in: names.map((n) => new RegExp(`^${n}$`, 'i')) },
      })
      .lean();
    return (depts as any[]).map((d) => d.departmentId);
  }

  private async seedApprovals(
    exitId: string,
    exitType: ExitType,
    organizationId: string,
    session?: ClientSession,
  ): Promise<void> {
    if (exitType === ExitType.ABSCONDING) {
      return;
    }

    const roleNames = exitType === ExitType.RESIGNATION ? ['manager', 'hr'] : ['hr'];
    const roles = await this.employeeRoleModel
      .find({
        organizationId,
        isDeleted: false,
        name: { $in: roleNames.map((n) => new RegExp(`^${n}$`, 'i')) },
      })
      .lean();

    const toInsert = (roles as any[]).map((r) => ({
      exitId,
      roleId: r.roleId,
      roleName: (r.name || '').toLowerCase(),
      status: ApprovalStatus.PENDING,
    }));
    const opts = session ? { session } : {};
    if (toInsert.length) await this.exitApprovalModel.insertMany(toInsert, opts);
  }

  private async seedClearances(
    exitId: string,
    exitType: ExitType,
    organizationId: string,
    session?: ClientSession,
  ): Promise<void> {
    const departmentIds = await this.getMandatoryClearanceDepartmentIds(organizationId, exitType);
    const rows = departmentIds.map((departmentId) => ({
      exitId,
      departmentId,
      cleared: false,
    }));
    const opts = session ? { session } : {};
    if (rows.length) await this.exitClearanceModel.insertMany(rows, opts);
  }

  /** Ensures a clearance row exists for each mandatory department; inserts only missing ones. */
  private async ensureClearancesExist(
    exitId: string,
    organizationId: string,
    exitType: ExitType,
    session?: ClientSession,
  ): Promise<void> {
    const requiredIds = await this.getMandatoryClearanceDepartmentIds(organizationId, exitType);
    const findQuery = this.exitClearanceModel.find({ exitId });
    const rows = await (session ? findQuery.session(session) : findQuery).lean();
    const existing = (rows as { departmentId: string }[]).map((r) => r.departmentId);
    const missingIds = requiredIds.filter((id) => !existing.includes(id));
    if (missingIds.length === 0) return;
    const toInsert = missingIds.map((departmentId) => ({ exitId, departmentId, cleared: false }));
    const opts = session ? { session } : {};
    await this.exitClearanceModel.insertMany(toInsert, opts);
  }

  private async seedFnf(exitId: string, session?: ClientSession): Promise<void> {
    const opts = session ? { session } : {};
    await this.exitFnfModel.create(
      [
        {
          exitId,
          salaryTillLWD: 0,
          leaveEncashment: 0,
          bonus: 0,
          deductions: 0,
          noticeRecovery: 0,
          assetRecovery: 0,
          netPayable: 0,
        },
      ],
      opts,
    );
  }

  private async generateCompletionDocuments(
    exitId: string,
    exitType: ExitType,
    _changedBy: string | undefined,
    session?: ClientSession,
  ): Promise<void> {
    if (exitType === ExitType.ABSCONDING) {
      return;
    }
    const opts = session ? { session, upsert: true } : { upsert: true };
    await this.exitDocumentsModel.updateOne(
      { exitId },
      {
        $set: {
          relievingLetterUrl: `generated://relieving/${exitId}`,
          experienceLetterUrl: `generated://experience/${exitId}`,
          generatedOn: new Date(),
        },
      },
      opts,
    );
  }

  private async seedInterviewOnClearance(
    exitId: string,
    changedBy: string | undefined,
    session?: ClientSession,
  ): Promise<void> {
    if (!changedBy) return;
    const opts = session ? { session, upsert: true } : { upsert: true };
    await this.exitInterviewModel.updateOne(
      { exitId, feedback: { $exists: false } },
      { $setOnInsert: { exitId, conductedBy: changedBy, conductedOn: new Date() } },
      opts,
    );
  }

  private async handleCancelledExit(
    exitId: string,
    cancelledBy: string | undefined,
    session?: ClientSession,
  ): Promise<void> {
    const now = new Date();
    const opts = session ? { session } : {};
    await this.exitInterviewModel.updateOne(
      { exitId },
      { $set: { cancelledAt: now, cancelledBy: cancelledBy ?? null } },
      opts,
    );
  }

  /** Hook when transitioned to INITIATED (not used in normal flow). */
  private async onInitiated(
    _exitId: string,
    _organizationId: string,
    _session?: ClientSession,
  ): Promise<void> {
    // No transition to INITIATED in normal flow.
  }

  /** Hook when exit is sent for approval (e.g. resignation → approval_pending). Guide: sirf status change, koi approval update nahi. */
  private async onApprovalPending(
    _exitId: string,
    _organizationId: string,
    _session?: ClientSession,
  ): Promise<void> {
    // No approval updates; approvals already seeded at create as PENDING.
  }

  /** Hook after exit is approved (Manager + HR for resignation, HR for termination). */
  private async onApproved(
    exitId: string,
    organizationId: string,
    exit: EmployeeExitDocument,
    session?: ClientSession,
  ): Promise<void> {
    const fnfQuery = this.exitFnfModel.findOne({ exitId });
    const fnf = await (session ? fnfQuery.session(session) : fnfQuery).lean();
    if (!fnf) {
      await this.seedFnf(exitId, session);
    }
    await this.ensureClearancesExist(exitId, organizationId, exit.exitType, session);
  }

  /** Hook when resignation is rejected by HR. Guide: nextStatus "rejected" with approvalUpdates me HR rejected. Mark all approval rows REJECTED for consistency. */
  private async onRejected(
    exitId: string,
    _organizationId: string,
    _changedBy: string | undefined,
    session?: ClientSession,
  ): Promise<void> {
    const opts = session ? { session } : {};
    await this.exitApprovalModel.updateMany(
      { exitId },
      { $set: { status: ApprovalStatus.REJECTED, approvedOn: new Date() } },
      opts,
    );
  }

  /** Hook when notice period has started. Guide: if notice required then dates set; if not, still move to notice_running. */
  private async onNoticeRunning(
    _exitId: string,
    _organizationId: string,
    exit: EmployeeExitDocument,
    _session?: ClientSession,
  ): Promise<void> {
    // Defensive: when notice required, dates must already be set (validateExitFlow checks this).
    if (exit.noticeRequired && (!exit.noticeStartDate || !exit.lastWorkingDate)) {
      throw new BadRequestException(
        'noticeStartDate and lastWorkingDate are required when notice is required',
      );
    }
  }

  /** Hook when clearance has started; seeds exit interview for non-absconding and ensures clearance rows exist. */
  private async onClearanceInProgress(
    exitId: string,
    exit: EmployeeExitDocument,
    changedBy: string | undefined,
    session?: ClientSession,
  ): Promise<void> {
    await this.ensureClearancesExist(exitId, exit.organizationId, exit.exitType, session);
    if (exit.exitType !== ExitType.ABSCONDING) {
      await this.seedInterviewOnClearance(exitId, changedBy, session);
    }
  }

  /** Hook when FNF process has started. */
  private async onFnfInProgress(
    exitId: string,
    _organizationId: string,
    session?: ClientSession,
  ): Promise<void> {
    const fnfQuery = this.exitFnfModel.findOne({ exitId });
    const fnf = await (session ? fnfQuery.session(session) : fnfQuery).lean();
    if (!fnf) {
      await this.seedFnf(exitId, session);
    }
  }

  /** Hook when exit is completed; generates relieving/experience documents for non-absconding. */
  private async onCompleted(
    exitId: string,
    exitType: ExitType,
    changedBy: string | undefined,
    session?: ClientSession,
  ): Promise<void> {
    await this.generateCompletionDocuments(exitId, exitType, changedBy, session);
  }

  /** Hook when exit is cancelled. Guide: cancelled = employee withdraw / cancel; no approval reset. */
  private async onCancelled(
    exitId: string,
    changedBy: string | undefined,
    session?: ClientSession,
  ): Promise<void> {
    await this.handleCancelledExit(exitId, changedBy, session);
  }

  private async logExitActivity(
    exitId: string,
    organizationId: string,
    oldStatus: ExitStatus,
    newStatus: ExitStatus,
    changedBy: string | undefined,
    remarks: string | undefined,
    session?: ClientSession,
  ): Promise<void> {
    const opts = session ? { session } : {};
    await this.exitActivityLogModel.create(
      [
        {
          exitId,
          organizationId,
          oldStatus,
          newStatus,
          changedBy: changedBy ?? null,
          changedOn: new Date(),
          remarks,
        },
      ],
      opts,
    );
  }
}
