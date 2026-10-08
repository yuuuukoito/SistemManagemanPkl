import { Response } from 'express';
import prisma from '../config/prisma.js';
import { AuthRequest } from '../middleware/auth.js';

export const DEFAULT_SETTINGS = {
  checkInTime: '08:00',
  lateTolerance: '08:15',
  checkOutTime: '16:00',
  latitude: '-7.782914',
  longitude: '110.375210',
  radiusMeters: '50',
  requireSelfie: 'true',
  workDays: 'Senin,Selasa,Rabu,Kamis,Jumat',
};

export const getSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { companyId } = req.query;
    const settings = await prisma.systemSetting.findMany();
    const settingsMap: Record<string, any> = { ...DEFAULT_SETTINGS };

    settings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    // Ensure admin_phone is always populated from SystemSetting or SUPER_ADMIN user
    if (!settingsMap.admin_phone) {
      const admin = await prisma.user.findFirst({
        where: {
          role: { in: ['SUPER_ADMIN', 'ADMIN_PKL'] },
          isActive: true,
          phone: { not: '' },
        },
        orderBy: { id: 'asc' },
        select: { phone: true },
      });
      if (admin?.phone) {
        settingsMap.admin_phone = admin.phone;
      }
    }
    settingsMap.adminPhone = settingsMap.admin_phone || '';

    let targetCompanyId: number | null = companyId ? Number(companyId) : null;

    if (!targetCompanyId && req.user?.role === 'STUDENT' && req.user.studentId) {
      const placement = await prisma.placement.findFirst({
        where: { studentId: req.user.studentId },
        orderBy: { createdAt: 'desc' },
      });
      if (placement) targetCompanyId = placement.companyId;
    } else if (!targetCompanyId && req.user?.role === 'COMPANY_SUPERVISOR' && req.user.companySupervisorId) {
      const supervisor = await prisma.companySupervisor.findUnique({
        where: { id: req.user.companySupervisorId },
      });
      if (supervisor) targetCompanyId = supervisor.companyId;
    }

    let companyData: any = null;

    if (targetCompanyId) {
      const company = await prisma.company.findUnique({
        where: { id: targetCompanyId },
        include: {
          supervisors: {
            include: { user: { select: { id: true, name: true, phone: true } } },
          },
          placements: {
            where: { status: 'BERJALAN' },
            include: {
              student: {
                include: {
                  user: { select: { id: true, name: true, email: true, avatar: true } },
                },
              },
            },
          },
        },
      });

      if (company) {
        companyData = company;
        if (company.checkInTime) settingsMap.checkInTime = company.checkInTime;
        if (company.lateTolerance) settingsMap.lateTolerance = company.lateTolerance;
        if (company.checkOutTime) settingsMap.checkOutTime = company.checkOutTime;

        // Check if company has specific geofence overrides in SystemSetting
        const cPrefix = `company_${company.id}_`;
        if (settingsMap[`${cPrefix}latitude`]) settingsMap.latitude = settingsMap[`${cPrefix}latitude`];
        if (settingsMap[`${cPrefix}longitude`]) settingsMap.longitude = settingsMap[`${cPrefix}longitude`];
        if (settingsMap[`${cPrefix}radiusMeters`]) settingsMap.radiusMeters = settingsMap[`${cPrefix}radiusMeters`];
        if (settingsMap[`${cPrefix}requireSelfie`]) settingsMap.requireSelfie = settingsMap[`${cPrefix}requireSelfie`];
        if (settingsMap[`${cPrefix}workDays`]) settingsMap.workDays = settingsMap[`${cPrefix}workDays`];

        settingsMap.companyName = company.name;
        settingsMap.companyId = company.id;
        settingsMap.companyAddress = company.address;
        settingsMap.company = company;
      }
    }

    res.json({
      success: true,
      data: settingsMap,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memuat pengaturan sistem.', error: error.message });
  }
};

