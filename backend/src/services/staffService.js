
import { User } from "../models/index.js";

import {
  USER_ROLES,
  USER_STATUS,
} from "../utils/constants.js";

import {
  resolvePermissions,
  PERMISSION_KEYS,
} from "../utils/permissions.js";

import ApiError from "../utils/ApiError.js";

const STAFF_SAFE_FIELDS = [
  "_id",
  "storeId",
  "name",
  "username",
  "email",
  "phone",
  "role",
  "status",
  "permissions",
  "preferredLanguage",
  "lastLoginAt",
  "createdBy",
  "createdAt",
  "updatedAt",
].join(" ");

const STAFF_ROLES = [
  USER_ROLES.MANAGER,
  USER_ROLES.STAFF,
];

const ensureOwner = (owner) => {
  if (owner?.role !== USER_ROLES.OWNER) {
    throw new ApiError(403, "Access denied");
  }
};

const getSafeStaff = (staff) => {
  return {
    _id: staff._id,
    storeId: staff.storeId,
    name: staff.name,
    username: staff.username,
    email: staff.email,
    phone: staff.phone,
    role: staff.role,
    status: staff.status,
    permissions: staff.permissions,
    preferredLanguage: staff.preferredLanguage,
    lastLoginAt: staff.lastLoginAt,
    createdBy: staff.createdBy,
    createdAt: staff.createdAt,
    updatedAt: staff.updatedAt,
  };
};

const escapeRegex = (value) => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

// ========================================
// 1. CREATE STAFF ACCOUNT
// ========================================

export const createStaffAccount = async (
  owner,
  staffData
) => {
  ensureOwner(owner);

  const {
    name,
    username,
    password,
    role,
    email,
    phone,
    preferredLanguage,
    permissions,
  } = staffData;

  if (!STAFF_ROLES.includes(role)) {
    throw new ApiError(400, "Invalid staff role");
  }

  const existingUser = await User.exists({
    username,
  });

  if (existingUser) {
    throw new ApiError(
      409,
      "Username is already in use"
    );
  }

  const finalPermissions = resolvePermissions(
    role,
    permissions
  );

  try {
    const staff = await User.create({
      storeId: owner.storeId,
      name,
      username,
      password,
      role,
      email,
      phone,
      preferredLanguage,
      permissions: finalPermissions,
      status: USER_STATUS.ACTIVE,
      createdBy: owner._id,
    });

    return getSafeStaff(staff);
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(
        409,
        "Username is already in use"
      );
    }

    throw error;
  }
};

// ========================================
// 2. RETRIEVE STAFF ACCOUNTS
// ========================================

export const getStaffAccounts = async (
  owner,
  options
) => {
  ensureOwner(owner);

  const {
    search,
    role,
    status,
    page,
    limit,
  } = options;

  const baseFilter = {
    storeId: owner.storeId,
    role: { $in: STAFF_ROLES },
  };

  const filter = { ...baseFilter };

  if (role !== "all") {
    filter.role = role;
  }

  if (status !== "all") {
    filter.status = status;
  }

  if (search) {
    const searchRegex = new RegExp(
      escapeRegex(search),
      "i"
    );

    filter.$or = [
      { name: searchRegex },
      { username: searchRegex },
      { email: searchRegex },
      { phone: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [
    staff,
    totalResults,
    totalStaff,
    totalManagers,
    totalEmployees,
    activeAccounts,
    inactiveAccounts,
  ] = await Promise.all([
    User.find(filter)
      .select(STAFF_SAFE_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),

    User.countDocuments(baseFilter),

    User.countDocuments({
      ...baseFilter,
      role: USER_ROLES.MANAGER,
    }),

    User.countDocuments({
      ...baseFilter,
      role: USER_ROLES.STAFF,
    }),

    User.countDocuments({
      ...baseFilter,
      status: USER_STATUS.ACTIVE,
    }),

    User.countDocuments({
      ...baseFilter,
      status: USER_STATUS.INACTIVE,
    }),
  ]);

  const totalPages = Math.ceil(
    totalResults / limit
  );

  return {
    staff,

    summary: {
      totalStaff,
      totalManagers,
      totalEmployees,
      activeAccounts,
      inactiveAccounts,
    },

    pagination: {
      currentPage: page,
      limit,
      totalResults,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },

    filters: {
      search,
      role,
      status,
    },
  };
};

// ========================================
// 3. RETRIEVE INDIVIDUAL STAFF ACCOUNT
// ========================================

export const getStaffAccountById = async (
  owner,
  staffId
) => {
  ensureOwner(owner);

  const staff = await User.findOne({
    _id: staffId,
    storeId: owner.storeId,
    role: { $in: STAFF_ROLES },
  })
    .select(STAFF_SAFE_FIELDS)
    .lean();

  if (!staff) {
    throw new ApiError(
      404,
      "Staff account not found"
    );
  }

  return staff;
};

// ========================================
// 4. UPDATE STAFF ACCOUNT
// ========================================

export const updateStaffAccount = async (
  owner,
  staffId,
  updateData
) => {
  ensureOwner(owner);

  const staff = await User.findOne({
    _id: staffId,
    storeId: owner.storeId,
    role: { $in: STAFF_ROLES },
  });

  if (!staff) {
    throw new ApiError(
      404,
      "Staff account not found"
    );
  }

  const finalRole = updateData.role ?? staff.role;

  if (!STAFF_ROLES.includes(finalRole)) {
    throw new ApiError(
      400,
      "Invalid staff role"
    );
  }

  // Check username availability
  if (
    updateData.username !== undefined &&
    updateData.username !== staff.username
  ) {
    const existingUser = await User.exists({
      username: updateData.username,
      _id: { $ne: staff._id },
    });

    if (existingUser) {
      throw new ApiError(
        409,
        "Username is already in use"
      );
    }
  }

  // Prevent staff profit access
  if (
    finalRole === USER_ROLES.STAFF &&
    updateData.permissions?.canViewProfit === true
  ) {
    throw new ApiError(
      400,
      "Staff cannot view profit information"
    );
  }

  const allowedFields = [
    "name",
    "username",
    "email",
    "phone",
    "preferredLanguage",
  ];

  const updates = {};

  // Update only explicitly provided fields
  for (const field of allowedFields) {
    if (Object.hasOwn(updateData, field)) {
      updates[field] = updateData[field];
    }
  }

  if (Object.hasOwn(updateData, "role")) {
    updates.role = finalRole;
  }

  // Preserve existing permissions
  if (
    updateData.permissions !== undefined ||
    finalRole !== staff.role
  ) {
    const currentPermissions = {};

    for (const key of PERMISSION_KEYS) {
      currentPermissions[key] =
        staff.permissions?.[key] === true;
    }

    const mergedPermissions = {
      ...currentPermissions,
      ...updateData.permissions,
    };

    updates.permissions = resolvePermissions(
      finalRole,
      mergedPermissions
    );
  }

  if (Object.keys(updates).length === 0) {
    return getSafeStaff(staff);
  }

  try {
    // Prevent concurrent updates from overwriting
    // account changes made by another request
    const updatedStaff = await User.findOneAndUpdate(
      {
        _id: staff._id,
        storeId: owner.storeId,
        role: staff.role,
        updatedAt: staff.updatedAt,
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select(STAFF_SAFE_FIELDS);

    if (!updatedStaff) {
      throw new ApiError(
        409,
        "Account details changed. Refresh and try again."
      );
    }

    return getSafeStaff(updatedStaff);
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(
        409,
        "Username is already in use"
      );
    }

    throw error;
  }
};
