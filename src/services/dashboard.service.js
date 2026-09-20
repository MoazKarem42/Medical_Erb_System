const mongoose = require("mongoose");
const Patient = require("../models/patient.model");
const Doctor = require("../models/doctor.model");
const Appointment = require("../models/appointment.model");
const Invoice = require("../models/invoice.model");
const Payment = require("../models/payment.model");
const Expense = require("../models/expense.model");
const { getCache, setCache } = require("../utils/cache");

//================== HELPER: RESOLVE PERIOD & DATE BOUNDARIES

const resolvePeriod = (query) => {
  const now = new Date();
  const month = query.month ? parseInt(query.month, 10) : now.getUTCMonth() + 1;
  const year = query.year ? parseInt(query.year, 10) : now.getUTCFullYear();

  const startOfMonth = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const endOfMonth = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const startOfToday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0),
  );
  const endOfToday = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      23,
      59,
      59,
      999,
    ),
  );

  const branchId = query.branch ? new mongoose.Types.ObjectId(query.branch) : null;
  const clinicId = query.clinicId ? new mongoose.Types.ObjectId(query.clinicId) : null;

  return {
    month,
    year,
    startOfMonth,
    endOfMonth,
    daysInMonth,
    startOfToday,
    endOfToday,
    branchId,
    clinicId,
  };
};

//================== GET DASHBOARD OVERVIEW SERVICE