export const updateSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      companyId,
      checkInTime,
      lateTolerance,
      checkOutTime,
      latitude,
      longitude,
      radiusMeters,
      requireSelfie,
      workDays,
      copyFromCompanyId,
      adminPhone,
      admin_phone,
    } = req.body;

    const updates: { key: string; value: string }[] = [];

    const effectiveAdminPhone = adminPhone !== undefined ? adminPhone : admin_phone;
    if (effectiveAdminPhone !== undefined) {
      const cleanPhone = String(effectiveAdminPhone).trim();
      updates.push({ key: 'admin_phone', value: cleanPhone });

      // Sync with SUPER_ADMIN / ADMIN_PKL users if provided
      if (cleanPhone) {
        await prisma.user.updateMany({
          where: { role: { in: ['SUPER_ADMIN', 'ADMIN_PKL'] } },
          data: { phone: cleanPhone },
        });
      }
    }

    // If copying from another company
    if (copyFromCompanyId && companyId) {
      const sourceCompany = await prisma.company.findUnique({
        where: { id: Number(copyFromCompanyId) },
      });

      if (sourceCompany) {
        if (sourceCompany.checkInTime) updates.push({ key: `company_${companyId}_checkInTime`, value: sourceCompany.checkInTime });
        if (sourceCompany.lateTolerance) updates.push({ key: `company_${companyId}_lateTolerance`, value: sourceCompany.lateTolerance });
        if (sourceCompany.checkOutTime) updates.push({ key: `company_${companyId}_checkOutTime`, value: sourceCompany.checkOutTime });

        await prisma.company.update({
          where: { id: Number(companyId) },
          data: {
            checkInTime: sourceCompany.checkInTime,
            lateTolerance: sourceCompany.lateTolerance,
            checkOutTime: sourceCompany.checkOutTime,
          },
        });

        const srcPrefix = `company_${sourceCompany.id}_`;
        const allSettings = await prisma.systemSetting.findMany({
          where: {
            key: { startsWith: srcPrefix },
          },
        });

        for (const s of allSettings) {
          const suffix = s.key.replace(srcPrefix, '');
          updates.push({ key: `company_${companyId}_${suffix}`, value: s.value });
        }
      }
    } else if (companyId) {
      const cId = Number(companyId);

      // Update Company record for standard times
      await prisma.company.update({
        where: { id: cId },
        data: {
          ...(checkInTime && { checkInTime: String(checkInTime) }),
          ...(lateTolerance && { lateTolerance: String(lateTolerance) }),
          ...(checkOutTime && { checkOutTime: String(checkOutTime) }),
        },
      });

      if (checkInTime) updates.push({ key: `company_${cId}_checkInTime`, value: String(checkInTime) });
      if (lateTolerance) updates.push({ key: `company_${cId}_lateTolerance`, value: String(lateTolerance) });
      if (checkOutTime) updates.push({ key: `company_${cId}_checkOutTime`, value: String(checkOutTime) });
      if (latitude !== undefined) updates.push({ key: `company_${cId}_latitude`, value: String(latitude) });
      if (longitude !== undefined) updates.push({ key: `company_${cId}_longitude`, value: String(longitude) });
      if (radiusMeters !== undefined) updates.push({ key: `company_${cId}_radiusMeters`, value: String(radiusMeters) });
      if (requireSelfie !== undefined) updates.push({ key: `company_${cId}_requireSelfie`, value: String(requireSelfie) });
      if (workDays !== undefined) updates.push({ key: `company_${cId}_workDays`, value: Array.isArray(workDays) ? workDays.join(',') : String(workDays) });
    } else {
      // Global settings
      if (checkInTime) updates.push({ key: 'checkInTime', value: String(checkInTime) });
      if (lateTolerance) updates.push({ key: 'lateTolerance', value: String(lateTolerance) });
      if (checkOutTime) updates.push({ key: 'checkOutTime', value: String(checkOutTime) });
      if (latitude !== undefined) updates.push({ key: 'latitude', value: String(latitude) });
      if (longitude !== undefined) updates.push({ key: 'longitude', value: String(longitude) });
      if (radiusMeters !== undefined) updates.push({ key: 'radiusMeters', value: String(radiusMeters) });
      if (requireSelfie !== undefined) updates.push({ key: 'requireSelfie', value: String(requireSelfie) });
      if (workDays !== undefined) updates.push({ key: 'workDays', value: Array.isArray(workDays) ? workDays.join(',') : String(workDays) });
    }

    for (const item of updates) {
      await prisma.systemSetting.upsert({
        where: { key: item.key },
        update: { value: item.value },
        create: { key: item.key, value: item.value },
      });
    }

    res.json({
      success: true,
      message: 'Jadwal presensi dan titik geofence berhasil disimpan!',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memperbarui pengaturan.', error: error.message });
  }
};
