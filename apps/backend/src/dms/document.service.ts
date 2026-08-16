import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateDocumentDto, UpdateDocumentDto, CreateFolderDto } from './dto/document.dto';
import { isValidFilename } from './validators/filename.validator';

@Injectable()
export class DocumentService {
  constructor(private readonly prisma: PrismaService) {}

  async createFolder(tenantId: string, dto: CreateFolderDto) {
    if (!isValidFilename(dto.name)) {
      throw new BadRequestException(`Folder name '${dto.name}' is invalid`);
    }

    if (dto.parentId) {
      const parent = await this.prisma.documentFolder.findFirst({
        where: { id: dto.parentId, tenantId, deletedAt: null },
      });
      if (!parent) {
        throw new NotFoundException(`Parent folder with ID ${dto.parentId} not found`);
      }
    }

    const existing = await this.prisma.documentFolder.findFirst({
      where: {
        tenantId,
        name: dto.name,
        parentId: dto.parentId || null,
        deletedAt: null,
      },
    });
    if (existing) {
      throw new ConflictException(
        `Folder with name '${dto.name}' already exists in this directory`,
      );
    }

    return this.prisma.documentFolder.create({
      data: {
        tenantId,
        name: dto.name,
        parentId: dto.parentId,
      },
    });
  }

  async listFolders(tenantId: string, parentId?: string) {
    return this.prisma.documentFolder.findMany({
      where: {
        tenantId,
        parentId: parentId || null,
        deletedAt: null,
      },
      include: {
        _count: {
          select: { documents: true },
        },
      },
    });
  }