const getDashboardOverviewService = async (query) => {
  const {
    month,
    year,
    startOfMonth,
    endOfMonth,
    startOfToday,
    endOfToday,
    branchId,
    clinicId,
  } = resolvePeriod(query);

  const cacheKey = `dashboard:overview:${clinicId}:${branchId ? String(branchId) : "all"}:${year}:${month}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  const clinicFilter = clinicId ? { clinicId } : {};
  const branchFilter = branchId ? { branch: branchId } : {};
  const baseFilter = { ...clinicFilter, ...branchFilter };

  const [
    totalPatients,
    newPatientsThisMonth,
    todaysAppointments,
    completedAppointmentsThisMonth,
    cancelledAppointmentsThisMonth,
    noShowAppointmentsThisMonth,
    revenueAgg,
    outstandingAgg,
    expensesAgg,
  ] = await Promise.all([
    // 1. Total patients count (scoped to clinic and branch if provided)
    Patient.countDocuments(baseFilter),

    // 2. New patients registered this month
    Patient.countDocuments({
      createdAt: { $gte: startOfMonth, $lte: endOfMonth },
      ...baseFilter,
    }),

    // 3. Appointments scheduled for today
    Appointment.countDocuments({
      date: { $gte: startOfToday, $lte: endOfToday },
      ...baseFilter,
    }),

    // 4. Completed appointments this month
    Appointment.countDocuments({
      status: "completed",
      date: { $gte: startOfMonth, $lte: endOfMonth },
      ...baseFilter,
    }),

    // 5. Cancelled appointments this month
    Appointment.countDocuments({
      status: "cancelled",
      date: { $gte: startOfMonth, $lte: endOfMonth },
      ...baseFilter,
    }),

    // 6. No-show appointments this month
    Appointment.countDocuments({
      status: "no_show",
      date: { $gte: startOfMonth, $lte: endOfMonth },
      ...baseFilter,
    }),

    // 7. Revenue collected this month
    Payment.aggregate([
      {
        $match: {
          paymentDate: { $gte: startOfMonth, $lte: endOfMonth },
          ...clinicFilter,
        },
      },
      ...(branchId
        ? [
            {
              $lookup: {
                from: "invoices",
                localField: "invoice",
                foreignField: "_id",
                as: "invoiceDoc",
              },
            },
            { $unwind: "$invoiceDoc" },
            { $match: { "invoiceDoc.branch": branchId } },
          ]
        : []),
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]),

    // 8. Outstanding unpaid & partially paid invoice amounts (current snapshot)
    Invoice.aggregate([
      {
        $match: {
          status: { $in: ["unpaid", "partially_paid"] },
          ...baseFilter,
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$remainingAmount" },
        },
      },
    ]),

    // 9. Expenses recorded this month
    Expense.aggregate([
      {
        $match: {
          date: { $gte: startOfMonth, $lte: endOfMonth },
          ...baseFilter,
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  const revenueThisMonth = Number((revenueAgg[0]?.total || 0).toFixed(2));
  const outstandingAmount = Number((outstandingAgg[0]?.total || 0).toFixed(2));
  const expensesThisMonth = Number((expensesAgg[0]?.total || 0).toFixed(2));
  const netProfitThisMonth = Number((revenueThisMonth - expensesThisMonth).toFixed(2));

  const result = {
    period: { month, year },
    totalPatients,
    newPatientsThisMonth,
    todaysAppointments,
    completedAppointmentsThisMonth,
    cancelledAppointmentsThisMonth,
    noShowAppointmentsThisMonth,
    revenueThisMonth,
    outstandingAmount,
    expensesThisMonth,
    netProfitThisMonth,
  };

  setCache(cacheKey, result, 60);
  return result;
};

//================== GET DASHBOARD ANALYTICS SERVICE

const getDashboardAnalyticsService = async (query) => {
  const {
    month,
    year,
    startOfMonth,
    endOfMonth,
    daysInMonth,
    branchId,
    clinicId,
  } = resolvePeriod(query);

  const cacheKey = `dashboard:analytics:${clinicId}:${branchId ? String(branchId) : "all"}:${year}:${month}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  const clinicFilter = clinicId ? { clinicId } : {};
  const branchFilter = branchId ? { branch: branchId } : {};
  const baseFilter = { ...clinicFilter, ...branchFilter };

  const [
    doctorRevenueAgg,
    doctorAppointmentsAgg,
    activeDoctorIds,
    topServicesAgg,
    revenueByBranchAgg,
    dailyRevenueAgg,
  ] = await Promise.all([
    // 1. Revenue per doctor (Payment -> Invoice -> doctor)
    Payment.aggregate([
      {
        $match: {
          paymentDate: { $gte: startOfMonth, $lte: endOfMonth },
          ...clinicFilter,
        },
      },
      {
        $lookup: {
          from: "invoices",
          localField: "invoice",
          foreignField: "_id",
          as: "invoiceDoc",
        },
      },
      { $unwind: "$invoiceDoc" },
      {
        $match: {
          "invoiceDoc.doctor": { $ne: null },
          ...(branchId ? { "invoiceDoc.branch": branchId } : {}),
        },
      },
      {
        $group: {
          _id: "$invoiceDoc.doctor",
          revenue: { $sum: "$amount" },
        },
      },
    ]),

    // 2. Completed appointments per doctor
    Appointment.aggregate([
      {
        $match: {
          status: "completed",
          date: { $gte: startOfMonth, $lte: endOfMonth },
          ...baseFilter,
        },
      },
      {
        $group: {
          _id: "$doctor",
          count: { $sum: 1 },
        },
      },
    ]),

    // 3. Active doctors with any appointment scheduled this month
    Appointment.distinct("doctor", {
      date: { $gte: startOfMonth, $lte: endOfMonth },
      ...baseFilter,
    }),

    // 4. Top services by billed revenue this month
    Invoice.aggregate([
      {
        $match: {
          issueDate: { $gte: startOfMonth, $lte: endOfMonth },
          ...baseFilter,
        },
      },
      {
        $group: {
          _id: "$service",
          timesUsed: { $sum: 1 },
          revenue: { $sum: "$total" },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "services",
          localField: "_id",
          foreignField: "_id",
          as: "serviceDoc",
        },
      },
      {
        $unwind: {
          path: "$serviceDoc",
          preserveNullAndEmptyArrays: true,
        },
      },
    ]),

    // 5. Revenue by branch this month
    Payment.aggregate([
      {
        $match: {
          paymentDate: { $gte: startOfMonth, $lte: endOfMonth },
          ...clinicFilter,
        },
      },
      {
        $lookup: {
          from: "invoices",
          localField: "invoice",
          foreignField: "_id",
          as: "invoiceDoc",
        },
      },
      { $unwind: "$invoiceDoc" },
      ...(branchId ? [{ $match: { "invoiceDoc.branch": branchId } }] : []),
      {
        $group: {
          _id: "$invoiceDoc.branch",
          revenue: { $sum: "$amount" },
        },
      },
      { $sort: { revenue: -1 } },
      {
        $lookup: {
          from: "branches",
          localField: "_id",
          foreignField: "_id",
          as: "branchDoc",
        },
      },
      {
        $unwind: {
          path: "$branchDoc",
          preserveNullAndEmptyArrays: true,
        },
      },
    ]),

    // 6. Daily revenue trend in UTC
    Payment.aggregate([
      {
        $match: {
          paymentDate: { $gte: startOfMonth, $lte: endOfMonth },
          ...clinicFilter,
        },
      },
      ...(branchId
        ? [
            {
              $lookup: {
                from: "invoices",
                localField: "invoice",
                foreignField: "_id",
                as: "invoiceDoc",
              },
            },
            { $unwind: "$invoiceDoc" },
            { $match: { "invoiceDoc.branch": branchId } },
          ]
        : []),
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$paymentDate",
              timezone: "UTC",
            },
          },
          revenue: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  //================== Process Doctor Performance
  const doctorRevenueMap = new Map();
  doctorRevenueAgg.forEach((item) => {
    doctorRevenueMap.set(String(item._id), item.revenue);
  });

  const doctorApptCountMap = new Map();
  doctorAppointmentsAgg.forEach((item) => {
    doctorApptCountMap.set(String(item._id), item.count);
  });

  // Combine doctor IDs that had appointments or payments
  const candidateDoctorIds = Array.from(
    new Set([
      ...activeDoctorIds.map(String),
      ...doctorRevenueAgg.map((r) => String(r._id)),
    ]),
  ).filter(Boolean);

  const candidateDoctors = candidateDoctorIds.length > 0
    ? await Doctor.find({
        _id: { $in: candidateDoctorIds },
        isActive: true,
      })
        .select("name")
        .lean()
    : [];

  const doctorPerformance = candidateDoctors
    .map((doc) => {
      const docIdStr = String(doc._id);
      const revenue = Number((doctorRevenueMap.get(docIdStr) || 0).toFixed(2));
      const appointmentsCount = doctorApptCountMap.get(docIdStr) || 0;

      return {
        doctorId: docIdStr,
        doctorName: doc.name,
        appointmentsCount,
        revenue,
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  //================== Process Top Services
  const topServices = topServicesAgg.map((item) => ({
    serviceId: String(item._id),
    serviceName: item.serviceDoc?.name || "Unknown Service",
    timesUsed: item.timesUsed,
    revenue: Number(item.revenue.toFixed(2)),
  }));

  //================== Process Revenue By Branch
  const revenueByBranch = revenueByBranchAgg.map((item) => ({
    branchId: String(item._id),
    branchName: item.branchDoc?.name || "Unknown Branch",
    revenue: Number(item.revenue.toFixed(2)),
  }));

  //================== Process Revenue Trend (Continuous daily array with 0 for missing days)
  const dailyRevenueMap = new Map();
  dailyRevenueAgg.forEach((item) => {
    if (item._id) {
      dailyRevenueMap.set(item._id, item.revenue);
    }
  });

  const revenueTrend = [];
  const monthStr = String(month).padStart(2, "0");
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dayStr = String(day).padStart(2, "0");
    const dateKey = `${year}-${monthStr}-${dayStr}`;
    const revenueVal = dailyRevenueMap.get(dateKey) || 0;

    revenueTrend.push({
      date: dateKey,
      revenue: Number(revenueVal.toFixed(2)),
    });
  }

  const result = {
    period: { month, year },
    doctorPerformance,
    topServices,
    revenueByBranch,
    revenueTrend,
  };

  setCache(cacheKey, result, 60);
  return result;
};

module.exports = {
  getDashboardOverviewService,
  getDashboardAnalyticsService,
};
