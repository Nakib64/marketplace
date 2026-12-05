import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateBankAccountDto } from '../dto/bank-and-query.dto.js';

@Injectable()
export class BankAccountsSubService {
  constructor(private readonly prisma: PrismaService) {}

  async listBankAccounts(organizationId: string) {
    return this.prisma.bankAccount.findMany({
      where: { organizationId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async addBankAccount(userId: string, organizationId: string, dto: CreateBankAccountDto) {
    return this.prisma.runWithRlsContext({ userId }, async (tx) => {
      const org = await tx.organization.findUnique({
        where: { id: organizationId },
        select: { legalName: true, tradeName: true },
      });
      if (!org) throw new NotFoundException('Organization not found.');

      const existingCount = await tx.bankAccount.count({ where: { organizationId } });
      const shouldBeDefault = dto.isDefault === true || existingCount === 0;

      if (shouldBeDefault) {
        await tx.bankAccount.updateMany({
          where: { organizationId, isDefault: true },
          data: { isDefault: false },
        });
      }

      const account = await tx.bankAccount.create({
        data: {
          organizationId,
          bankName: dto.bankName.trim(),
          branchName: dto.branchName.trim(),
          accountTitle: dto.accountTitle.trim(),
          accountNumber: dto.accountNumber.trim(),
          routingNumber: dto.routingNumber.trim(),
          isDefault: shouldBeDefault,
        },
      });

      const titleMatchesLegal = [org.legalName, org.tradeName]
        .filter(Boolean)
        .some((n) => account.accountTitle.toLowerCase().includes(n!.toLowerCase().slice(0, 6)));

      return { ...account, titleAlignmentVerified: titleMatchesLegal };
    });
  }

  async setDefaultBankAccount(userId: string, organizationId: string, bankAccountId: string) {
    return this.prisma.runWithRlsContext({ userId }, async (tx) => {
      const target = await tx.bankAccount.findFirst({
        where: { id: bankAccountId, organizationId },
      });
      if (!target) throw new NotFoundException('Bank account not found.');

      await tx.bankAccount.updateMany({
        where: { organizationId, isDefault: true },
        data: { isDefault: false },
      });
      return tx.bankAccount.update({
        where: { id: bankAccountId },
        data: { isDefault: true },
      });
    });
  }

  async deleteBankAccount(organizationId: string, bankAccountId: string) {
    const account = await this.prisma.bankAccount.findFirst({
      where: { id: bankAccountId, organizationId },
    });
    if (!account) throw new NotFoundException('Bank account not found.');
    if (account.isDefault) {
      throw new BadRequestException('Set another default bank account before deleting this one.');
    }
    await this.prisma.bankAccount.delete({ where: { id: bankAccountId } });
    return { deleted: true, id: bankAccountId };
  }
}