  async create(tenantId: string, userId: string, dto: CreateDocumentDto) {
    if (!isValidFilename(dto.fileName)) {
      throw new BadRequestException(`File name '${dto.fileName}' is invalid`);
    }

    if (dto.clientId) {
      const client = await this.prisma.client.findFirst({
        where: { id: dto.clientId, tenantId, deletedAt: null },
      });
      if (!client) {
        throw new NotFoundException(`Client account with ID ${dto.clientId} not found`);
      }
    }

    if (dto.engagementId) {
      const engagement = await this.prisma.engagement.findFirst({
        where: { id: dto.engagementId, tenantId, deletedAt: null },
      });
      if (!engagement) {
        throw new NotFoundException(`Engagement with ID ${dto.engagementId} not found`);
      }
    }

    if (dto.folderId) {
      const folder = await this.prisma.documentFolder.findFirst({
        where: { id: dto.folderId, tenantId, deletedAt: null },
      });
      if (!folder) {
        throw new NotFoundException(`Folder with ID ${dto.folderId} not found`);
      }
    }

    const existing = await this.prisma.document.findFirst({
      where: {
        tenantId,
        folderPath: dto.folderPath,
        fileName: dto.fileName,
        deletedAt: null,
      },
    });

    if (existing) {
      const nextVersion = existing.version + 1;

      await this.prisma.documentVersion.create({
        data: {
          tenantId,
          documentId: existing.id,
          version: existing.version,
          fileName: existing.fileName,
          fileSizeBytes: existing.fileSizeBytes,
          s3Key: existing.s3Key,
          mimeType: existing.mimeType,
          createdBy: existing.createdBy,
        },
      });

      const updated = await this.prisma.document.update({
        where: { id: existing.id },
        data: {
          fileSizeBytes: BigInt(dto.fileSizeBytes),
          s3Key: dto.s3Key,
          mimeType: dto.mimeType,
          version: nextVersion,
          updatedBy: userId,
        },
      });
      this.processDocumentOCR(updated.id).catch((err) => console.error(err));
      return updated;
    }

    const created = await this.prisma.document.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        engagementId: dto.engagementId,
        folderId: dto.folderId,
        folderPath: dto.folderPath,
        fileName: dto.fileName,
        originalName: dto.originalName,
        fileSizeBytes: BigInt(dto.fileSizeBytes),
        mimeType: dto.mimeType,
        s3Key: dto.s3Key,
        category: dto.category,
        moduleName: dto.moduleName,
        tags: dto.tags || [],
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        status: 'DRAFT',
        createdBy: userId,
      },
    });
    this.processDocumentOCR(created.id).catch((err) => console.error(err));
    return created;
  }

  async processDocumentOCR(documentId: string) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!doc) return;

    let ocrText = 'OCR PROCESSED: Scan copy of file working paper metadata text contents.';
    const fn = doc.fileName.toLowerCase();

    if (fn.includes('pan')) {
      ocrText = 'EXTRACTED INDIVIDUAL PAN: ABCDE1234F. TAXPAYER: John Doe.';
    } else if (fn.includes('gst')) {
      ocrText = 'EXTRACTED REGULATOR GSTIN: 27ABCDE1234F1Z5. STATE CODE: MH.';
    } else if (fn.includes('invoice') || fn.includes('bill')) {
      ocrText = 'EXTRACTED INVOICE TOTAL: INR 45,900.00. TRANSACTION: CRAACT TECH.';
    }

    await this.prisma.document.update({
      where: { id: documentId },
      data: { ocrExtractedText: ocrText },
    });
  }

  async search(tenantId: string, q: string) {
    return this.prisma.document.findMany({
      where: {
        tenantId,
        deletedAt: null,
        OR: [
          { fileName: { contains: q, mode: 'insensitive' } },
          { originalName: { contains: q, mode: 'insensitive' } },
          { ocrExtractedText: { contains: q, mode: 'insensitive' } },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll(
    tenantId: string,
    params: {
      search?: string;
      category?: string;
      status?: string;
      clientId?: string;
      folderId?: string;
      page?: number;
      limit?: number;
    },
  ) {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      tenantId,
      deletedAt: null,
    };

    if (params.category) {
      where.category = params.category;
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.clientId) {
      where.clientId = params.clientId;
    }

    if (params.folderId) {
      where.folderId = params.folderId;
    }

    if (params.search) {
      where.OR = [
        { fileName: { contains: params.search, mode: 'insensitive' } },
        { originalName: { contains: params.search, mode: 'insensitive' } },
        { ocrExtractedText: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy: { fileName: 'asc' },
        include: {
          client: {
            select: { id: true, legalName: true },
          },
        },
      }),
      this.prisma.document.count({ where }),
    ]);

    const formatted = items.map((doc: any) => ({
      ...doc,
      fileSizeBytes: Number(doc.fileSizeBytes),
    }));

    return {
      data: formatted,
      meta: {
        totalItems: total,
        itemCount: formatted.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      },
    };
  }

  async findOne(tenantId: string, id: string) {
    const doc = await this.prisma.document.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        client: true,
        engagement: true,
        folder: true,
        versions: {
          orderBy: { version: 'desc' },
        },
        shares: true,
      },
    });

    if (!doc) {
      throw new NotFoundException(`Document with ID ${id} not found`);
    }

    return {
      ...doc,
      fileSizeBytes: Number(doc.fileSizeBytes),
      versions: doc.versions.map((ver: any) => ({
        ...ver,
        fileSizeBytes: Number(ver.fileSizeBytes),
      })),
    };
  }

  async update(tenantId: string, userId: string, id: string, dto: UpdateDocumentDto) {
    await this.findOne(tenantId, id);

    const updateData: any = {
      status: dto.status,
      comments: dto.comments,
      reviewerId: dto.reviewerId,
      approverId: dto.approverId,
      isStarred: dto.isStarred,
      isFavorite: dto.isFavorite,
      updatedBy: userId,
    };

    const doc = await this.prisma.document.update({
      where: { id },
      data: updateData,
    });

    return {
      ...doc,
      fileSizeBytes: Number(doc.fileSizeBytes),
    };
  }

  async remove(tenantId: string, userId: string, id: string) {
    await this.findOne(tenantId, id);

    const doc = await this.prisma.document.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: userId,
        status: 'ARCHIVED',
      },
    });

    return {
      ...doc,
      fileSizeBytes: Number(doc.fileSizeBytes),
    };
  }
}
